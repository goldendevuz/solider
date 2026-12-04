"use client";

import { CloudNetworkSettings } from "./CloudNetworkSettings";
import { isCloudAgentUnlockedForFree } from "@/lib/experiments/solider-cloud-agent";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGlobalState } from "@/app/contexts/GlobalState";
import type { QueueBehavior } from "@/types/chat";
import { SandboxSelector } from "@/app/components/SandboxSelector";
import { AgentPermissionSelector } from "@/app/components/AgentPermissionSelector";
import { useI18n } from "@/app/contexts/I18nContext";

const AgentsTab = () => {
  const { t } = useI18n();
  const {
    queueBehavior,
    setQueueBehavior,
    subscription,
    sandboxPreference,
    setSandboxPreference,
  } = useGlobalState();

  const queueBehaviorOptions: Array<{
    value: QueueBehavior;
    label: string;
  }> = [
    {
      value: "queue",
      label: t("agentsTab.queueAfterCurrent"),
    },
    {
      value: "stop-and-send",
      label: t("agentsTab.stopAndSendRightAway"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Execution Environment - Available to all users */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b gap-3">
          <div className="flex-1">
            <div className="font-medium">
              {t("agentsTab.defaultExecutionEnv")}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("agentsTab.defaultExecutionEnvDesc")}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <SandboxSelector
              value={sandboxPreference}
              onChange={setSandboxPreference}
              disabled={false}
              size="md"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b gap-3">
          <div className="flex-1">
            <div className="font-medium">
              {t("agentsTab.defaultPermissions")}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("agentsTab.defaultPermissionsDesc")}
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <AgentPermissionSelector size="md" analyticsSurface="agents_tab" />
          </div>
        </div>
      </div>

      {/* Solider.uz change: this fork has no payments, so "free" never
          upgrades. Hiding network settings from every account would make
          the cloud sandbox's allowed-destinations list unreachable.
          See lib/experiments/solider-cloud-agent.ts. */}
      {(subscription !== "free" || isCloudAgentUnlockedForFree()) && (
        <CloudNetworkSettings />
      )}

      {/* Queue Messages - Only show for Pro/Ultra/Team users */}
      {subscription !== "free" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-3 border-b gap-3">
            <div className="flex-1">
              <div className="font-medium">{t("agentsTab.queueMessages")}</div>
              <div className="text-sm text-muted-foreground">
                {t("agentsTab.queueMessagesDesc")}
              </div>
            </div>
            <Select
              value={queueBehavior}
              onValueChange={(value) =>
                setQueueBehavior(value as QueueBehavior)
              }
            >
              <SelectTrigger className="w-full sm:w-auto">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {queueBehaviorOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
};

export { AgentsTab };
