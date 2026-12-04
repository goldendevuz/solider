"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { captureAuthenticatedEvent } from "@/lib/analytics/client";
import type { RecoveryView } from "@/lib/cloud-recovery/service";
import { useI18n } from "@/app/contexts/I18nContext";
import { ISSUES_URL } from "@/lib/seo/site";

const stepKeys = {
  queued: "cloudRecovery.stepQueued",
  reboot_connected: "cloudRecovery.stepRebootConnected",
  inventory_observed: "cloudRecovery.stepInventoryObserved",
  backup_created: "cloudRecovery.stepBackupCreated",
  recovered_state_paused: "cloudRecovery.stepRecoveredStatePaused",
  normal_resume_verified: "cloudRecovery.stepNormalResumeVerified",
  final_state_paused: "cloudRecovery.stepFinalStatePaused",
  reconnecting: "cloudRecovery.stepReconnecting",
} as const;

export function CloudWorkspaceRecovery({
  surface = "cloud_connection_error",
}: {
  surface?: "cloud_connection_error" | "workspace_status";
}) {
  const { t } = useI18n();
  const [view, setView] = useState<RecoveryView>({ status: "hidden" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const exposed = useRef<string | null>(null);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch("/api/sandbox/recovery", {
      cache: "no-store",
      signal,
    });
    if (!response.ok) throw new Error("Recovery status unavailable");
    const next = await response.json();
    if (!signal?.aborted) {
      setView(next);
      setError(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal).catch(() => {
      if (!controller.signal.aborted && surface === "cloud_connection_error")
        setError(true);
    });
    return () => controller.abort();
  }, [refresh, surface]);
  useEffect(() => {
    // The acquisition deadline can close its stream before failure persistence
    // finishes. Reconcile that event independently, with six reads and backoff.
    const checkingRecordedFailure =
      view.status === "hidden" && surface === "cloud_connection_error";
    if (
      view.status !== "recovering" &&
      view.status !== "waiting" &&
      !checkingRecordedFailure
    )
      return;
    const controller = new AbortController();
    let hiddenChecks = 0;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        await refresh(controller.signal);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
      if (
        !controller.signal.aborted &&
        (!checkingRecordedFailure || ++hiddenChecks < 6)
      )
        timer = setTimeout(
          () => void poll(),
          checkingRecordedFailure
            ? Math.min(5000 * 2 ** hiddenChecks, 30000)
            : 5000,
        );
    };
    timer = setTimeout(() => void poll(), 5000);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [view.status, refresh, surface]);
  useEffect(() => {
    if (
      view.status === "offered" &&
      view.token &&
      exposed.current !== view.token
    ) {
      exposed.current = view.token;
      captureAuthenticatedEvent("cloud_workspace_customer_recovery_exposed", {
        surface,
      });
    }
  }, [view, surface]);
  async function decide(decision: boolean | "reopen") {
    if (!view.token || busy) return;
    setBusy(true);
    setError(false);
    try {
      const response = await fetch("/api/sandbox/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          decision === "reopen"
            ? { token: view.token, reopen: true }
            : { token: view.token, confirmed: decision },
        ),
      });
      if (!response.ok) throw new Error("Recovery confirmation unavailable");
      setView(await response.json());
    } catch {
      // The server may have accepted consent. Read status; never repeat POST.
      setView({ status: "recovering", step: "queued" });
      setError(true);
      void refresh().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  async function contactSupport() {
    const message = t("cloudRecovery.supportDraft", {
      reference: view.reference ?? t("cloudRecovery.unavailableValue"),
      status: view.status,
    });
    try {
      if (
        typeof (window as Window & { Intercom?: unknown }).Intercom !==
        "function"
      )
        throw new Error("Messenger unavailable");
      const intercom = await import("@intercom/messenger-js-sdk");
      // Opens a draft. Only the customer can send it.
      intercom.showNewMessage(message);
    } catch {
      window.open(ISSUES_URL, "_blank", "noopener,noreferrer");
    }
  }
  if (view.status === "hidden" && !error) return null;
  const stepKey =
    stepKeys[(view.step ?? "queued") as keyof typeof stepKeys] ??
    "cloudRecovery.stepFallback";
  return (
    <div
      className="mt-3 rounded-lg border p-4 text-sm"
      aria-label={t("cloudRecovery.regionAria")}
    >
      <p className="font-medium mb-2">{t("cloudRecovery.title")}</p>
      {view.status === "hidden" ? null : view.status === "declined" ? (
        <>
          <p>{t("cloudRecovery.declined")}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => void decide("reopen")}
          >
            {t("cloudRecovery.reviewRecovery")}
          </Button>
        </>
      ) : view.status === "offered" ? (
        <>
          <p>{t("cloudRecovery.offeredTitle")}</p>
          <p className="mt-2 text-muted-foreground">
            {t("cloudRecovery.offeredHint")}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" disabled={busy} onClick={() => void decide(true)}>
              {busy
                ? t("cloudRecovery.submitting")
                : t("cloudRecovery.recoverWorkspace")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => void decide(false)}
            >
              {t("cloudRecovery.notNow")}
            </Button>
          </div>
        </>
      ) : view.status === "recovered" ? (
        <p role="status">{t("cloudRecovery.recovered")}</p>
      ) : view.status === "support" ? (
        <>
          <p role="alert">{t("cloudRecovery.supportNeeded")}</p>
          {view.reference && (
            <p className="mt-2 text-muted-foreground">
              {t("cloudRecovery.reference", { reference: view.reference })}
            </p>
          )}
          <Button
            className="mt-3"
            size="sm"
            onClick={() => void contactSupport()}
          >
            {t("cloudRecovery.contactSupport")}
          </Button>
          <a
            className="ml-3 underline"
            href={ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("cloudRecovery.helpCenter")}
          </a>
        </>
      ) : (
        <p role="status">
          {view.status === "waiting"
            ? t("cloudRecovery.waitingHint")
            : t(stepKey)}{" "}
          {t("cloudRecovery.leavePageHint")}
        </p>
      )}
      {error && (
        <p className="mt-2" role="alert">
          {view.status === "hidden"
            ? t("cloudRecovery.errorHidden")
            : t("cloudRecovery.errorActive")}
          <Button
            className="ml-2"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => void refresh().catch(() => setError(true))}
          >
            {t("cloudRecovery.checkStatus")}
          </Button>
        </p>
      )}
    </div>
  );
}
