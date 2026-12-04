"use client";

import { DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { MessageSquare, Infinity } from "lucide-react";
import type { ChatMode } from "@/types/chat";
import { ModeOptionItem } from "./ModeOptionItem";
import { useI18n } from "@/app/contexts/I18nContext";

export interface ModeSelectorContentProps {
  setChatMode: (mode: ChatMode) => void;
  onAgentModeClick: () => void;
}

export function ModeSelectorContent({
  setChatMode,
  onAgentModeClick,
}: ModeSelectorContentProps) {
  const { t } = useI18n();
  return (
    <DropdownMenuContent align="start" className="w-54">
      <ModeOptionItem
        icon={MessageSquare}
        title={t("modeSelector.askTitle")}
        description={t("modeSelector.askDescription")}
        onClick={() => setChatMode("ask")}
        data-testid="mode-ask"
      />
      <ModeOptionItem
        icon={Infinity}
        title={t("modeSelector.agentTitle")}
        description={t("modeSelector.agentDescription")}
        onClick={onAgentModeClick}
        data-testid="mode-agent"
      />
    </DropdownMenuContent>
  );
}
