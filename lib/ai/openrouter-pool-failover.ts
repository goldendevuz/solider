/**
 * OpenRouter `models` maydoni 3 tadan ko'p element qabul qilmaydi
 * ("'models' array must have 3 items or fewer"). Bepul modellar ko'p bo'lsa,
 * ro'yxatni 3 tadan bo'laklarga bo'lamiz: birinchi bo'lak so'rov bilan ketadi,
 * u rad etilsa (402/429/503) — keyingi bo'lak bilan qayta uriniladi.
 */
export const OPENROUTER_MODELS_PER_REQUEST = 3;
const RETRY_STATUSES = new Set([402, 429, 503]);

export const chunkPool = (
  pool: readonly string[],
  size = OPENROUTER_MODELS_PER_REQUEST,
): string[][] => {
  const chunks: string[][] = [];
  for (let i = 0; i < pool.length; i += size) {
    chunks.push(pool.slice(i, i + size));
  }
  return chunks;
};

/** Vergul bilan ajratilgan slug'lar; takrorlar olib tashlanadi, tartib saqlanadi. */
export const parsePool = (raw: string | undefined): string[] => [
  ...new Set(
    (raw ?? "")
      .split(",")
      .map((slug) => slug.trim())
      .filter(Boolean),
  ),
];

const urlOf = (url: Parameters<typeof fetch>[0]): string =>
  String(typeof url === "object" && "url" in url ? url.url : url);

export const createPoolFailoverFetch =
  (baseFetch: typeof fetch, getPools: () => string[][]): typeof fetch =>
  async (url, init) => {
    const response = await baseFetch(url, init);
    if (response.ok || !RETRY_STATUSES.has(response.status)) return response;
    if (!urlOf(url).endsWith("/chat/completions")) return response;
    if (typeof init?.body !== "string") return response;

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(init.body) as Record<string, unknown>;
    } catch {
      return response;
    }
    const sent = Array.isArray(body.models) ? (body.models as string[]) : [];
    if (sent.length === 0) return response;

    const pool = getPools().find(
      (candidate) =>
        candidate.length > OPENROUTER_MODELS_PER_REQUEST &&
        candidate[0] === sent[0],
    );
    if (!pool) return response;

    for (const chunk of chunkPool(pool).slice(1)) {
      if (init.signal?.aborted) break;
      const retry = await baseFetch(url, {
        ...init,
        body: JSON.stringify({ ...body, model: chunk[0], models: chunk }),
      });
      if (retry.ok) return retry;
      if (!RETRY_STATUSES.has(retry.status)) return retry;
    }
    return response;
  };
