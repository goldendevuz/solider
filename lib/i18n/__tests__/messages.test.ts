import { describe, it, expect } from "@jest/globals";
import { MESSAGES, translate } from "../translate";
import { LOCALES, pickLocaleFromAcceptLanguage } from "../locales";

const flatten = (node: unknown, prefix = ""): string[] =>
  typeof node === "string"
    ? [prefix]
    : Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
        flatten(v, prefix ? `${prefix}.${k}` : k),
      );

describe("i18n dictionaries", () => {
  const reference = flatten(MESSAGES.en).sort();

  it.each(LOCALES)("%s has exactly the same keys as en", (locale) => {
    expect(flatten(MESSAGES[locale]).sort()).toEqual(reference);
  });

  it.each(LOCALES)("%s has no empty strings", (locale) => {
    for (const key of reference) {
      expect(translate(locale, key as never).trim()).not.toBe("");
    }
  });

  it("keeps {placeholders} identical across languages", () => {
    const placeholders = (text: string) =>
      (text.match(/\{\w+\}/g) ?? []).sort().join();
    for (const key of reference) {
      const base = placeholders(translate("en", key as never));
      for (const locale of LOCALES) {
        expect(placeholders(translate(locale, key as never))).toBe(base);
      }
    }
  });

  it("interpolates params", () => {
    expect(translate("en", "models.via", { route: "OpenRouter" })).toContain(
      "OpenRouter",
    );
  });
});

describe("pickLocaleFromAcceptLanguage", () => {
  it("prefers the first supported language", () => {
    expect(pickLocaleFromAcceptLanguage("de-DE,ru;q=0.8,en;q=0.5")).toBe("ru");
  });
  it("falls back to uz", () => {
    expect(pickLocaleFromAcceptLanguage("fr-FR")).toBe("uz");
    expect(pickLocaleFromAcceptLanguage(null)).toBe("uz");
  });
});
