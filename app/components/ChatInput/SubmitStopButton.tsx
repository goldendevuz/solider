"use client";

import { Button } from "@/components/ui/button";
import { TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { ArrowUp, Square } from "lucide-react";
import { useHotkeys } from "react-hotkeys-hook";
import type { ChatStatus } from "@/types";
import type { ChatMode } from "@/types/chat";
import type { UploadedFileState } from "@/types/file";
import { useI18n } from "@/app/contexts/I18nContext";

const BASE_BUTTON_CLASSES = "rounded-full p-0 w-8 h-8 min-w-0";

const FREE_STOP_BUTTON_VARIANT_CLASSES: Record<ChatMode, string> = {
  agent:
    "bg-red-500/10 hover:bg-red-500/20 text-red-700 dark:bg-red-400/10 dark:hover:bg-red-400/20 dark:text-red-400 focus-visible:ring-red-500",
  ask: "bg-muted hover:bg-muted/70 text-foreground",
};

const PAID_STOP_BUTTON_VARIANT_CLASSES: Record<ChatMode, string> = {
  agent: "bg-muted hover:bg-muted/70 text-foreground",
  ask: "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:bg-emerald-400/10 dark:hover:bg-emerald-400/20 dark:text-emerald-400 focus-visible:ring-emerald-500",
};

function getStopButtonVariantClasses(
  mode: ChatMode,
  isPaid: boolean,
  useNeutralAgentStyle: boolean,
): string {
  const modeVariantClasses =
    isPaid || (mode === "agent" && useNeutralAgentStyle)
      ? PAID_STOP_BUTTON_VARIANT_CLASSES
      : FREE_STOP_BUTTON_VARIANT_CLASSES;
  return modeVariantClasses[mode] ?? modeVariantClasses.ask;
}

function getSubmitButtonVariantClasses(
  mode: ChatMode,
  isPaid: boolean,
  useNeutralAgentStyle: boolean,
): string {
  if (!isPaid && mode === "agent" && !useNeutralAgentStyle) {
    return "bg-brand text-brand-foreground hover:bg-brand hover:opacity-100 hover:brightness-110";
  }
  if (isPaid && mode === "ask") {
    return "bg-brand text-brand-foreground hover:bg-brand hover:opacity-100 hover:brightness-110";
  }
  return "bg-brand text-brand-foreground hover:bg-brand hover:opacity-100 hover:brightness-110";
}

function getSendButtonTooltip(
  t: ReturnType<typeof useI18n>["t"],
  isOnline: boolean,
  hasFileErrors: boolean,
  isUploading: boolean,
  sendDisabledReason?: string,
): string {
  if (sendDisabledReason) return sendDisabledReason;
  if (!isOnline) return t("submitStop.reconnectToSend");
  if (hasFileErrors) return t("submitStop.removeFailedFiles");
  if (isUploading) return t("submitStop.uploadPending");
  return t("submitStop.sendTooltip");
}

export interface SubmitStopButtonProps {
  isGenerating: boolean;
  hideStop: boolean;
  onStop: () => void;
  onSubmit: (e: React.FormEvent) => void | Promise<void>;
  status: ChatStatus;
  isUploadingFiles: boolean;
  input: string;
  uploadedFiles: UploadedFileState[];
  chatMode: ChatMode;
  isPaid?: boolean;
  useNeutralAgentStyle?: boolean;
  isOnline?: boolean;
  sendDisabledReason?: string;
}

export function SubmitStopButton({
  isGenerating,
  hideStop,
  onStop,
  onSubmit,
  status,
  isUploadingFiles,
  input,
  uploadedFiles,
  chatMode,
  isPaid = false,
  useNeutralAgentStyle = false,
  isOnline = true,
  sendDisabledReason,
}: SubmitStopButtonProps) {
  const { t } = useI18n();
  useHotkeys(
    "ctrl+c",
    (e) => {
      e.preventDefault();
      onStop();
    },
    {
      enabled: isGenerating && !hideStop,
      enableOnFormTags: true,
      enableOnContentEditable: true,
      preventDefault: true,
      description: t("submitStop.stopHotkeyDesc"),
    },
    [isGenerating, onStop],
  );

  const containerClass = "flex gap-2 shrink-0 items-center ml-auto";

  if (isGenerating && !hideStop) {
    return (
      <div className={containerClass}>
        <TooltipPrimitive.Root>
          <TooltipTrigger asChild>
            <Button
              type="button"
              onClick={onStop}
              variant="ghost"
              className={`${BASE_BUTTON_CLASSES} ${getStopButtonVariantClasses(chatMode, isPaid, useNeutralAgentStyle)}`}
              aria-label={t("submitStop.stopAria")}
            >
              <Square className="w-[15px] h-[15px]" fill="currentColor" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>{t("submitStop.stopTooltip")}</p>
          </TooltipContent>
        </TooltipPrimitive.Root>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <form onSubmit={onSubmit}>
        <TooltipPrimitive.Root>
          <TooltipTrigger asChild>
            <div className="inline-block">
              <Button
                type="submit"
                disabled={
                  !!sendDisabledReason ||
                  !isOnline ||
                  status !== "ready" ||
                  isUploadingFiles ||
                  (!input.trim() && uploadedFiles.length === 0)
                }
                variant="default"
                className={`${BASE_BUTTON_CLASSES} ${getSubmitButtonVariantClasses(chatMode, isPaid, useNeutralAgentStyle)}`}
                aria-label={t("submitStop.sendAria")}
                data-testid="send-button"
              >
                <ArrowUp size={15} strokeWidth={3} />
              </Button>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>
              {getSendButtonTooltip(
                t,
                isOnline,
                uploadedFiles.some((f) => f.error),
                isUploadingFiles,
                sendDisabledReason,
              )}
            </p>
          </TooltipContent>
        </TooltipPrimitive.Root>
      </form>
    </div>
  );
}
