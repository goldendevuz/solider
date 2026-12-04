"use client";

import Link from "next/link";
import { useMutation, useQueries, type RequestForQueries } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  FileDown,
  Send,
  LockKeyhole,
  MessageSquareText,
  ShieldAlert,
  ShieldCheck,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MemoizedMarkdown } from "@/app/components/MemoizedMarkdown";
import { useI18n } from "@/app/contexts/I18nContext";
import {
  FINDING_CLOSURE_CONTEXT_MAX,
  FINDING_CLOSURE_REASONS,
} from "@/lib/findings/lifecycle";
import type {
  Cvss31Breakdown,
  FindingCategory,
  FindingClosureReason,
  FindingDetailRecord,
  FindingSeverity,
} from "@/types/finding";
import { cn } from "@/lib/utils";
import { downloadFile, downloadBlobDirect } from "@/lib/utils/file-download";
import { isTauriEnvironment } from "@/app/hooks/useTauri";
import { renderFindingMarkdown } from "@/lib/findings/markdown";
import { renderFindingPdf } from "@/lib/findings/pdf-report";
import { getSourceMessageHref } from "@/lib/findings/source-message";
import {
  getFindingSeverityClasses,
  getFindingSeverityDotClasses,
} from "./FindingCard";
import { FindingDiscoveredAt } from "./FindingTime";

import { captureFindingEvent } from "@/lib/findings/client-telemetry";
import { FindingFeedback } from "./FindingFeedback";
import { FindingHistory } from "./FindingHistory";

const CVSS_METRIC_KEYS: Array<keyof Cvss31Breakdown> = [
  "attack_vector",
  "attack_complexity",
  "privileges_required",
  "user_interaction",
  "scope",
  "confidentiality",
  "integrity",
  "availability",
];

const CopyTextButton = ({
  value,
  label,
  successMessage,
}: {
  value: string;
  label: string;
  successMessage: string;
}) => {
  const { t } = useI18n();
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(successMessage);
    } catch {
      toast.error(t("findings.copyError"));
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="size-8"
      onClick={() => void handleCopy()}
      aria-label={label}
    >
      <Copy className="size-3.5" aria-hidden="true" />
    </Button>
  );
};

