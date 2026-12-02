import { describe, it, expect } from "@jest/globals";
import { buildModelCatalog, parseSlug } from "../model-catalog";

describe("parseSlug", () => {
  it("marks :free models as free and others as paid", () => {
    expect(parseSlug("nvidia/nemotron-3-ultra-550b-a55b:free")).toMatchObject({
      provider: "NVIDIA",
      price: "free",
    });
    expect(parseSlug("z-ai/glm-5.3")).toMatchObject({
      provider: "Z.ai",
      price: "paid",
    });
  });
});

describe("buildModelCatalog", () => {
  it("shows paid + free models separately and never leaks keys", () => {
    const catalog = buildModelCatalog({
      OPENROUTER_FREE_MODEL_OVERRIDE: "a/x:free,b/y:free",
      OPENROUTER_MODEL_OVERRIDE: "c/z",
      GROQ_API_KEY: "gsk_secret",
    });
    expect(catalog.entries.map((e) => [e.id, e.price])).toEqual([
      ["auto", "free"],
      ["hackerai-standard", "paid"],
    ]);
    expect(catalog.entries[1].aliases).toEqual([
      "hackerai-pro",
      "hackerai-max",
    ]);
    expect(JSON.stringify(catalog)).not.toContain("gsk_secret");
    expect(catalog.fallbackProviders[0].name).toBe("groq");
    expect(catalog.fallbackProviders[0].models.length).toBeGreaterThan(1);
  });

  it("keeps long free pools whole (more than OpenRouter's 3 per request)", () => {
    const slugs = Array.from({ length: 8 }, (_, i) => `v/m${i}:free`);
    const catalog = buildModelCatalog({
      OPENROUTER_FREE_MODEL_OVERRIDE: slugs.join(","),
    });
    expect(catalog.entries[0].models).toHaveLength(8);
  });

  it("without overrides still distinguishes different default routes", () => {
    const ids = buildModelCatalog({}).entries.map((e) => e.id);
    expect(ids).toContain("auto");
    expect(new Set(ids).size).toBe(ids.length);
  });
});
