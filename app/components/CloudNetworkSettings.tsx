"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  normalizeNetworkPolicy,
  type NetworkSettings,
  type NetworkPolicy,
} from "@/lib/cloud-network/policy";
import { usePostHog } from "posthog-js/react";
import { toast } from "sonner";
import { useI18n } from "@/app/contexts/I18nContext";

export function CloudNetworkSettings() {
  const { t } = useI18n();
  const [saved, setSaved] = useState<NetworkSettings | null>(null);
  const [mode, setMode] = useState<NetworkPolicy["mode"]>("unrestricted");
  const [allow, setAllow] = useState("");
  const [operation, setOperation] = useState<"save" | "reload" | null>(null);
  const busy = operation !== null;
  const [error, setError] = useState("");
  const posthog = usePostHog();
  function adopt(value: NetworkSettings) {
    setSaved(value);
    setMode(value.policy.mode);
    setAllow(value.policy.allow.join("\n"));
  }
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/sandbox/network", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((value) => {
        if (!controller.signal.aborted) adopt(value);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError(t("cloudNetwork.loadError"));
      });
    posthog?.capture("cloud_network_settings_viewed");
    return () => controller.abort();
  }, [posthog]);
  // Only poll while the server owns an update. Keep edits locked so refreshing
  // its status cannot replace an unsaved draft, and bound abandoned updates.
  useEffect(() => {
    if (saved?.status !== "applying" || busy || error) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const deadline = setTimeout(() => {
      controller.abort();
      clearTimeout(timer);
      setError(
        t("cloudNetwork.timeout"),
      );
    }, 120_000);
    async function poll() {
      try {
        const response = await fetch("/api/sandbox/network", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const value: NetworkSettings = await response.json();
        if (controller.signal.aborted) return;
        adopt(value);
        if (value.status === "applying") timer = setTimeout(poll, 3_000);
      } catch {
        if (!controller.signal.aborted) {
          setSaved(null);
          setError(
            t("cloudNetwork.refreshError"),
          );
        }
      }
    }
    timer = setTimeout(poll, 3_000);
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(deadline);
    };
  }, [saved?.status, busy, error]);
  const updating = saved?.status === "applying" && !error;
  const showReload =
    operation === "reload" ||
    Boolean(error && (!saved || saved.status === "applying"));
  let policy: NetworkPolicy | null = null;
  let validationError = "";
  try {
    policy = normalizeNetworkPolicy({
      mode,
      allow:
        mode === "restricted"
          ? allow
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
    });
  } catch (e) {
    const validationMessages: Record<string, string> = {
      "Use a valid hostname, wildcard, IPv4 address, or IPv4 CIDR. URLs and ports are not supported.": t("cloudNetwork.invalidHost"),
      "Use a hostname, wildcard, IPv4 address, or IPv4 CIDR. URLs and ports are not supported.": t("cloudNetwork.invalidCidr"),
      "Use a canonical IPv4 address.": t("cloudNetwork.canonicalIp"),
      "IPv6 is not supported by this setting.": t("cloudNetwork.ipv6Unsupported"),
      "This destination belongs to the Solider operator and cannot be allowed.": t("cloudNetwork.protectedDestination"),
      "Add an allowed destination or choose No internet.": t("cloudNetwork.destinationRequired"),
      "Choose a network mode and use at most 100 destinations of up to 253 characters each.": t("cloudNetwork.policyInvalid"),
    };
    validationError = e instanceof Error
      ? validationMessages[e.message] ?? e.message
      : t("cloudNetwork.invalidDestinations");
  }
  const hasChanges = Boolean(
    saved &&
    (!policy ||
      policy.mode !== saved.policy.mode ||
      policy.allow.join("\n") !== saved.policy.allow.join("\n")),
  );
  const canRetry =
    saved?.status === "failed" ||
    (saved?.status === "applying" && Boolean(error));
  const showSave = Boolean(
    saved && (hasChanges || canRetry || operation === "save"),
  );
  async function reload() {
    setOperation("reload");
    setError("");
    try {
      const response = await fetch("/api/sandbox/network");
      if (!response.ok) throw new Error();
      adopt(await response.json());
    } catch {
      setError(t("cloudNetwork.loadError"));
    } finally {
      setOperation(null);
    }
  }
  async function save() {
    if (!saved || !policy || busy || updating || (!hasChanges && !canRetry))
      return;
    setOperation("save");
    setError("");
    try {
      const response = await fetch("/api/sandbox/network", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ policy, expectedRevision: saved.revision }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error ??
            result.cause ??
            t("cloudNetwork.applyError"),
        );
      }
      adopt(result);
      toast.success(t("cloudNetwork.updated"));
    } catch (e) {
      // Even a lost response may have persisted a new revision. Read it before
      // retrying.
      setSaved(null);
      setError(
        e instanceof Error ? e.message : t("cloudNetwork.applyFailed"),
      );
    } finally {
      setOperation(null);
    }
  }
  return (
    <section
      className="space-y-3 border-b pb-6"
      aria-labelledby="cloud-network-title"
    >
      <div>
        <h3 id="cloud-network-title" className="font-medium">
          {t("cloudNetwork.title")}
        </h3>
        <p className="text-sm text-muted-foreground">
          {t("cloudNetwork.description")}
        </p>
      </div>
      <Label htmlFor="cloud-network-mode">{t("cloudNetwork.access")}</Label>
      <Select
        value={mode}
        onValueChange={(value) => setMode(value as NetworkPolicy["mode"])}
        disabled={busy || !saved || updating}
      >
        <SelectTrigger id="cloud-network-mode">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="unrestricted">{t("cloudNetwork.internetAccess")}</SelectItem>
          <SelectItem value="restricted">{t("cloudNetwork.allowedOnly")}</SelectItem>
          <SelectItem value="offline">{t("cloudNetwork.noInternet")}</SelectItem>
        </SelectContent>
      </Select>
      {mode === "restricted" && (
        <div className="space-y-2">
          <Label htmlFor="cloud-network-allow">{t("cloudNetwork.allowedDestinations")}</Label>
          <Textarea
            id="cloud-network-allow"
            value={allow}
            onChange={(e) => setAllow(e.target.value)}
            disabled={busy || !saved || updating}
            placeholder={t("cloudNetwork.placeholder")}
            rows={4}
          />
          <p className="text-xs text-muted-foreground">
            {t("cloudNetwork.onePerLine")}
          </p>
        </div>
      )}
      {saved?.status === "failed" && (
        <p role="status" className="text-sm text-amber-600 dark:text-amber-400">
          {t("cloudNetwork.unverified")}
        </p>
      )}
      {updating && (
        <p role="status" className="text-sm">
          {t("cloudNetwork.updating")}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {hasChanges && validationError && (
        <p role="alert" className="text-sm text-destructive">
          {validationError}
        </p>
      )}
      {(showSave || showReload) && (
        <div className="flex gap-2">
          {showSave && (
            <Button onClick={save} disabled={busy || updating || !policy}>
              {operation === "save"
                ? t("cloudNetwork.saving")
                : hasChanges
                  ? t("cloudNetwork.saveChanges")
                  : t("cloudNetwork.retry")}
            </Button>
          )}
          {showReload && (
            <Button variant="outline" onClick={reload} disabled={busy}>
              {operation === "reload" ? t("cloudNetwork.reloading") : t("cloudNetwork.reloadSettings")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