const DetailSection = ({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) => (
  <section
    className="space-y-3"
    aria-labelledby={id ? `${id}-heading` : undefined}
  >
    <h4
      id={id ? `${id}-heading` : undefined}
      className="scroll-mt-20 text-sm font-semibold text-foreground"
    >
      {title}
    </h4>
    <div className="min-w-0 break-words text-sm leading-6 text-foreground">
      {children}
    </div>
  </section>
);

const MarkdownSection = ({
  id,
  title,
  value,
}: {
  id?: string;
  title: string;
  value: string;
}) => (
  <DetailSection id={id} title={title}>
    <MemoizedMarkdown content={value} />
  </DetailSection>
);

export function FindingDetail({
  findingId,
  finding: suppliedFinding,
  surface = "detail",
  className,
  onRequestClose,
}: {
  findingId?: string;
  finding?: FindingDetailRecord | null;
  surface?: "computer_sidebar" | "findings_page" | "detail";
  className?: string;
  onRequestClose?: () => void;
}) {
  const { t } = useI18n();
  // Keep the subscription request stable; useQueries returns failures as values.
  const skipQuery = suppliedFinding !== undefined || !findingId;
  const queries = useMemo<RequestForQueries>(
    (): RequestForQueries =>
      skipQuery || !findingId
        ? {}
        : { finding: { query: api.findings.getFinding, args: { findingId } } },
    [skipQuery, findingId],
  );
  const { finding: queriedFinding } = useQueries(queries) as {
    finding?: FindingDetailRecord | null | Error;
  };
  const closeFinding = useMutation(api.findings.closeFinding);
  const [isCloseDialogOpen, setIsCloseDialogOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [isClosing, setIsClosing] = useState(false);
  const [closureReason, setClosureReason] =
    useState<FindingClosureReason>("already_fixed");
  const [closureContext, setClosureContext] = useState("");
  const [localClosure, setLocalClosure] = useState<
    | Pick<
        FindingDetailRecord,
        "status" | "closure_reason" | "closure_context" | "closed_at"
      >
    | undefined
  >();
  const persistedFinding =
    suppliedFinding !== undefined ? suppliedFinding : queriedFinding;

  const observed = useRef<string | null>(null);
  useEffect(() => {
    if (persistedFinding === undefined) return;
    const outcome =
      persistedFinding instanceof Error
        ? "failed"
        : persistedFinding
          ? "success"
          : "rejected";
    const key = `${findingId ?? suppliedFinding?.finding_id}:${outcome}:${persistedFinding && !(persistedFinding instanceof Error) ? persistedFinding.updated_at : ""}`;
    if (observed.current === key) return;
    observed.current = key;
    captureFindingEvent({
      operation: "load",
      outcome,
      surface,
      ...(persistedFinding && !(persistedFinding instanceof Error)
        ? {
            finding_id: persistedFinding.finding_id,
            report_updated_at: persistedFinding.updated_at,
            evidence_warning: Boolean(
              persistedFinding.evidence_verification?.warning,
            ),
          }
        : {
            reason: persistedFinding instanceof Error ? "general" : "not_found",
          }),
    });
  }, [persistedFinding, findingId, suppliedFinding?.finding_id, surface]);

  if (persistedFinding instanceof Error) {
    return (
      <div
        role="alert"
        className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center"
      >
        <p className="font-medium">{t("findings.couldNotLoadTitle")}</p>
        <p className="text-sm text-muted-foreground">
          {t("findings.couldNotLoadDesc")}
        </p>
        <Button onClick={() => window.location.reload()}>
          {t("findings.reloadReport")}
        </Button>
        {onRequestClose && (
          <Button variant="ghost" onClick={onRequestClose}>
            {t("findings.backToChat")}
          </Button>
        )}
      </div>
    );
  }

  if (persistedFinding === undefined) {
    return (
      <div className="flex h-full items-center justify-center p-8 text-sm text-muted-foreground">
        {t("findings.loadingFinding")}
      </div>
    );
  }

  if (!persistedFinding) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
        <ShieldAlert
          className="size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <div>
          <p className="font-medium text-foreground">
            {t("findings.deletedTitle")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("findings.deletedDesc")}
          </p>
        </div>
      </div>
    );
  }

  const finding = localClosure
    ? { ...persistedFinding, ...localClosure }
    : persistedFinding;

  const handleDownloadPdf = async () => {
    // The Tauri desktop save bridge only writes string content (see
    // saveFileToLocal in app/hooks/useTauri.ts); it has no binary-file path
    // yet, so a PDF blob can't go through it. Browser download still works
    // inside the Desktop WebView's external-link flow, but a direct save
    // here would silently write a corrupt file, so this stays web-only
    // until that bridge gains binary support.
    if (isTauriEnvironment()) {
      toast.info(t("findings.pdfDesktopUnavailable"), {
        description: t("findings.pdfDesktopUnavailableDesc"),
      });
      return;
    }
    try {
      const blob = await renderFindingPdf(finding);
      downloadBlobDirect(
        `finding-${finding.finding_id.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`,
        blob,
      );
      captureFindingEvent({
        operation: "export",
        outcome: "initiated",
        format: "pdf",
        finding_id: finding.finding_id,
        report_updated_at: finding.updated_at,
      });
    } catch (error) {
      toast.error(t("findings.pdfErrorTitle"), {
        description:
          error instanceof Error ? error.message : t("findings.unknownError"),
      });
    }
  };

  // Mirrors handleDownloadPdf: skip downloadFile()'s File System Access API
  // save-location picker on the web (Chrome/Edge) and go straight to
  // Downloads, matching the PDF button. Tauri keeps the native save dialog
  // via downloadFile() — saveFileToLocal there handles string content fine,
  // unlike the PDF blob case above.
  const handleDownloadMarkdown = async () => {
    const filename = `finding-${finding.finding_id.replace(/[^a-zA-Z0-9_-]/g, "_")}.md`;
    const content = renderFindingMarkdown(finding);
    if (isTauriEnvironment()) {
      const result = await downloadFile({
        filename,
        content,
        mimeType: "text/markdown;charset=utf-8",
      });
      captureFindingEvent({
        operation: "export",
        ...result,
        format: "markdown",
        finding_id: finding.finding_id,
        report_updated_at: finding.updated_at,
      });
      return;
    }
    downloadBlobDirect(
      filename,
      new Blob([content], { type: "text/markdown;charset=utf-8" }),
    );
    captureFindingEvent({
      operation: "export",
      outcome: "initiated",
      format: "markdown",
      finding_id: finding.finding_id,
      report_updated_at: finding.updated_at,
    });
  };

  const handleShareFinding = async () => {
    const email = shareEmail.trim();
    if (!email) return;
    setIsSharing(true);
    try {
      const response = await fetch(
        `/api/findings/${encodeURIComponent(finding.finding_id)}/share`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        already_shared?: boolean;
      };
      if (response.ok) {
        captureFindingEvent({
          operation: "share",
          outcome: "success",
          finding_id: finding.finding_id,
        });
        setIsShareDialogOpen(false);
        setShareEmail("");
        toast.success(
          body.already_shared
            ? t("findings.alreadyShared")
            : t("findings.copySent"),
        );
        return;
      }
      const reasons = {
        user_not_found: "user_not_found",
        self_share: "self_share",
        recipient_unavailable: "recipient_unavailable",
        not_found: "not_found",
      } as const;
      const reason =
        reasons[body.error as keyof typeof reasons] ?? ("general" as const);
      captureFindingEvent({
        operation: "share",
        outcome: "rejected",
        finding_id: finding.finding_id,
        reason,
      });
      toast.error(
        {
          user_not_found: t("findings.shareUserNotFound"),
          self_share: t("findings.shareSelfShare"),
          recipient_unavailable: t("findings.shareRecipientUnavailable"),
          not_found: t("findings.shareNotFound"),
          general: t("findings.shareFailed"),
        }[reason],
      );
    } catch {
      captureFindingEvent({
        operation: "share",
        outcome: "uncertain",
        finding_id: finding.finding_id,
        reason: "general",
      });
      toast.error(t("findings.shareFailed"));
    } finally {
      setIsSharing(false);
    }
  };

  const handleCloseFinding = async () => {
    if (!closureContext.trim()) return;
    setIsClosing(true);
    try {
      const result = await closeFinding({
        findingId: finding.finding_id,
        reason: closureReason,
        context: closureContext,
      });
      captureFindingEvent({
        operation: "close",
        outcome: result.closed ? "success" : "rejected",
        finding_id: finding.finding_id,
        ...(result.closed
          ? { closure_reason: closureReason }
          : { reason: result.not_found ? "not_found" : "conflict" }),
      });
      if (result.closed) {
        setLocalClosure({
          status: "closed",
          closure_reason: closureReason,
          closure_context: closureContext.trim(),
          closed_at: result.closed_at,
        });
        setIsCloseDialogOpen(false);
        setClosureContext("");
        toast.success(t("findings.findingClosedToast"));
      } else if (result.already_closed) {
        setIsCloseDialogOpen(false);
        toast.info(t("findings.alreadyClosedToast"));
      } else if (result.not_found) {
        setIsCloseDialogOpen(false);
        toast.error(t("findings.shareNotFound"));
      }
    } catch {
      captureFindingEvent({
        operation: "close",
        outcome: "uncertain",
        reason: "general",
      });
      toast.error(t("findings.closeFailedToast"));
    } finally {
      setIsClosing(false);
    }
  };

  const severityLabels: Record<FindingSeverity, string> = {
    critical: t("findings.severities.critical"),
    high: t("findings.severities.high"),
    medium: t("findings.severities.medium"),
    low: t("findings.severities.low"),
    info: t("findings.severities.info"),
  };
  const categoryLabels: Record<FindingCategory, string> = {
    access_control: t("findings.categories.access_control"),
    authentication_session: t("findings.categories.authentication_session"),
    injection: t("findings.categories.injection"),
    cross_site_scripting: t("findings.categories.cross_site_scripting"),
    request_forgery: t("findings.categories.request_forgery"),
    file_path_access: t("findings.categories.file_path_access"),
    data_exposure: t("findings.categories.data_exposure"),
    cryptography_secrets: t("findings.categories.cryptography_secrets"),
    parsing_deserialization: t("findings.categories.parsing_deserialization"),
    security_misconfiguration: t(
      "findings.categories.security_misconfiguration",
    ),
    denial_of_service: t("findings.categories.denial_of_service"),
    business_logic: t("findings.categories.business_logic"),
    other: t("findings.categories.other"),
  };
  const closureReasonLabels: Record<FindingClosureReason, string> = {
    already_fixed: t("findings.closureReasons.already_fixed"),
    wont_fix: t("findings.closureReasons.wont_fix"),
    false_positive: t("findings.closureReasons.false_positive"),
  };
  const fixEffortLabels: Record<FindingDetailRecord["fix_effort"], string> = {
    trivial: t("findings.fixEffort.trivial"),
    low: t("findings.fixEffort.low"),
    medium: t("findings.fixEffort.medium"),
    high: t("findings.fixEffort.high"),
  };
  const confidenceLabels: Record<
    NonNullable<FindingDetailRecord["confidence"]>,
    string
  > = {
    low: t("findings.confidence.low"),
    medium: t("findings.confidence.medium"),
    high: t("findings.confidence.high"),
  };
  const cvssMetricLabels: Record<keyof Cvss31Breakdown, string> = {
    attack_vector: t("findings.cvssMetrics.attack_vector"),
    attack_complexity: t("findings.cvssMetrics.attack_complexity"),
    privileges_required: t("findings.cvssMetrics.privileges_required"),
    user_interaction: t("findings.cvssMetrics.user_interaction"),
    scope: t("findings.cvssMetrics.scope"),
    confidentiality: t("findings.cvssMetrics.confidentiality"),
    integrity: t("findings.cvssMetrics.integrity"),
    availability: t("findings.cvssMetrics.availability"),
  };
  const cvssValueLabels: Record<keyof Cvss31Breakdown, Record<string, string>> = {
    attack_vector: {
      N: t("findings.cvssValues.attack_vector.N"),
      A: t("findings.cvssValues.attack_vector.A"),
      L: t("findings.cvssValues.attack_vector.L"),
      P: t("findings.cvssValues.attack_vector.P"),
    },
    attack_complexity: {
      L: t("findings.cvssValues.attack_complexity.L"),
      H: t("findings.cvssValues.attack_complexity.H"),
    },
    privileges_required: {
      N: t("findings.cvssValues.privileges_required.N"),
      L: t("findings.cvssValues.privileges_required.L"),
      H: t("findings.cvssValues.privileges_required.H"),
    },
    user_interaction: {
      N: t("findings.cvssValues.user_interaction.N"),
      R: t("findings.cvssValues.user_interaction.R"),
    },
    scope: {
      U: t("findings.cvssValues.scope.U"),
      C: t("findings.cvssValues.scope.C"),
    },
    confidentiality: {
      N: t("findings.cvssValues.confidentiality.N"),
      L: t("findings.cvssValues.confidentiality.L"),
      H: t("findings.cvssValues.confidentiality.H"),
    },
    integrity: {
      N: t("findings.cvssValues.integrity.N"),
      L: t("findings.cvssValues.integrity.L"),
      H: t("findings.cvssValues.integrity.H"),
    },
    availability: {
      N: t("findings.cvssValues.availability.N"),
      L: t("findings.cvssValues.availability.L"),
      H: t("findings.cvssValues.availability.H"),
    },
  };
  const cvssValueExplanations: Record<
    keyof Cvss31Breakdown,
    Record<string, string>
  > = {
    attack_vector: {
      N: t("findings.cvssExplanations.attack_vector.N"),
      A: t("findings.cvssExplanations.attack_vector.A"),
      L: t("findings.cvssExplanations.attack_vector.L"),
      P: t("findings.cvssExplanations.attack_vector.P"),
    },
    attack_complexity: {
      L: t("findings.cvssExplanations.attack_complexity.L"),
      H: t("findings.cvssExplanations.attack_complexity.H"),
    },
    privileges_required: {
      N: t("findings.cvssExplanations.privileges_required.N"),
      L: t("findings.cvssExplanations.privileges_required.L"),
      H: t("findings.cvssExplanations.privileges_required.H"),
    },
    user_interaction: {
      N: t("findings.cvssExplanations.user_interaction.N"),
      R: t("findings.cvssExplanations.user_interaction.R"),
    },
    scope: {
      U: t("findings.cvssExplanations.scope.U"),
      C: t("findings.cvssExplanations.scope.C"),
    },
    confidentiality: {
      N: t("findings.cvssExplanations.confidentiality.N"),
      L: t("findings.cvssExplanations.confidentiality.L"),
      H: t("findings.cvssExplanations.confidentiality.H"),
    },
    integrity: {
      N: t("findings.cvssExplanations.integrity.N"),
      L: t("findings.cvssExplanations.integrity.L"),
      H: t("findings.cvssExplanations.integrity.H"),
    },
    availability: {
      N: t("findings.cvssExplanations.availability.N"),
      L: t("findings.cvssExplanations.availability.L"),
      H: t("findings.cvssExplanations.availability.H"),
    },
  };

  const sectionId = (section: string) => `${finding.finding_id}-${section}`;

  return (
    <div
      className={cn(
        "@container h-full overflow-x-hidden overflow-y-auto overscroll-contain",
        className,
      )}
    >
      <article className="mx-auto w-full max-w-5xl px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-7 @min-[760px]:px-10 @min-[760px]:py-9">
        <header className="space-y-7 border-b border-border pb-9">
          {surface === "findings_page" && onRequestClose ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-3 text-muted-foreground hover:text-foreground"
              onClick={onRequestClose}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("findings.backToFindings")}
            </Button>
          ) : null}

          <div className="flex flex-col gap-5 @min-[760px]:flex-row @min-[760px]:items-start @min-[760px]:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  {t("findings.vulnerabilityFinding")}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      finding.status === "active"
                        ? "bg-emerald-500"
                        : "bg-muted-foreground/60",
                    )}
                    aria-hidden="true"
                  />
                  {finding.status === "active"
                    ? t("findings.active")
                    : t("findings.closed")}
                </span>
              </div>

              <h2 className="mt-3 max-w-4xl text-balance text-2xl font-semibold leading-tight text-foreground @min-[760px]:text-3xl">
                {finding.title}
              </h2>
            </div>

            {surface === "findings_page" ? (
              <div className="flex min-w-0 shrink-0 flex-col gap-2 @min-[520px]:flex-row @min-[760px]:max-w-sm @min-[760px]:flex-wrap @min-[760px]:justify-end">
                {finding.shared_from ? null : (
                  <Button asChild variant="outline" size="sm">
                    <Link
                      href={getSourceMessageHref(
                        finding.chat_id,
                        finding.message_id,
                      )}
                      onClick={() =>
                        captureFindingEvent({
                          operation: "source",
                          outcome: "initiated",
                          finding_id: finding.finding_id,
                          surface,
                        })
                      }
                      aria-label={t("findings.openSourceMessageAria", {
                        chatTitle: finding.chat_title,
                      })}
                    >
                      <MessageSquareText
                        className="size-4"
                        aria-hidden="true"
                      />
                      {t("findings.openSourceMessage")}
                    </Link>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsShareDialogOpen(true)}
                >
                  <Send className="size-4" aria-hidden="true" />
                  {t("findings.shareCopy")}
                </Button>
                {finding.status === "active" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCloseDialogOpen(true)}
                  >
                    <LockKeyhole className="size-4" aria-hidden="true" />
                    {t("findings.closeFindingButton")}
                  </Button>
                ) : null}
                <span className="min-w-0 truncate text-xs text-muted-foreground @min-[520px]:w-full @min-[760px]:text-right">
                  {finding.shared_from
                    ? t("findings.sharedBy", {
                        name:
                          finding.shared_from.sender_name ??
                          t("findings.anotherUser"),
                      })
                    : t("findings.fromChat", { chatTitle: finding.chat_title })}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleDownloadMarkdown()}
            >
              <Download className="size-4" aria-hidden="true" />
              {t("findings.downloadReport")}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleDownloadPdf()}
            >
              <FileDown className="size-4" aria-hidden="true" />
              {t("findings.downloadPdf")}
            </Button>
          </div>

          <dl className="grid gap-x-8 gap-y-6 border-t border-border pt-6 @min-[520px]:grid-cols-2 @min-[880px]:grid-cols-4">
            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t("findings.colSeverity")}
              </dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-medium text-foreground">
                <span
                  className={cn(
                    "size-2.5 rounded-full",
                    getFindingSeverityDotClasses(finding.severity),
                  )}
                  aria-hidden="true"
                />
                {severityLabels[finding.severity]}
              </dd>
              <dd className="mt-1 font-mono text-xs tabular-nums text-muted-foreground">
                CVSS 3.1 · {finding.cvss_score.toFixed(1)}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t("findings.colCategory")}
              </dt>
              <dd className="mt-2 text-sm font-medium text-foreground">
                {categoryLabels[finding.category]}
              </dd>
              {finding.cwe || finding.cve ? (
                <dd
                  className="mt-1 break-words font-mono text-xs text-muted-foreground"
                  translate="no"
                >
                  {[finding.cwe, finding.cve].filter(Boolean).join(" · ")}
                </dd>
              ) : null}
            </div>

            <div className="min-w-0">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                <Target className="size-3.5" aria-hidden="true" />
                {t("findings.affectedTarget")}
              </dt>
              <dd
                className="mt-2 break-all font-mono text-xs leading-5 text-foreground"
                translate="no"
              >
                {finding.target}
              </dd>
              {finding.endpoint ? (
                <dd
                  className="mt-1 flex min-w-0 items-start gap-1.5 font-mono text-xs leading-5 text-muted-foreground"
                  translate="no"
                >
                  {finding.method ? (
                    <span className="shrink-0 font-semibold text-foreground">
                      {finding.method}
                    </span>
                  ) : null}
                  <span className="min-w-0 break-all">{finding.endpoint}</span>
                </dd>
              ) : null}
            </div>

            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {t("findings.fixEffortLabel")}
              </dt>
              <dd className="mt-2 text-sm font-medium text-foreground">
                {fixEffortLabels[finding.fix_effort] ?? finding.fix_effort}
              </dd>
              <dd className="mt-1 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                <Clock3
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden="true"
                />
                {t("findings.foundLabel")}{" "}
                <FindingDiscoveredAt timestamp={finding.created_at} />
              </dd>
            </div>
          </dl>

          {finding.status === "closed" &&
          finding.closure_reason &&
          finding.closure_context ? (
            <section
              className="border-l-2 border-muted-foreground/40 pl-4"
              aria-labelledby={`${finding.finding_id}-closure-heading`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  id={`${finding.finding_id}-closure-heading`}
                  className="flex items-center gap-2 text-sm font-semibold text-foreground"
                >
                  <LockKeyhole
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {t("findings.closureContextHeading")}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground">
                    {closureReasonLabels[finding.closure_reason]}
                  </span>
                  {finding.closed_at ? (
                    <span>
                      {t("findings.closedLabel")}{" "}
                      <FindingDiscoveredAt timestamp={finding.closed_at} />
                    </span>
                  ) : null}
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-foreground">
                {finding.closure_context}
              </p>
            </section>
          ) : null}
        </header>

        <div className="pt-9">
          <div className="min-w-0 max-w-4xl space-y-10 @min-[760px]:space-y-12">
            <section
              id={sectionId("overview")}
              className="scroll-mt-8 space-y-4 border-b border-border pb-10"
              aria-labelledby={`${sectionId("overview")}-heading`}
            >
              <h3
                id={`${sectionId("overview")}-heading`}
                className="text-pretty text-lg font-semibold text-foreground"
              >
                {t("findings.summaryHeading")}
              </h3>
              <div className="min-w-0 break-words text-sm leading-7 text-foreground">
                <MemoizedMarkdown content={finding.description} />
              </div>
            </section>

            <section
              className={cn(
                "space-y-4 rounded-r-lg border-l-2 px-4 py-1",
                getFindingSeverityClasses(finding.severity),
              )}
              aria-labelledby={`${sectionId("overview")}-impact-heading`}
            >
              <h3
                id={`${sectionId("overview")}-impact-heading`}
                className="flex items-center gap-2 text-lg font-semibold"
              >
                <ShieldAlert className="size-4" aria-hidden="true" />
                {t("findings.impactHeading")}
              </h3>
              <div className="min-w-0 break-words text-sm leading-7 text-foreground">
                <MemoizedMarkdown content={finding.impact} />
              </div>
            </section>

            <section
              id={sectionId("technical")}
              className="scroll-mt-8 space-y-4 border-b border-border pb-10"
              aria-labelledby={`${sectionId("technical")}-heading`}
            >
              <h3
                id={`${sectionId("technical")}-heading`}
                className="text-pretty text-lg font-semibold text-foreground"
              >
                {t("findings.rootCauseHeading")}
              </h3>
              <div className="min-w-0 break-words text-sm leading-7 text-foreground">
                <MemoizedMarkdown content={finding.technical_analysis} />
              </div>
            </section>

            <section
              id={sectionId("evidence")}
              className="scroll-mt-8 space-y-8 border-b border-border pb-10"
              aria-labelledby={`${sectionId("evidence")}-heading`}
            >
              <div className="space-y-1.5">
                <h3
                  id={`${sectionId("evidence")}-heading`}
                  className="text-pretty text-lg font-semibold text-foreground"
                >
                  {t("findings.validationHeading")}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {t("findings.validationDesc")}
                </p>
              </div>

              {finding.evidence_verification?.warning && (
                <div
                  role="note"
                  className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-4 text-sm"
                >
                  <p className="font-medium">
                    {t("findings.verificationIncomplete")}
                  </p>
                  <p className="mt-2">
                    {finding.evidence_verification.warning}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {finding.evidence_verification.unavailable_refs.map(
                      (ref) => (
                        <li key={ref} className="break-all font-mono text-xs">
                          {ref}
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              )}
              {(finding.evidence_refs?.length ?? 0) > 0 && (
                <div className="text-sm">
                  <p className="font-medium">
                    {t("findings.evidenceReferencesHeading")}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {finding.evidence_refs!.map((ref) => (
                      <li key={ref} className="break-all font-mono text-xs">
                        {ref}
                        {finding.evidence_verification?.checked_refs.includes(
                          ref,
                        )
                          ? t("findings.evidenceAvailableAtSubmission")
                          : t("findings.evidenceNotChecked")}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <section
                className="border-l-2 border-emerald-500/60 pl-4"
                aria-labelledby={`${sectionId("evidence")}-captured-heading`}
              >
                <h4
                  id={`${sectionId("evidence")}-captured-heading`}
                  className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  {t("findings.observedEvidenceHeading")}
                </h4>
                <pre className="mt-3 max-w-full overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-muted/30 p-4 text-xs leading-relaxed text-foreground">
                  <code translate="no">{finding.evidence}</code>
                </pre>
              </section>

              <MarkdownSection
                id={sectionId("reproduce")}
                title={t("findings.reproductionHeading")}
                value={finding.poc_description}
              />

              <section
                className="overflow-hidden rounded-xl border border-border bg-muted/15"
                aria-labelledby={`${sectionId("reproduce")}-payload-heading`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
                  <h4
                    id={`${sectionId("reproduce")}-payload-heading`}
                    className="text-sm font-semibold text-foreground"
                  >
                    {t("findings.pocHeading")}
                  </h4>
                  <CopyTextButton
                    value={finding.poc_script_code}
                    label={t("findings.copyPocAria")}
                    successMessage={t("findings.pocCopied")}
                  />
                </div>
                <pre className="max-w-full overflow-x-auto p-4 text-xs leading-relaxed">
                  <code translate="no">{finding.poc_script_code}</code>
                </pre>
              </section>

              {finding.code_locations && finding.code_locations.length > 0 ? (
                <DetailSection title={t("findings.affectedLocationsHeading")}>
                  <div className="space-y-4">
                    {finding.code_locations.map((location, index) => (
                      <section
                        key={`${location.file}:${location.start_line}:${index}`}
                        className="overflow-hidden rounded-xl border border-border"
                        aria-label={
                          location.label ??
                          `${location.file}:${location.start_line}-${location.end_line}`
                        }
                      >
                        <div className="flex min-w-0 flex-col gap-1 px-4 py-3 @min-[620px]:flex-row @min-[620px]:items-start @min-[620px]:justify-between">
                          <div className="min-w-0">
                            {location.label ? (
                              <div className="text-sm font-medium text-foreground">
                                {location.label}
                              </div>
                            ) : null}
                            <div
                              className="mt-0.5 break-all font-mono text-xs text-muted-foreground"
                              translate="no"
                            >
                              {location.file}:{location.start_line}-
                              {location.end_line}
                            </div>
                          </div>
                          <span className="shrink-0 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                            {t("findings.sourceReference")}
                          </span>
                        </div>
                        {location.snippet ? (
                          <pre className="max-w-full overflow-x-auto border-t border-border bg-muted/15 p-4 text-xs leading-relaxed">
                            <code translate="no">{location.snippet}</code>
                          </pre>
                        ) : (
                          <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
                            {t("findings.noSourceSnippet")}
                          </p>
                        )}
                      </section>
                    ))}
                  </div>
                </DetailSection>
              ) : null}
            </section>

            <section
              id={sectionId("remediation")}
              className="scroll-mt-8 space-y-8 border-b border-border pb-10"
              aria-labelledby={`${sectionId("remediation")}-heading`}
            >
              <div className="space-y-1.5">
                <h3
                  id={`${sectionId("remediation")}-heading`}
                  className="text-pretty text-lg font-semibold text-foreground"
                >
                  {t("findings.remediationHeading")}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {t("findings.remediationDesc")}
                </p>
              </div>

              <div className="min-w-0 break-words text-sm leading-7 text-foreground">
                <MemoizedMarkdown content={finding.remediation_steps} />
              </div>

              {finding.code_locations?.some(
                (location) => location.fix_before && location.fix_after,
              ) ? (
                <DetailSection title={t("findings.suggestedChangesHeading")}>
                  <div className="space-y-4">
                    {finding.code_locations
                      ?.filter(
                        (location) => location.fix_before && location.fix_after,
                      )
                      .map((location, index) => (
                        <section
                          key={`${location.file}:${location.start_line}:${index}`}
                          className="rounded-xl border border-border p-4"
                        >
                          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                            <div
                              className="break-all font-mono text-xs text-foreground"
                              translate="no"
                            >
                              {location.file}:{location.start_line}-
                              {location.end_line}
                            </div>
                            <span className="rounded-md border border-border px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                              {t("findings.readOnlyGuidance")}
                            </span>
                          </div>
                          <div className="mt-4 grid gap-4 @min-[620px]:grid-cols-2">
                            <div className="min-w-0">
                              <div className="mb-1.5 text-[11px] font-medium uppercase text-muted-foreground">
                                {t("findings.currentCode")}
                              </div>
                              <pre className="max-w-full overflow-x-auto rounded-md border border-red-500/20 bg-red-500/5 p-3 text-xs">
                                <code translate="no">
                                  {location.fix_before}
                                </code>
                              </pre>
                            </div>
                            <div className="min-w-0">
                              <div className="mb-1.5 text-[11px] font-medium uppercase text-muted-foreground">
                                {t("findings.suggestedChange")}
                              </div>
                              <pre className="max-w-full overflow-x-auto rounded-md border border-green-500/20 bg-green-500/5 p-3 text-xs">
                                <code translate="no">{location.fix_after}</code>
                              </pre>
                            </div>
                          </div>
                        </section>
                      ))}
                  </div>
                </DetailSection>
              ) : null}
            </section>

            <section
              className="space-y-8 pb-4"
              aria-labelledby={`${sectionId("assessment")}-heading`}
            >
              <div className="space-y-1.5">
                <h3
                  id={`${sectionId("assessment")}-heading`}
                  className="text-pretty text-lg font-semibold text-foreground"
                >
                  {t("findings.assessmentDetailsHeading")}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {t("findings.assessmentDetailsDesc")}
                </p>
              </div>

              <MarkdownSection
                title={t("findings.assumptionsHeading")}
                value={finding.assumptions}
              />

              <div className="rounded-xl border border-border bg-muted/10 p-4">
                <h4 className="text-sm font-semibold">
                  {t("findings.assessmentConfidenceHeading")}
                </h4>
                <p className="mt-2 text-sm capitalize">
                  {finding.confidence
                    ? confidenceLabels[finding.confidence]
                    : t("findings.notRecorded")}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("findings.assessmentConfidenceNote")}
              </p>
              {finding.confidence_rationale && (
                <MarkdownSection
                  title={t("findings.confidenceRationaleHeading")}
                  value={finding.confidence_rationale}
                />
              )}
              <FindingHistory finding={finding} />
              <FindingFeedback
                key={`${finding.finding_id}:${finding.updated_at}`}
                finding={finding}
              />
              {finding.counterevidence && (
                <MarkdownSection
                  title={t("findings.counterevidenceHeading")}
                  value={finding.counterevidence}
                />
              )}
              {finding.severity_change_conditions && (
                <MarkdownSection
                  title={t("findings.whatWouldChangeSeverityHeading")}
                  value={finding.severity_change_conditions}
                />
              )}

              <Collapsible className="group overflow-hidden rounded-xl border border-border bg-muted/10">
                <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">
                      {t("findings.whySeverityTitle")}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                      {t("findings.whySeverityDesc")}
                    </span>
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </CollapsibleTrigger>
                <CollapsibleContent className="border-t border-border">
                  <dl className="grid grid-cols-1 @min-[620px]:grid-cols-2">
                    {CVSS_METRIC_KEYS.map((metricKey) => {
                      const value = finding.cvss_breakdown[metricKey];
                      return (
                        <div
                          key={metricKey}
                          className="border-b border-border px-4 py-3 last:border-b-0 @min-[620px]:odd:border-r @min-[620px]:[&:nth-last-child(-n+2)]:border-b-0"
                        >
                          <dt className="flex items-center justify-between gap-3 text-xs font-medium text-foreground">
                            <span>{cvssMetricLabels[metricKey]}</span>
                            <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                              {cvssValueLabels[metricKey][value] ?? value}
                            </span>
                          </dt>
                          <dd className="mt-1 text-xs leading-5 text-muted-foreground">
                            {cvssValueExplanations[metricKey][value]}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </CollapsibleContent>
              </Collapsible>

              <DetailSection title={t("findings.cvssBreakdownHeading")}>
                <div className="overflow-hidden rounded-lg border border-border">
                  <dl className="grid grid-cols-1 divide-y divide-border @min-[520px]:grid-cols-2 @min-[520px]:divide-x @min-[520px]:divide-y-0">
                    {CVSS_METRIC_KEYS.map((metricKey) => (
                      <div
                        key={metricKey}
                        className="flex items-center justify-between gap-3 border-b border-border px-3 py-2.5 last:border-b-0 @min-[520px]:[&:nth-last-child(-n+2)]:border-b-0"
                      >
                        <dt className="text-xs text-muted-foreground">
                          {cvssMetricLabels[metricKey]}
                        </dt>
                        <dd className="text-xs font-medium text-foreground">
                          {cvssValueLabels[metricKey][
                            finding.cvss_breakdown[metricKey]
                          ] ?? finding.cvss_breakdown[metricKey]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="flex min-w-0 items-center gap-2 border-t border-border px-3 py-1.5">
                    <div
                      className="min-w-0 flex-1 break-all font-mono text-[11px] text-muted-foreground"
                      translate="no"
                    >
                      {finding.cvss_vector}
                    </div>
                    <CopyTextButton
                      value={finding.cvss_vector}
                      label={t("findings.copyCvssVectorAria")}
                      successMessage={t("findings.cvssVectorCopied")}
                    />
                  </div>
                </div>
              </DetailSection>
            </section>
          </div>
        </div>
      </article>

      {surface === "findings_page" ? (
        <Dialog
          open={isShareDialogOpen}
          onOpenChange={(open) => {
            if (!isSharing) setIsShareDialogOpen(open);
          }}
        >
          <DialogContent
            showCloseButton={!isSharing}
            overlayClassName="bg-black/60 backdrop-blur-sm"
            className="p-4 sm:max-w-md sm:p-6"
          >
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                void handleShareFinding();
              }}
            >
              <DialogHeader className="pr-8 text-left">
                <DialogTitle>{t("findings.shareDialogTitle")}</DialogTitle>
                <DialogDescription>
                  {t("findings.shareDialogDesc")}
                </DialogDescription>
              </DialogHeader>
              <Input
                type="email"
                autoComplete="off"
                placeholder={t("findings.shareEmailPlaceholder")}
                aria-label={t("findings.recipientEmailAria")}
                value={shareEmail}
                disabled={isSharing}
                onChange={(event) => setShareEmail(event.target.value)}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSharing}
                  onClick={() => setIsShareDialogOpen(false)}
                >
                  {t("findings.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={isSharing || !shareEmail.trim()}
                >
                  {isSharing
                    ? t("findings.sending")
                    : t("findings.sendCopy")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}

      {surface === "findings_page" ? (
        <Dialog
          open={isCloseDialogOpen}
          onOpenChange={(open) => {
            if (!isClosing) setIsCloseDialogOpen(open);
          }}
        >
          <DialogContent
            showCloseButton={!isClosing}
            overlayClassName="bg-black/60 backdrop-blur-sm"
            className="max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain p-4 sm:max-w-xl sm:p-6"
          >
            <form
              className="space-y-5 sm:space-y-6"
              onSubmit={(event) => {
                event.preventDefault();
                void handleCloseFinding();
              }}
            >
              <DialogHeader className="pr-8 text-left">
                <DialogTitle>{t("findings.closeDialogTitle")}</DialogTitle>
                <DialogDescription>
                  {t("findings.closeDialogDesc")}
                </DialogDescription>
              </DialogHeader>

              <fieldset className="space-y-3">
                <legend className="text-sm font-medium text-foreground">
                  {t("findings.closeReasonLegend")}
                </legend>
                <RadioGroup
                  value={closureReason}
                  onValueChange={(value) =>
                    setClosureReason(value as FindingClosureReason)
                  }
                  className="grid gap-2 sm:grid-cols-3"
                >
                  {FINDING_CLOSURE_REASONS.map((reason) => (
                    <label
                      key={reason}
                      htmlFor={`finding-closure-${reason}`}
                      className={cn(
                        "flex min-h-12 cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors",
                        closureReason === reason
                          ? "border-foreground/50 bg-muted/50 text-foreground"
                          : "border-border text-muted-foreground hover:bg-muted/30 hover:text-foreground",
                      )}
                    >
                      <RadioGroupItem
                        id={`finding-closure-${reason}`}
                        value={reason}
                        aria-label={closureReasonLabels[reason]}
                      />
                      <span className="min-w-0 text-sm font-medium">
                        {closureReasonLabels[reason]}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>

              <div className="space-y-2">
                <label
                  htmlFor="finding-closure-context"
                  className="text-sm font-medium text-foreground"
                >
                  {t("findings.closureNoteLabel")}
                  <span className="ml-1 font-normal text-muted-foreground">
                    {t("findings.requiredSuffix")}
                  </span>
                </label>
                <Textarea
                  id="finding-closure-context"
                  name="finding-closure-context"
                  autoComplete="off"
                  value={closureContext}
                  onChange={(event) => setClosureContext(event.target.value)}
                  placeholder={t("findings.closureNotePlaceholder")}
                  maxLength={FINDING_CLOSURE_CONTEXT_MAX}
                  rows={4}
                  className="min-h-28 resize-y sm:min-h-32"
                  required
                />
                <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>{t("findings.closureNoteHint")}</span>
                  <span className="tabular-nums">
                    {closureContext.length}/{FINDING_CLOSURE_CONTEXT_MAX}
                  </span>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isClosing}
                  onClick={() => setIsCloseDialogOpen(false)}
                >
                  {t("findings.cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={isClosing || !closureContext.trim()}
                >
                  {isClosing
                    ? t("findings.closing")
                    : t("findings.closeFindingSubmit")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
