"use client";

import { useI18n } from "@/app/contexts/I18nContext";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n/locales";

/** Uch tilli almashtirgich: O‘zbekcha · Русский · English. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={`inline-flex max-w-full flex-wrap items-center rounded-lg border border-border p-0.5 text-xs ${className ?? ""}`}
    >
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className={`rounded-md px-2 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
            locale === code
              ? "bg-accent text-accent-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {LOCALE_NAMES[code]}
        </button>
      ))}
    </div>
  );
}
