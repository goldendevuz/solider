"use client";

import Link from "next/link";
import { memo } from "react";
import { FileSearch } from "lucide-react";
import type { ChatStatus } from "@/types/chat";
import ToolBlock from "@/components/ui/tool-block";
import { SavedFindingCard } from "./FindingToolHandler";
import {
  ToolErrorHandler,
  ToolValidationErrorHandler,
} from "./ToolErrorHandler";
import {
  createReportToolFailureContent,
  isToolInputValidationError,
} from "@/lib/chat/tool-error-display";
import { useI18n } from "@/app/contexts/I18nContext";

type ReportToolName =
  "list_reports" | "get_report" | "update_vulnerability_report";

export const ReportToolHandler = memo(function ReportToolHandler({
  part,
  status,
  toolName,
}: {
  part: any;
  status: ChatStatus;
  toolName: ReportToolName;
}) {
  const { t, locale } = useI18n();
  const { toolCallId = "", state, output, errorText } = part;
  const result = output?.result ?? output;
  const operation =
    toolName === "list_reports"
      ? "list"
      : toolName === "get_report"
        ? "get"
        : "update";
  const working = t(
    operation === "list"
      ? "tools.listingSavedReports"
      : operation === "get"
        ? "tools.readingVulnReport"
        : "tools.updatingVulnReport",
  );
  if (state === "input-streaming" || state === "input-available")
    return status === "streaming" ? (
      <ToolBlock
        icon={<FileSearch aria-hidden="true" />}
        action={working}
        isShimmer
      />
    ) : null;
  if (state === "output-error" && isToolInputValidationError(errorText))
    return (
      <ToolValidationErrorHandler
        toolType={`tool-${toolName}`}
        toolCallId={toolCallId}
        errorText={errorText}
      />
    );
  if (
    state === "output-error" ||
    (state === "output-available" && result?.success !== true)
  )
    return (
      <ToolErrorHandler
        content={createReportToolFailureContent({
          toolCallId,
          operation,
          reason:
            result?.validation_kind === "evidence" ? "evidence" : result?.error,
          locale,
        })}
      />
    );
  if (state !== "output-available") return null;
  if (operation === "list") {
    const reports = Array.isArray(result.reports) ? result.reports : [];
    return (
      <div className="space-y-2">
        <ToolBlock
          icon={<FileSearch aria-hidden="true" />}
          action={t(
            reports.length === 1
              ? "tools.listedSavedReportsOne"
              : "tools.listedSavedReportsMany",
            { count: reports.length },
          )}
          target={t("tools.currentChat")}
        />
        {reports.length > 0 && (
          <ul
            aria-label={t("tools.reportsInChatAria")}
            className="space-y-2 rounded-lg border border-border p-3 text-sm"
          >
            {reports.map((report: any) => (
              <li
                key={report.finding_id}
                className="flex items-start justify-between gap-3"
              >
                <Link
                  className="min-w-0 break-words text-link hover:underline"
                  href={`/findings?finding=${encodeURIComponent(report.finding_id)}`}
                >
                  {report.title}
                </Link>
                <span className="shrink-0 text-xs capitalize text-muted-foreground">
                  {(
                    {
                      critical: t("findings.severities.critical"),
                      high: t("findings.severities.high"),
                      medium: t("findings.severities.medium"),
                      low: t("findings.severities.low"),
                      info: t("findings.severities.info"),
                    } as Record<string, string>
                  )[report.severity] ?? report.severity}
                </span>
              </li>
            ))}
          </ul>
        )}
        {result.is_done === false && (
          <p className="text-xs text-muted-foreground">
            {t("tools.moreReportsAvailable")}
          </p>
        )}
      </div>
    );
  }
  const report = operation === "get" ? result.report : result;
  if (
    !report?.finding_id ||
    !report.title ||
    !report.target ||
    !report.severity ||
    typeof report.cvss_score !== "number"
  )
    return (
      <ToolErrorHandler
        content={createReportToolFailureContent({
          toolCallId,
          operation,
          locale,
        })}
      />
    );
  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">
        {t(operation === "get" ? "tools.savedReport" : "tools.reportUpdated")}
      </p>
      <SavedFindingCard output={report} toolCallId={toolCallId} />
    </div>
  );
});
