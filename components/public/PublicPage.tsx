"use client";

import Header from "@/app/components/Header";
import { PublicSiteFooter } from "@/components/public/PublicSiteFooter";
import { useI18n } from "@/app/contexts/I18nContext";
import { PAGES, type PageKey } from "@/lib/i18n/pages";
import {
  PUBLIC_PAGE_LAST_MODIFIED,
  formatPublicPageDate,
} from "@/lib/seo/site";

const MODIFIED: Record<PageKey, string> = {
  product: PUBLIC_PAGE_LAST_MODIFIED.product,
  trust: PUBLIC_PAGE_LAST_MODIFIED.trust,
  privacy: PUBLIC_PAGE_LAST_MODIFIED.privacy,
  terms: PUBLIC_PAGE_LAST_MODIFIED.terms,
};

const PATHS = {
  product: "/product",
  trust: "/trust",
  privacy: undefined,
  terms: undefined,
} as const;

/** Ommaviy sahifa: sarlavha, bo'limlar va til almashtirish bilan. */
export function PublicPage({ page }: { page: PageKey }) {
  const { locale, t } = useI18n();
  const content = PAGES[locale][page];
  const currentPath = PATHS[page];

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <Header currentPath={currentPath} />
      <main className="mx-auto my-4 w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border border-border bg-card px-5 py-8 sm:my-8 sm:px-10 sm:py-10">
        <h1 className="text-balance break-words text-2xl font-extrabold tracking-tight sm:text-4xl">
          {content.title}
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          {content.description}
        </p>
        <p className="mt-3 border-b-2 border-foreground pb-4 text-xs text-muted-foreground">
          {t("footer.updated", {
            date: formatPublicPageDate(MODIFIED[page], locale),
          })}
        </p>
        <div className="mt-8 space-y-9">
          {content.sections.map((section) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="break-words text-xl font-semibold">
                {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="break-words leading-relaxed text-muted-foreground"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="list-disc space-y-2 pl-5 text-muted-foreground marker:text-brand">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="break-words">
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </main>
      <PublicSiteFooter />
    </div>
  );
}
