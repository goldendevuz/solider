"use client";

import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { useI18n } from "../contexts/I18nContext";

const POINTS = ["point1", "point2", "point3"] as const;

/** Bosh ekran: chapga tekislangan sarlavha, qisqa tavsif va uchta imkoniyat. */
export const HackingSuggestions = () => {
  const { user } = useAuth();
  const { t } = useI18n();
  const name = user?.firstName || undefined;

  return (
    <div className="mb-6 flex w-full flex-col items-start px-1 text-left md:mb-8">
      <h1 className="text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-foreground md:text-[40px]">
        {name ? t("home.titleNamed", { name }) : t("home.title")}
      </h1>
      <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground md:text-[17px]">
        {t("home.lead")}
      </p>
      <ul className="mt-6 hidden w-full divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:block">
        {POINTS.map((key) => (
          <li key={key} className="flex items-baseline gap-4 px-4 py-3">
            <span className="w-24 shrink-0 font-mono text-xs text-brand">
              {t(`home.${key}Label`)}
            </span>
            <span className="text-sm text-foreground">
              {t(`home.${key}Text`)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
