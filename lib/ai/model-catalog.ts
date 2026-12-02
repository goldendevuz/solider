/**
 * Foydalanuvchiga ko'rsatiladigan HAQIQIY model ro'yxati.
 *
 * Avvalgi "Standard / Pro / Max" nomlari aldamchi edi: sozlangan
 * `OPENROUTER_MODEL_OVERRIDE` havzasida uchalasi ham bir xil modelga ulanadi.
 * Bu modul xuddi `lib/ai/providers.ts` dagi qoida bilan — muhit o'zgaruvchilari
 * va standart slug'lardan — qaysi tanlov qaysi modelga olib borishini aniqlaydi,
 * har bir modelning provayderini va bepul/pullik ekanini ko'rsatadi.
 *
 * Faqat nomlar qaytariladi; API kalitlari hech qachon chiqmaydi.
 */
import { parsePool } from "./openrouter-pool-failover";
import { FALLBACK_PROVIDERS, parseKeys } from "./provider-fallback";

export type ModelPrice = "free" | "paid";
export type CatalogSelection =
  "auto" | "hackerai-standard" | "hackerai-pro" | "hackerai-max";

export interface CatalogModel {
  slug: string;
  name: string;
  provider: string;
  price: ModelPrice;
}

export interface CatalogEntry {
  /** Ichki tanlov kaliti (saqlangan tanlovlar buzilmasligi uchun o'zgarmaydi). */
  id: CatalogSelection;
  /** Shu yozuvga birlashtirilgan boshqa ichki tanlovlar (bir xil modellar). */
  aliases: CatalogSelection[];
  /** Shu tanlov ketma-ket sinaydigan modellar. */
  models: CatalogModel[];
  /** Ichida kamida bitta pullik model bo'lsa true. */
  price: ModelPrice;
  thinking: boolean;
  route: "OpenRouter";
}

export interface CatalogFallbackProvider {
  name: string;
  models: string[];
  price: "free";
}

export interface ModelCatalog {
  entries: CatalogEntry[];
  fallbackProviders: CatalogFallbackProvider[];
}

type Env = Record<string, string | undefined>;

// providers.ts bilan bir xil standart slug'lar (kodni ikki joyda saqlamaslik uchun
// bu yerda faqat nomlar; providers.test.ts bilan solishtiriladi).
export const DEFAULT_STANDARD_SLUG = "deepseek/deepseek-v4.1-flash-1017";
export const DEFAULT_MAX_SLUG = "z-ai/glm-5.3";

const PROVIDER_NAMES: Record<string, string> = {
  nvidia: "NVIDIA",
  deepseek: "DeepSeek",
  "z-ai": "Z.ai",
  moonshotai: "Moonshot AI",
  "x-ai": "xAI",
  minimax: "MiniMax",
  openai: "OpenAI",
  google: "Google",
  "meta-llama": "Meta",
  qwen: "Qwen",
  mistralai: "Mistral AI",
  anthropic: "Anthropic",
  microsoft: "Microsoft",
  cohere: "Cohere",
};

const titleCase = (word: string): string =>
  word.length === 0 ? word : word[0].toUpperCase() + word.slice(1);

export function parseSlug(slug: string): CatalogModel {
  const [vendorRaw, ...rest] = slug.split("/");
  const hasVendor = rest.length > 0;
  const vendor = hasVendor ? vendorRaw : "";
  const tail = (hasVendor ? rest.join("/") : vendorRaw).replace(/:free$/, "");
  const name = tail
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => (/^\d/.test(part) ? part : titleCase(part)))
    .join(" ");
  return {
    slug,
    name,
    provider: PROVIDER_NAMES[vendor] ?? (vendor ? titleCase(vendor) : "—"),
    price: slug.endsWith(":free") ? "free" : "paid",
  };
}

const readPool = (env: Env, name: string): string[] => parsePool(env[name]);

const entry = (
  id: CatalogSelection,
  slugs: string[],
  thinking: boolean,
): CatalogEntry => {
  const models = slugs.map(parseSlug);
  return {
    id,
    aliases: [],
    models,
    price: models.some((m) => m.price === "paid") ? "paid" : "free",
    thinking,
    route: "OpenRouter",
  };
};

const sameModels = (a: CatalogEntry, b: CatalogEntry): boolean =>
  a.models.length === b.models.length &&
  a.models.every((m, i) => m.slug === b.models[i].slug);

export function buildModelCatalog(env: Env = process.env): ModelCatalog {
  const freePool = readPool(env, "OPENROUTER_FREE_MODEL_OVERRIDE");
  const paidPool = readPool(env, "OPENROUTER_MODEL_OVERRIDE");

  // Avto: erkin tarif modeli. Bepul havza yo'q bo'lsa, pullik havza, u ham
  // yo'q bo'lsa standart slug (providers.ts dagi `orFree` zanjiri).
  const autoSlugs =
    freePool.length > 0
      ? freePool
      : paidPool.length > 0
        ? paidPool
        : [DEFAULT_STANDARD_SLUG];

  const all: CatalogEntry[] = [
    entry("auto", autoSlugs, true),
    entry(
      "hackerai-standard",
      paidPool.length > 0 ? paidPool : [DEFAULT_STANDARD_SLUG],
      true,
    ),
    entry(
      "hackerai-pro",
      paidPool.length > 0 ? paidPool : [DEFAULT_STANDARD_SLUG],
      true,
    ),
    entry(
      "hackerai-max",
      paidPool.length > 0 ? paidPool : [DEFAULT_MAX_SLUG],
      true,
    ),
  ];

  // Bir xil modellarga olib boradigan tanlovlarni bittaga birlashtiramiz:
  // foydalanuvchi bir xil narsani turli nom bilan ko'rib aldanmasin.
  const entries: CatalogEntry[] = [];
  for (const candidate of all) {
    const twin = entries.find((existing) => sameModels(existing, candidate));
    if (twin) twin.aliases.push(candidate.id);
    else entries.push(candidate);
  }

  const order = (env.FALLBACK_PROVIDER_ORDER ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  const configured = FALLBACK_PROVIDERS.filter((spec) =>
    Boolean((env[spec.keysEnv] ?? "").trim()),
  ).filter((spec) => order.length === 0 || order.includes(spec.name));

  return {
    entries,
    fallbackProviders: configured.map((spec) => ({
      name: spec.name,
      models: parseKeys(env[spec.modelEnv]).length
        ? parseKeys(env[spec.modelEnv])
        : [spec.defaultModel, ...(spec.extraModels ?? [])],
      price: "free",
    })),
  };
}
