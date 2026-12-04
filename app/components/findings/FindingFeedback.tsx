"use client";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useI18n } from "@/app/contexts/I18nContext";
import { captureFindingEvent } from "@/lib/findings/client-telemetry";
import type { FindingDetailRecord } from "@/types/finding";

type FeedbackAnswer = "useful" | "needs_correction" | "not_checked";

/** Voluntary inline feedback; no popup, recurring prompt, or report content capture. */
export function FindingFeedback({ finding }: { finding: FindingDetailRecord }) {
  const { t } = useI18n();
  const submit = useMutation(api.findings.submitFindingFeedback);
  const [pending, setPending] = useState(false);
  const [answer, setAnswer] = useState<FeedbackAnswer | undefined>(
    finding.usefulness_feedback?.report_updated_at === finding.updated_at
      ? finding.usefulness_feedback.answer
      : undefined,
  );
  const answers: Record<FeedbackAnswer, string> = {
    useful: t("findings.feedbackUseful"),
    needs_correction: t("findings.feedbackNeedsCorrection"),
    not_checked: t("findings.feedbackNotChecked"),
  };
  const save = async (value: FeedbackAnswer) => {
    setPending(true);
    try {
      const result = await submit({
        findingId: finding.finding_id,
        expectedUpdatedAt: finding.updated_at,
        answer: value,
      });
      if (!result.success) {
        captureFindingEvent({
          operation: "feedback",
          outcome: "rejected",
          reason: result.error,
        });
        toast.error(
          result.error === "conflict"
            ? t("findings.feedbackConflict")
            : t("findings.feedbackUnavailable"),
        );
        return;
      }
      setAnswer(value);
      if (result.changed)
        captureFindingEvent({
          operation: "feedback",
          outcome: "success",
          answer: value,
          finding_id: finding.finding_id,
          report_updated_at: finding.updated_at,
        });
      toast.success(t("findings.feedbackSaved"));
    } catch {
      captureFindingEvent({
        operation: "feedback",
        outcome: "uncertain",
        reason: "general",
      });
      toast.error(t("findings.feedbackError"));
    } finally {
      setPending(false);
    }
  };
  return (
    <section
      className="space-y-3 rounded-lg border border-border p-4"
      aria-label={t("findings.feedbackSectionAria")}
    >
      <h4 className="text-sm font-semibold">{t("findings.feedbackPrompt")}</h4>
      <p className="text-xs text-muted-foreground">
        {t("findings.feedbackSubtext")}
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(answers) as FeedbackAnswer[]).map((value) => (
          <Button
            key={value}
            variant={answer === value ? "default" : "outline"}
            size="sm"
            disabled={pending}
            aria-pressed={answer === value}
            onClick={() => void save(value)}
          >
            {answers[value]}
          </Button>
        ))}
      </div>
    </section>
  );
}
