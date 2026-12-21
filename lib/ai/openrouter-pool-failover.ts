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

/** `getPools()` = [pullik, bepul]. Pullik havzada pul tugasa bepulga o'tadi. */
export const createPoolFailoverFetch =
  (baseFetch: typeof fetch, getPools: () => string[][]): typeof fetch =>
  async (url, init) => {
    const response = await baseFetch(url, init);
    // 403 = OpenRouter key limit; it only matters for the paid -> free switch.
    const retryable = (status: number) =>
      RETRY_STATUSES.has(status) || status === 403;
    if (response.ok || !retryable(response.status)) return response;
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

    const [paid = [], free = []] = getPools();
    let chunks: string[][] = [];
    if (paid.length > 0 && paid[0] === sent[0]) {
      chunks = [...chunkPool(paid).slice(1), ...chunkPool(free)];
    } else if (response.status !== 403) {
      const pool = [paid, free].find((candidate) => candidate[0] === sent[0]);
      chunks = chunkPool(pool ?? []).slice(1);
    }

    for (const chunk of chunks) {
      if (init.signal?.aborted) break;
      const retry = await baseFetch(url, {
        ...init,
        body: JSON.stringify({ ...body, model: chunk[0], models: chunk }),
      });
      if (retry.ok) return retry;
      if (!retryable(retry.status)) return retry;
    }
    return response;
  };
