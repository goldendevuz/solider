import type { LimitRescueRequest } from "@/types/chat";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ChatMode } from "@/types/chat";
import { useDataStreamState } from "@/app/components/DataStreamProvider";
import { Button } from "@/components/ui/button";
import { AGENT_RUN_SPEND_CAP_FINISH_REASON } from "@/lib/chat/agent-run-spend-cap";
import {
  BUDGET_EXHAUSTION_FINISH_REASON,
  STEP_LIMIT_FINISH_REASON,
  CLIENT_SAVED_FINISH_REASON,
  OUTPUT_LIMIT_FINISH_REASON,
  POST_SUMMARIZATION_INCOMPLETE_FINISH_REASON,
} from "@/lib/chat/stop-conditions";
import type { SelectedModel } from "@/types/chat";
import { BudgetExhaustedNotice } from "./BudgetExhaustedNotice";
import { useI18n } from "@/app/contexts/I18nContext";

interface FinishReasonNoticeProps {
  finishReason?: string;
  mode?: ChatMode;
  agentRunSpendCapPremiumContinuationAllowed?: boolean;
  onContinue?: (
    selectedModelOverride?: SelectedModel,
    limitRescue?: LimitRescueRequest,
  ) => void | Promise<void>;
}

export const FinishReasonNotice = ({
  finishReason,
  mode,
  onContinue,
}: FinishReasonNoticeProps) => {
  const { t } = useI18n();
  const { isAutoResuming, isAutoContinuing } = useDataStreamState();
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);
  const resume = async (
    selectedModelOverride?: SelectedModel,
    limitRescue?: LimitRescueRequest,
  ) => {
    if (!onContinue || pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    try {
      if (limitRescue) await onContinue(selectedModelOverride, limitRescue);
      else await onContinue(selectedModelOverride);
    } catch {
      toast.error(t("finishReason.resumeFailed"));
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  if (!finishReason) return null;

  if (isAutoContinuing) {
    return (
      <div className="mt-2 w-full" role="status" aria-live="polite">
        <div className="bg-muted text-muted-foreground rounded-lg px-3 py-2 border border-border">
          {t("finishReason.continuingAutomatically")}
        </div>
      </div>
    );
  }

  if (isAutoResuming) return null;

  if (finishReason === BUDGET_EXHAUSTION_FINISH_REASON) {
    // A manual attempt goes through normal server admission and resumes the
    // existing task. It does not regenerate completed work or bypass billing.
    return (
      <BudgetExhaustedNotice
        onContinue={onContinue ? resume : undefined}
        pending={pending}
        mode={mode}
      />
    );
  }

  const getNoticeContent = () => {
    if (
      finishReason === STEP_LIMIT_FINISH_REASON ||
      finishReason === "tool-calls"
    ) {
      return (
        <>{t("finishReason.stepLimit")}</>
      );
    }

    if (finishReason === CLIENT_SAVED_FINISH_REASON) {
      return <>{t("finishReason.agentStopped")}</>;
    }

    if (finishReason === "timeout" || finishReason === "preemptive-timeout") {
      return (
        <>{t("finishReason.timeLimit")}</>
      );
    }

    if (finishReason === OUTPUT_LIMIT_FINISH_REASON) {
      return (
        <>
          {t("finishReason.outputLimit")}
        </>
      );
    }

    if (finishReason === "context-limit") {
      return (
        <>
          {t("finishReason.contextLimit")}
        </>
      );
    }

    if (finishReason === POST_SUMMARIZATION_INCOMPLETE_FINISH_REASON) {
      return (
        <>{t("finishReason.compacted")}</>
      );
    }

    if (finishReason === AGENT_RUN_SPEND_CAP_FINISH_REASON) {
      return <>{t("finishReason.legacySpendCap")}</>;
    }

    return null;
  };

  const content = getNoticeContent();

  if (!content) return null;

  const showContinue = !!onContinue;
  const continueButtonLabel =
    finishReason === CLIENT_SAVED_FINISH_REASON
      ? t("finishReason.resumeTask")
      : t("finishReason.continue");

  return (
    <div className="mt-2 w-full">
      <div className="bg-muted text-muted-foreground rounded-lg px-3 py-2 border border-border flex items-center justify-between gap-3 flex-wrap">
        <span>{content}</span>
        {showContinue && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() => void resume()}
          >
            {pending ? t("finishReason.resuming") : continueButtonLabel}
          </Button>
        )}
      </div>
    </div>
  );
};
