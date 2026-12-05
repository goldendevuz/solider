"use client";

import { ShieldAlert } from "lucide-react";
import { useI18n } from "@/app/contexts/I18nContext";
import { cn } from "@/lib/utils";
import type { FindingSeverity } from "@/types/finding";

const severityClasses: Record<FindingSeverity, string> = {
  critical:
    "border-[#bc1238] bg-[#bc1238] text-white dark:border-[#ff6b86] dark:bg-[#ff6b86] dark:text-[#2a0710]",
  high: "border-[#bc1238]/30 bg-[#fde5ea] text-[#a50f31] dark:bg-[#bc1238]/25 dark:text-[#ffb3c1]",
  medium:
    "border-[#8f4a00]/30 bg-[#fdf0dc] text-[#7f4200] dark:bg-[#8f4a00]/30 dark:text-[#ffd49a]",
  low: "border-[#0b6280]/30 bg-[#e0f1f7] text-[#0b5873] dark:bg-[#0b6280]/30 dark:text-[#a9e2f5]",
  info: "border-[#4a5878]/30 bg-[#eef2f8] text-[#3d4a69] dark:bg-[#4a5878]/30 dark:text-[#cdd5ea]",
};

const severityDotClasses: Record<FindingSeverity, string> = {
  critical: "bg-[#bc1238]",
  high: "bg-[#e0486a]",
  medium: "bg-[#c97a14]",
  low: "bg-[#1583a8]",
  info: "bg-[#7a88a8]",
};

export const getFindingSeverityClasses = (severity: FindingSeverity) =>
  severityClasses[severity];

export const getFindingSeverityDotClasses = (severity: FindingSeverity) =>
  severityDotClasses[severity];

export function FindingCard({
  title,
  target,
  severity,
  cvssScore,
  onClick,
  className,
}: {
  title: string;
  target: string;
  severity: FindingSeverity;
  cvssScore: number;
  onClick?: () => void;
  className?: string;
}) {
  const { t } = useI18n();
  const severityLabel = {
    critical: t("findings.severities.critical"),
    high: t("findings.severities.high"),
    medium: t("findings.severities.medium"),
    low: t("findings.severities.low"),
    info: t("findings.severities.info"),
  }[severity];

  const content = (
    <>
      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg border",
          severityClasses[severity],
        )}
      >
        <ShieldAlert className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <div className="truncate text-sm font-medium text-foreground">
          {title}
        </div>
        <div className="mt-0.5 truncate font-mono text-xs text-muted-foreground">
          {target}
        </div>
      </div>
      <div
        className={cn(
          "shrink-0 rounded-md border px-2 py-1 text-[11px] font-semibold uppercase",
          severityClasses[severity],
        )}
      >
        {severityLabel} · {cvssScore.toFixed(1)}
      </div>
    </>
  );

  const classes = cn(
    "flex w-full max-w-xl items-center gap-3 rounded-xl border border-border bg-muted/20 p-3",
    onClick &&
      "cursor-pointer transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    className,
  );

  return onClick ? (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      aria-label={t("findings.openFindingAria", { title })}
    >
      {content}
    </button>
  ) : (
    <div className={classes}>{content}</div>
  );
}
