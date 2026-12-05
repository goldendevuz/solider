"use client";

import Link from "next/link";
import { useConvexAuth, usePaginatedQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { useI18n } from "../contexts/I18nContext";
import { getFindingSeverityClasses } from "./findings/FindingCard";

const LIMIT = 8;
const row =
  "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-4 sm:px-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_6rem_7rem]";

/** Bosh ekrandagi natijalar varag'i: oxirgi topilmalar jadvali. */
export function RecentFindings() {
  const { t } = useI18n();
  const { isAuthenticated } = useConvexAuth();
  const { results = [], status } = usePaginatedQuery(
    api.findings.listFindings,
    isAuthenticated ? {} : "skip",
    { initialNumItems: LIMIT },
  );
  const findings = results.slice(0, LIMIT);

  return (
    <section
      aria-labelledby="recent-findings"
      className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card"
    >
      <div className="flex items-baseline justify-between gap-3 border-b-2 border-foreground px-4 py-4 sm:px-6">
        <h2
          id="recent-findings"
          className="text-xl font-extrabold tracking-tight text-foreground"
        >
          {t("home.recent")}
        </h2>
        <Link
          href="/findings"
          className="shrink-0 rounded-sm text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {t("home.allFindings")}
        </Link>
      </div>
      {findings.length === 0 ? (
        <p className="m-auto max-w-sm px-6 py-12 text-center text-sm leading-relaxed text-muted-foreground">
          {status === "LoadingFirstPage"
            ? t("home.loadingFindings")
            : t("home.emptyFindings")}
        </p>
      ) : (
        <>
          <div
            aria-hidden="true"
            className={cn(
              row,
              "border-b border-border py-2 text-[13px] font-semibold text-muted-foreground max-xl:hidden",
            )}
          >
            <span>{t("home.colFinding")}</span>
            <span>{t("home.colTarget")}</span>
            <span>{t("home.colStatus")}</span>
            <span>{t("home.colSeverity")}</span>
          </div>
          <ul className="min-h-0 overflow-y-auto">
            {findings.map((finding) => (
              <li key={finding.finding_id} className="border-b border-border">
                <Link
                  href={`/findings?finding=${encodeURIComponent(finding.finding_id)}`}
                  className={cn(
                    row,
                    "py-3 transition-colors hover:bg-brand-soft focus-visible:bg-brand-soft focus-visible:outline-none",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {finding.title}
                    </span>
                    <span className="block truncate text-[13px] text-muted-foreground">
                      {finding.chat_title}
                    </span>
                  </span>
                  <span className="truncate font-mono text-xs text-foreground max-xl:order-3 max-xl:col-span-2">
                    {finding.target}
                  </span>
                  <span className="text-sm text-foreground max-xl:hidden">
                    {finding.status === "closed"
                      ? t("findings.closed")
                      : t("findings.active")}
                  </span>
                  <span
                    className={cn(
                      "justify-self-start rounded-md border px-2.5 py-1 text-[13px] font-semibold max-xl:order-2 max-xl:justify-self-end",
                      getFindingSeverityClasses(finding.severity),
                    )}
                  >
                    {t(`findings.severities.${finding.severity}`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
