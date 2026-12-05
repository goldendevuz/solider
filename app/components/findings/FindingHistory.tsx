"use client";

import { format } from "date-fns";
import { uz } from "date-fns/locale";
import Link from "next/link";
import type { FindingDetailRecord } from "@/types/finding";
import { useI18n } from "@/app/contexts/I18nContext";
import { getSourceMessageHref } from "@/lib/findings/source-message";
import type { Locale } from "@/lib/i18n/locales";
import type { MessageKey } from "@/lib/i18n/translate";

const FIELD_LABEL_KEYS: Record<string, MessageKey> = {
  title: "findings.fieldLabels.title",
  target: "findings.fieldLabels.target",
  category: "findings.fieldLabels.category",
  severity: "findings.fieldLabels.severity",
  cvss_score: "findings.fieldLabels.cvss_score",
  cvss_vector: "findings.fieldLabels.cvss_vector",
  status: "findings.fieldLabels.status",
  description: "findings.fieldLabels.description",
  impact: "findings.fieldLabels.impact",
  remediation: "findings.fieldLabels.remediation",
  evidence: "findings.fieldLabels.evidence",
  evidence_refs: "findings.fieldLabels.evidence_refs",
  steps_to_reproduce: "findings.fieldLabels.steps_to_reproduce",
  endpoint: "findings.fieldLabels.endpoint",
  method: "findings.fieldLabels.method",
  parameter: "findings.fieldLabels.parameter",
  confidence: "findings.fieldLabels.confidence",
  confidence_rationale: "findings.fieldLabels.confidence_rationale",
  counterevidence: "findings.fieldLabels.counterevidence",
  severity_change_conditions: "findings.fieldLabels.severity_change_conditions",
  cwe: "findings.fieldLabels.cwe",
  cve: "findings.fieldLabels.cve",
  references: "findings.fieldLabels.references",
};

const INTL_LOCALES: Record<Locale, string> = {
  uz: "uz-UZ",
  ru: "ru-RU",
  en: "en-US",
};

export function FindingHistory({ finding }: { finding: FindingDetailRecord }) {
  const { locale, t } = useI18n();
  if (!finding.correction_history?.length) return null;

  const formatSeverity = (value: string) =>
    ({
      critical: t("findings.severities.critical"),
      high: t("findings.severities.high"),
      medium: t("findings.severities.medium"),
      low: t("findings.severities.low"),
      info: t("findings.severities.info"),
    })[value] ?? value;

  const formatConfidence = (value?: string) => {
    if (!value) return t("findings.notRecorded");
    return (
      {
        low: t("findings.confidence.low"),
        medium: t("findings.confidence.medium"),
        high: t("findings.confidence.high"),
      }[value] ?? value
    );
  };

  return (
    <details className="rounded-lg border border-border p-4">
      <summary className="cursor-pointer text-sm font-semibold">
        {t("findings.historySummary", {
          count: finding.correction_count ?? finding.correction_history.length,
        })}
      </summary>
      <p className="mt-3 text-xs text-muted-foreground">
        {t("findings.historySubtext", {
          count: finding.correction_history.length,
        })}
      </p>
      <ol className="mt-4 space-y-4">
        {[...finding.correction_history].reverse().map((revision) => (
          <li
            key={revision.updated_at}
            className="space-y-2 border-t border-border pt-3 text-sm"
          >
            <p className="whitespace-pre-wrap break-words">{revision.reason}</p>
            <p className="text-xs text-muted-foreground">
              {t("findings.historyChanged")}{" "}
              {revision.changed_fields
                .map((field) =>
                  FIELD_LABEL_KEYS[field]
                    ? t(FIELD_LABEL_KEYS[field])
                    : field.replaceAll("_", " "),
                )
                .join(", ") || t("findings.historyNoFieldsChanged")}
            </p>
            <p className="text-xs">
              {t("findings.historyMeta", {
                prevSeverity: formatSeverity(revision.previous_severity),
                prevScore: revision.previous_cvss_score,
                severity: formatSeverity(revision.severity),
                score: revision.cvss_score,
                prevConfidence: formatConfidence(revision.previous_confidence),
                confidence: formatConfidence(revision.confidence),
              })}
            </p>
            <Link
              className="text-xs underline"
              href={getSourceMessageHref(finding.chat_id, revision.message_id)}
            >
              {t("findings.viewCorrectionMessage")}
            </Link>
            <time
              className="ml-3 text-xs text-muted-foreground"
              dateTime={new Date(revision.updated_at).toISOString()}
            >
              {locale === "uz"
                ? format(new Date(revision.updated_at), "d MMM yyyy, HH:mm", {
                    locale: uz,
                  })
                : new Date(revision.updated_at).toLocaleString(
                    INTL_LOCALES[locale],
                  )}
            </time>
          </li>
        ))}
      </ol>
    </details>
  );
}
