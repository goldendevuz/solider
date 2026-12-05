"use client";

import { useCallback } from "react";
import {
  AlertTriangle,
  ChevronDown,
  Hand,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import {
  type ActiveAgentToolApprovalRequest,
  useAgentApproval,
} from "@/app/contexts/AgentApprovalContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deriveAgentApprovalTargetGrant } from "@/lib/chat/agent-approval-grants";
import { useI18n } from "@/app/contexts/I18nContext";
import type { MessageKey } from "@/lib/i18n/translate";

type AgentApprovalPromptProps = {
  request: ActiveAgentToolApprovalRequest;
  hasConnectionError?: boolean;
  onRetryConnection?: () => void;
  onStop: () => void;
};

const getApprovalCategory = (
  request: ActiveAgentToolApprovalRequest,
  t: ReturnType<typeof useI18n>["t"],
) => {
  const action =
    request.operation === "terminal_execute"
      ? t("approval.catTerminalCommand")
      : request.operation === "terminal_interact"
        ? t("approval.catTerminalAccess")
        : request.kind === "file"
          ? t("approval.catFileChange")
          : request.kind === "terminal"
            ? t("approval.catTerminalCommand")
            : t("approval.catAgentAction");
  return request.sourceAgentName
    ? `${request.sourceAgentName} · ${action}`
    : action;
};

const getReusableApprovalDescription = (
  grant: NonNullable<ReturnType<typeof deriveAgentApprovalTargetGrant>>,
  t: ReturnType<typeof useI18n>["t"],
): string => {
  if (grant.kind === "terminal_command") {
    return t("approval.grantCommands", { cmd: grant.argv.join(" ") });
  }
  if (grant.kind === "terminal_interaction") {
    return t("approval.grantInteraction", { action: grant.action });
  }
  return t("approval.grantFileChanges", { path: grant.path });
};

const formatRiskCategory = (
  value: string,
  t: (key: MessageKey) => string,
): string => {
  const keyMap: Record<string, MessageKey> = {
    routine: "approval.riskCategories.routine",
    destructive: "approval.riskCategories.destructive",
    credential_access: "approval.riskCategories.credential_access",
    data_egress: "approval.riskCategories.data_egress",
    security_weakening: "approval.riskCategories.security_weakening",
    scope_expansion: "approval.riskCategories.scope_expansion",
    prompt_injection: "approval.riskCategories.prompt_injection",
    unknown: "approval.riskCategories.unknown",
  };
  return keyMap[value] ? t(keyMap[value]) : value.replaceAll("_", " ");
};

const normalizeApprovalText = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const isGenericActionEcho = (purpose: string, target: string): boolean => {
  const normalizedPurpose = normalizeApprovalText(purpose);
  const normalizedTarget = normalizeApprovalText(target);
  if (!normalizedPurpose || !normalizedTarget) return false;
  if (normalizedPurpose === normalizedTarget) return true;

  const targetPrefix = normalizedTarget.split(" ").slice(0, 2).join(" ");
  const removableTargets = [normalizedTarget, targetPrefix].filter(
    (value, index, values) =>
      value.length >= 3 && values.indexOf(value) === index,
  );
  const genericWrapper =
    /^(?:(?:the )?user (?:requested|asked for|asked to|wants to) )?(?:(?:the )?(?:execution|execution of|running|run|to run|to execute|execute) )?(?:the )?command$/;

  return removableTargets.some((candidate) =>
    genericWrapper.test(
      normalizedPurpose.replace(candidate, " ").replace(/\s+/g, " ").trim(),
    ),
  );
};

export const getApprovalPurpose = (
  request: Pick<
    ActiveAgentToolApprovalRequest,
    "detail" | "justification" | "target"
  >,
): string => {
  const target = request.target?.trim() ?? "";
  const purpose = request.justification?.trim() ?? "";

  if (purpose) {
    return target && isGenericActionEcho(purpose, target) ? "" : purpose;
  }

  // Generic fallback copy adds noise when the exact action is already visible.
  return target ? "" : (request.detail?.trim() ?? "");
};

export function AgentApprovalPrompt({
  request,
  hasConnectionError = false,
  onRetryConnection,
  onStop,
}: AgentApprovalPromptProps) {
  const { t } = useI18n();
  const { session, sendToolApproval, toolApprovalSendStates } =
    useAgentApproval();
  const sendState = toolApprovalSendStates[request.approvalId] ?? "idle";
  const isSending = sendState === "sending";
  const isApproved = sendState === "approved";
  const isDenied = sendState === "denied";
  const isSettled = isApproved || isDenied;
  const hasSessionCredentials = Boolean(
    session?.sessionId.trim() && session.publicAccessToken.trim(),
  );
  const canSubmit = hasSessionCredentials && !isSending && !isSettled;
  const targetGrant = deriveAgentApprovalTargetGrant(request);
  const reusableApprovalLabel =
    targetGrant?.kind === "terminal_interaction"
      ? t("approval.allowForRun")
      : t("approval.allowConversation");
  const reusableApprovalDescription = targetGrant
    ? getReusableApprovalDescription(targetGrant, t)
    : "";
  const approvalTarget = request.target?.trim() ?? "";
  const purpose = getApprovalPurpose(request);

  const submitApproval = useCallback(
    async (reuseForConversation: boolean) => {
      if (!canSubmit) return;
      try {
        await sendToolApproval({
          approvalId: request.approvalId,
          toolCallId: request.toolCallId,
          decision: "approve",
          ...(reuseForConversation && targetGrant
            ? {
                grant: "target_prefix",
                targetPrefix: targetGrant.targetPrefix,
                targetKind: targetGrant.kind,
              }
            : {}),
        });
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : t("approval.sendErrorFallback"),
        );
      }
    },
    [
      canSubmit,
      request.approvalId,
      request.toolCallId,
      sendToolApproval,
      t,
      targetGrant,
    ],
  );

  const denyApproval = useCallback(async () => {
    if (!canSubmit) return;
    try {
      await sendToolApproval({
        approvalId: request.approvalId,
        toolCallId: request.toolCallId,
        decision: "deny",
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("approval.sendErrorFallback"),
      );
    }
  }, [canSubmit, request.approvalId, request.toolCallId, sendToolApproval, t]);

  const allowLabel = isApproved
    ? t("approval.approved")
    : isDenied
      ? t("approval.denied")
      : isSending
        ? t("approval.sending")
        : t("approval.allowOnce");

  return (
    <form
      aria-busy={isSending}
      className="order-2 flex min-w-0 flex-col gap-4 rounded-[22px] border border-black/8 bg-input-chat px-4 py-4 shadow-[0px_12px_32px_0px_rgba(0,0,0,0.02)] dark:border-border sm:order-1 sm:px-5 sm:py-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submitApproval(false);
      }}
      data-testid="agent-approval-prompt"
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Hand className="size-4" aria-hidden="true" />
        <span>{getApprovalCategory(request, t)}</span>
      </div>

      <div className="min-w-0 space-y-1.5">
        <div className="text-[15px] font-medium leading-5 text-foreground sm:text-base">
          {request.title}
        </div>
        {purpose ? (
          <p className="text-sm leading-5 text-muted-foreground">{purpose}</p>
        ) : null}
      </div>

      {approvalTarget ? (
        <pre
          aria-label={t("approval.exactActionAria")}
          className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-black/5 px-3 py-3 font-mono text-sm leading-6 text-foreground/80 dark:bg-white/5"
          data-testid="agent-approval-target"
        >
          <code translate="no">{request.target}</code>
        </pre>
      ) : null}

      {request.autoReview?.rolloutPhase === "enforce" ? (
        <div
          className="rounded-lg border border-black/8 bg-black/[0.025] px-3 py-2.5 dark:border-white/10 dark:bg-white/[0.03]"
          data-testid="agent-auto-review-summary"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
            <span>
              {request.autoReview.failureClass
                ? t("approval.autoReviewFailed")
                : t("approval.needsApproval")}
            </span>
          </div>
          <p className="mt-1 text-sm leading-5 text-muted-foreground">
            {request.autoReview.rationale}
          </p>
          <div className="mt-1 text-xs capitalize text-muted-foreground/80">
            {t("approval.riskLabel", {
              risk: formatRiskCategory(request.autoReview.riskCategory, t),
            })}
          </div>
        </div>
      ) : null}

      {!hasSessionCredentials ? (
        <div
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          data-testid="agent-approval-connection-state"
        >
          <div
            className="flex min-w-0 items-start gap-2 text-sm text-muted-foreground"
            role={hasConnectionError ? "alert" : "status"}
          >
            {hasConnectionError && onRetryConnection ? (
              <AlertTriangle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <LoaderCircle
                className="mt-0.5 size-4 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            )}
            <span>
              {hasConnectionError
                ? t("approval.sessionReconnectError")
                : t("approval.sessionReconnecting")}
            </span>
          </div>

          <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2">
            {hasConnectionError ? (
              <Button
                type="button"
                variant="outline"
                className="w-full rounded-full bg-transparent shadow-none sm:w-auto"
                onClick={onRetryConnection}
              >
                {t("approval.retryConnection")}
              </Button>
            ) : null}
            <Button
              type="button"
              variant={hasConnectionError ? "destructive" : "outline"}
              className="w-full rounded-full shadow-none sm:w-auto"
              onClick={onStop}
            >
              {t("approval.stopAgent")}
            </Button>
          </div>
        </div>
      ) : (
        <div
          className="flex items-center justify-end gap-2"
          data-testid="agent-approval-actions"
        >
          <Button
            type="button"
            variant="outline"
            disabled={!canSubmit}
            className="rounded-full bg-transparent shadow-none"
            onClick={() => void denyApproval()}
          >
            {t("approval.deny")}
          </Button>

          <div className="flex items-center">
            <Button
              type="submit"
              disabled={!canSubmit}
              className={
                targetGrant
                  ? "rounded-l-full rounded-r-none px-4"
                  : "rounded-full px-4"
              }
            >
              {allowLabel}
            </Button>

            {targetGrant ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    disabled={!canSubmit}
                    className="rounded-l-none rounded-r-full border-l border-primary/15 px-2"
                    aria-label={t("approval.moreOptionsAria")}
                  >
                    <ChevronDown aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="top"
                  align="end"
                  sideOffset={6}
                  className="min-w-56 rounded-xl p-1.5"
                >
                  <DropdownMenuItem
                    className="min-h-10 rounded-lg px-3 text-sm"
                    onSelect={() => void submitApproval(false)}
                  >
                    {t("approval.allowOnce")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="min-h-10 rounded-lg px-3 text-sm"
                    aria-label={`${reusableApprovalLabel}: ${reusableApprovalDescription}`}
                    onSelect={() => void submitApproval(true)}
                  >
                    {reusableApprovalLabel}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {isSending
          ? t("approval.srSending")
          : isApproved
            ? t("approval.srApproved")
            : isDenied
              ? t("approval.srDenied")
              : ""}
      </span>
    </form>
  );
}
