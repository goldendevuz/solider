import { describe, expect, it } from "@jest/globals";

import {
  ORGANIZATION_JSON_LD,
  SOFTWARE_APPLICATION_JSON_LD,
  SITE_URL,
  WEBSITE_JSON_LD,
  canonicalMetadata,
  formatPublicPageDate,
} from "../site";

describe("public site metadata", () => {
  it("builds self-referencing canonical paths against the site metadata base", () => {
    expect(SITE_URL).toBe("https://solider.uz");
    expect(canonicalMetadata("/product")).toEqual({
      alternates: { canonical: "/product" },
    });
    expect(formatPublicPageDate("2026-09-01")).toBe("September 1, 2026");
    expect(formatPublicPageDate("2026-12-02", "en")).toBe("December 2, 2026");
    expect(formatPublicPageDate("2026-12-02", "ru")).not.toContain("December");
    expect(formatPublicPageDate("2026-12-02", "uz")).not.toContain("December");
  });

  it.each([
    ["/", "https://solider.uz/?utm_source=chatgpt&utm_medium=referral"],
    ["/product", "https://solider.uz/product?ref=assistant"],
    ["/trust", "https://solider.uz/trust?trk=partner"],
  ] as const)(
    "keeps the %s canonical clean for parameterized entry URLs",
    (path, entryUrl) => {
      const canonical = canonicalMetadata(path).alternates?.canonical;

      expect(canonical).toBe(path);
      expect(new URL(String(canonical), entryUrl).href).toBe(
        `${SITE_URL}${path}`,
      );
    },
  );

  it("publishes organization and website entities", () => {
    expect(ORGANIZATION_JSON_LD).toMatchObject({
      "@type": "Organization",
      "@id": "https://solider.uz/#organization",
      name: "Solider",
      url: "https://solider.uz",
    });
    expect(WEBSITE_JSON_LD).toMatchObject({
      "@type": "WebSite",
      "@id": "https://solider.uz/#website",
      name: "Solider",
      inLanguage: ["uz", "ru", "en"],
      publisher: { "@id": "https://solider.uz/#organization" },
    });
  });

  it("describes the app as free: a single zero-price offer and no paid plans", () => {
    expect(SOFTWARE_APPLICATION_JSON_LD).toMatchObject({
      "@type": "SoftwareApplication",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0" },
    });
    expect(JSON.stringify(SOFTWARE_APPLICATION_JSON_LD)).not.toMatch(
      /pricing|Pro\b|Ultra|Team/,
    );
  });
});
