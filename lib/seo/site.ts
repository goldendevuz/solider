import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/locales";

export const SITE_NAME = "Solider";
export const SITE_URL = "https://solider.uz";
export const SITE_DESCRIPTION =
  "Solider — bepul va notijorat AI yordamchi: zaifliklarni topish va tuzatish, faqat o‘zingizniki yoki ruxsat olingan tizimlarda. Free, non-profit AI assistant for authorized security testing.";
export const SITE_LOGO_URL = `${SITE_URL}/icon-512x512.png`;
export const GITHUB_URL = "https://github.com/goldendevuz/solider";
export const UPSTREAM_URL = "https://github.com/hackerai-tech/hackerai";
export const ISSUES_URL = `${GITHUB_URL}/issues`;

export const PUBLIC_PAGE_LAST_MODIFIED = {
  home: "2026-12-02",
  product: "2026-12-02",
  trust: "2026-12-02",
  privacy: "2026-12-02",
  terms: "2026-12-02",
} as const;

const UZ_MONTHS = [
  "yanvar",
  "fevral",
  "mart",
  "aprel",
  "may",
  "iyun",
  "iyul",
  "avgust",
  "sentabr",
  "oktabr",
  "noyabr",
  "dekabr",
] as const;

const RU_MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
] as const;

const EN_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

// Explicit month tables prevent Alpine/small-ICU Node runtimes from degrading
// Uzbek dates to numeric placeholders such as "2026 M12 2".
export function formatPublicPageDate(
  date: string,
  locale: Locale = "en",
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIndex < 0 || monthIndex > 11) return date;

  if (locale === "uz") {
    return `${day}-${UZ_MONTHS[monthIndex]}, ${year}`;
  }
  if (locale === "ru") {
    return `${day} ${RU_MONTHS_GENITIVE[monthIndex]} ${year} г.`;
  }
  return `${EN_MONTHS[monthIndex]} ${day}, ${year}`;
}

export function canonicalMetadata(
  path: `/${string}` | "/",
): Pick<Metadata, "alternates"> {
  return {
    alternates: {
      canonical: path,
    },
  };
}

export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: SITE_LOGO_URL,
    width: 512,
    height: 512,
  },
  sameAs: [GITHUB_URL],
} as const;

export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: ["uz", "ru", "en"],
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
} as const;

export const SOFTWARE_APPLICATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/product#software-application`,
  name: SITE_NAME,
  url: `${SITE_URL}/product`,
  description: SITE_DESCRIPTION,
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web",
  dateModified: PUBLIC_PAGE_LAST_MODIFIED.product,
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "UZS",
    url: SITE_URL,
  },
} as const;
