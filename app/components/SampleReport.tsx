"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "../contexts/I18nContext";
import { getFindingSeverityClasses } from "./findings/FindingCard";

const ROWS = [
  { key: "sample1", target: "demo.example.uz/login", severity: "critical" },
  { key: "sample2", target: "demo.example.uz:5432", severity: "medium" },
  { key: "sample3", target: "demo.example.uz", severity: "low" },
] as const;

/** Mehmon uchun namuna natija varag'i. Ma'lumot ataylab o'ylab topilgan. */
export function SampleReport() {
  const { t } = useI18n();
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card text-left">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 border-b-2 border-foreground px-4 py-3 sm:px-5">
        <span className="text-lg font-extrabold tracking-tight">
          {t("landing.sampleTitle")}
        </span>
        <span className="text-[13px] text-muted-foreground">
          {t("landing.sampleNote")}
        </span>
      </figcaption>
      <ul>
        {ROWS.map(({ key, target, severity }) => (
          <li
            key={key}
            className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5"
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">
                {t(`landing.${key}`)}
              </span>
              <span className="block truncate font-mono text-xs text-muted-foreground">
                {target}
              </span>
            </span>
            <span
              className={cn(
                "shrink-0 rounded-md border px-2.5 py-1 text-[13px] font-semibold",
                getFindingSeverityClasses(severity),
              )}
            >
              {t(`findings.severities.${severity}`)}
            </span>
          </li>
        ))}
      </ul>
      <p className="bg-brand-soft px-4 py-3 text-sm leading-relaxed sm:px-5">
        {t("landing.sampleFix")}
      </p>
    </figure>
  );
}
