"use client";

import React, { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { useGlobalState } from "@/app/contexts/GlobalState";
import { ManageSharedChatsDialog } from "./ManageSharedChatsDialog";
import { formatTaskUiCopy } from "@/app/utils/task-ui-copy";
import {
  AnalyticsConsentPreferences,
  useAnalyticsConsentPreferencesAvailable,
} from "@/app/components/AnalyticsConsentManager";

import { useDeletionConfirmation } from "@/app/hooks/useDeletionConfirmation";
import { useI18n } from "@/app/contexts/I18nContext";

const DataControlsTab = () => {
  const { t } = useI18n();
  const confirmDeletion = useDeletionConfirmation();
  const { subscription } = useGlobalState();
  const analyticsPreferencesAvailable =
    useAnalyticsConsentPreferencesAvailable();
  const [showDeleteChats, setShowDeleteChats] = useState(false);
  const [isDeletingChats, setIsDeletingChats] = useState(false);
  const [showDeleteSandboxes, setShowDeleteSandboxes] = useState(false);
  const [isDeletingSandboxes, setIsDeletingSandboxes] = useState(false);
  const [showManageSharedChats, setShowManageSharedChats] = useState(false);
  const modelImprovement = useQuery(
    api.userCustomization.getModelImprovementPreference,
    {},
  );
  const saveModelImprovement = useMutation(
    api.userCustomization.setModelImprovementPreference,
  );
  const [pendingModelImprovement, setPendingModelImprovement] = useState<
    boolean | null
  >(null);
  const [failedModelImprovement, setFailedModelImprovement] = useState<
    boolean | null
  >(null);
  const isSavingModelImprovement = pendingModelImprovement !== null;

  const handleModelImprovementChange = async (enabled: boolean) => {
    if (!modelImprovement || isSavingModelImprovement) return;
    setPendingModelImprovement(enabled);
    setFailedModelImprovement(null);
    try {
      await saveModelImprovement({ enabled });
      toast.success(
        enabled ? t("dataControls.modelEnabled") : t("dataControls.modelDisabled"),
      );
    } catch {
      setFailedModelImprovement(enabled);
      toast.error(
        t("dataControls.modelSaveFailed"),
      );
    } finally {
      setPendingModelImprovement(null);
    }
  };

  const handleDeleteAllChats = async () => {
    if (isDeletingChats) return;
    setIsDeletingChats(true);
    try {
      await confirmDeletion(
        async () => {
          const response = await fetch("/api/chats", { method: "DELETE" });
          if (!response.ok) {
            throw new Error(
              (await response.text()) || t("dataControls.deleteTasksFailed"),
            );
          }
        },
        {},
        t("dataControls.deletingTasks"),
      );

      setShowDeleteChats(false);
      window.location.href = "/";
    } catch (error) {
      console.error("Failed to delete all chats:", error);
      const errorMessage =
        error instanceof Error ? error.message : t("dataControls.deleteTasksFailed");
      toast.error(formatTaskUiCopy(errorMessage));
    } finally {
      setIsDeletingChats(false);
    }
  };

  const handleDeleteSandboxes = async () => {
    if (isDeletingSandboxes) return;
    setIsDeletingSandboxes(true);
    try {
      const response = await fetch("/api/delete-sandboxes", {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || t("dataControls.deleteSandboxFailed"));
      }

      toast.success(t("dataControls.sandboxDeleted"));
      setShowDeleteSandboxes(false);
    } catch (error) {
      console.error("Failed to delete sandbox:", error);
      toast.error(t("dataControls.deleteSandboxFailed"));
    } finally {
      setIsDeletingSandboxes(false);
    }
  };

  return (
    <div className="space-y-6 min-h-0">
      <div className="flex items-start justify-between gap-4 py-3">
        <div className="min-w-0">
          <label htmlFor="model-improvement" className="font-medium">
            {t("dataControls.improveModel")}
          </label>
          <p
            id="model-improvement-description"
            className="mt-1 text-sm text-muted-foreground"
          >
            {t("dataControls.modelDescription")}
          </p>
          <p
            id="model-improvement-status"
            role="status"
            className="mt-2 text-sm text-muted-foreground empty:mt-0"
          >
            {modelImprovement === undefined
              ? t("dataControls.loadingPreference")
              : modelImprovement === null
                ? t("dataControls.signInPreference")
                : isSavingModelImprovement
                  ? t("dataControls.saving")
                  : null}
          </p>
          {modelImprovement && failedModelImprovement !== null && (
            <div className="mt-2 space-y-2">
              <p role="alert" className="text-sm text-destructive">
                {t("dataControls.changeNotSaved")}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleModelImprovementChange(failedModelImprovement)
                }
              >
                {t("dataControls.retrySaving")}
              </Button>
            </div>
          )}
        </div>
        <Switch
          id="model-improvement"
          className="mt-1 shrink-0 data-[state=checked]:bg-blue-600"
          aria-describedby="model-improvement-description model-improvement-status"
          checked={
            modelImprovement
              ? (pendingModelImprovement ?? modelImprovement.enabled)
              : false
          }
          disabled={!modelImprovement || isSavingModelImprovement}
          onCheckedChange={handleModelImprovementChange}
        />
      </div>

      <div className="border-t" />

      {/* Manage Shared Chats Section */}
      <div>
        <div className="flex items-center justify-between py-3">
          <div>
            <div className="font-medium">{t("dataControls.sharedTasks")}</div>
            <div className="text-sm text-muted-foreground mt-1">
              {t("dataControls.sharedDescription")}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowManageSharedChats(true)}
            aria-label={t("dataControls.manageSharedTasks")}
          >
            {t("dataControls.manage")}
          </Button>
        </div>
      </div>

      {/* Divider */}
      <div className="border-t" />

      {/* Delete All Chats Section */}
      <div>
        <div className="flex items-center justify-between py-3">
          <div>
            <div className="font-medium">{t("dataControls.deleteAllTasks")}</div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowDeleteChats(true)}
            aria-label={t("dataControls.deleteAllTasks")}
          >
            {t("dataControls.deleteAll")}
          </Button>
        </div>
      </div>

      {/* Delete Terminal Sandbox Section */}
      {true && (
        <div>
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="font-medium">{t("dataControls.deleteTerminalSandbox")}</div>
              <div className="text-sm text-muted-foreground mt-1">
                {t("dataControls.removeTerminalData")}
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowDeleteSandboxes(true)}
              aria-label={t("dataControls.deleteTerminalSandbox")}
            >
              {t("dataControls.delete")}
            </Button>
          </div>
        </div>
      )}

      {analyticsPreferencesAvailable ? (
        <>
          {/* Divider */}
          <div className="border-t" />

          {/* Analytics Cookie Section */}
          <div>
            <div className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <div className="font-medium">{t("dataControls.analyticsCookies")}</div>
                <div className="text-muted-foreground mt-1 text-sm">
                  {t("dataControls.analyticsDescription")}
                </div>
              </div>
              <AnalyticsConsentPreferences>
                <Button variant="outline" size="sm">
                  {t("dataControls.manage")}
                </Button>
              </AnalyticsConsentPreferences>
            </div>
          </div>
        </>
      ) : null}

      {/* Divider */}
      <div className="border-t" />

      {/* Security & Trust Section */}
      <div className="py-3">
        <div className="text-sm text-muted-foreground">
          {t("dataControls.trustPrefix")}{" "}
          <a
            href="/trust"
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline underline-offset-2"
          >
            {t("dataControls.securityTrust")}
          </a>{" "}
          {" "}{t("dataControls.trustSuffix")}
        </div>
      </div>

      {/* Delete All Chats Confirmation Dialog */}
      <AlertDialog
        pending={isDeletingChats}
        open={showDeleteChats}
        onOpenChange={setShowDeleteChats}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("dataControls.clearTasksTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("dataControls.clearTasksDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingChats}>
              {t("dataControls.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDeleteAllChats();
              }}
              disabled={isDeletingChats}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingChats ? t("dataControls.deleting") : t("dataControls.confirmDeletion")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Terminal Sandbox Confirmation Dialog */}
      <AlertDialog
        pending={isDeletingSandboxes}
        open={showDeleteSandboxes}
        onOpenChange={setShowDeleteSandboxes}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("dataControls.deleteSandboxTitle")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("dataControls.deleteSandboxDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingSandboxes}>
              {t("dataControls.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleDeleteSandboxes();
              }}
              disabled={isDeletingSandboxes}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingSandboxes ? t("dataControls.deleting") : t("dataControls.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Manage Shared Chats Dialog */}
      <ManageSharedChatsDialog
        open={showManageSharedChats}
        onOpenChange={setShowManageSharedChats}
      />
    </div>
  );
};

export { DataControlsTab };
