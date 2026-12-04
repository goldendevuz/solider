"use client";

import { Button } from "@/components/ui/button";
import { SandboxSelector } from "../SandboxSelector";
import { useState } from "react";
import type { SetSandboxPreference } from "@/app/hooks/useSandboxPreference";
import { useI18n } from "@/app/contexts/I18nContext";

export function DisconnectedComputerNotice({
  isNewChat,
  sandboxPreference,
  onSelect,
  onReconnect,
  reconnecting,
  reconnectInstructions,
}: {
  isNewChat: boolean;
  sandboxPreference: string;
  onSelect: SetSandboxPreference;
  onReconnect: () => void;
  reconnecting: boolean;
  reconnectInstructions?: string;
}) {
  const { t } = useI18n();
  const [showInstructions, setShowInstructions] = useState(false);
  return (
    <div
      role="status"
      className="computer-reconnection-warning mb-2 rounded-lg border border-amber-500/25 px-3 py-2 text-sm text-foreground"
    >
      <p className="font-medium">{t("disconnectedComputer.title")}</p>
      <p>
        {isNewChat
          ? t("disconnectedComputer.newChatDesc")
          : t("disconnectedComputer.existingChatDesc")}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            if (reconnectInstructions) setShowInstructions(true);
            else onReconnect();
          }}
          disabled={reconnecting}
        >
          {reconnecting
            ? t("disconnectedComputer.reconnecting")
            : t("disconnectedComputer.reconnect")}
        </Button>
        <SandboxSelector
          value={sandboxPreference}
          onChange={onSelect}
          triggerLabel={t("disconnectedComputer.chooseAnother")}
        />
      </div>
      {showInstructions && reconnectInstructions && (
        <p className="mt-2">{reconnectInstructions}</p>
      )}
    </div>
  );
}
