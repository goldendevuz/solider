"use client";

import { useEffect, useRef, useState } from "react";
import { Cloud, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useDetectedPlatform } from "@/app/download/DownloadSection";
import { redirectToPricing } from "@/app/hooks/usePricingDialog";
import { useTauri } from "@/app/hooks/useTauri";
import {
  captureAuthenticatedEvent,
  captureComputerActivationImpression,
  captureUpgradeCtaImpression,
} from "@/lib/analytics/client";
import { useI18n } from "@/app/contexts/I18nContext";

const ANALYTICS_SURFACE = "chat_input_computer_activation";
const ANALYTICS_SOURCE = "free_ask_computer_activation";

export function FreeAskComputerActivation() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const capturedImpressionRef = useRef(false);
  const capturedUpgradeImpressionRef = useRef(false);
  const detectedPlatform = useDetectedPlatform();
  const { isTauri } = useTauri();

  useEffect(() => {
    if (isTauri || capturedImpressionRef.current) return;

    let attempts = 0;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const capture = () => {
      attempts += 1;
      capturedImpressionRef.current = captureComputerActivationImpression({
        surface: ANALYTICS_SURFACE,
        source: ANALYTICS_SOURCE,
        subscription_tier: "free",
        chat_mode: "ask",
      });
      // The import can resolve before PostHog initializes. Retry the capture
      // itself (which checks __loaded), with bounded work and unmount cleanup.
      if (!capturedImpressionRef.current && attempts < 60) {
        retry = setTimeout(capture, 1000);
      }
    };
    capture();
    return () => clearTimeout(retry);
  }, [isTauri]);

  useEffect(() => {
    if (!open || capturedUpgradeImpressionRef.current) return;

    capturedUpgradeImpressionRef.current = true;
    captureUpgradeCtaImpression({
      surface: ANALYTICS_SURFACE,
      source: ANALYTICS_SOURCE,
      from_tier: "free",
      cta_text: "Upgrade for Cloud Agent",
    });
  }, [open]);

  if (isTauri) return null;

  const isMobilePlatform =
    detectedPlatform?.platform === "ios" ||
    detectedPlatform?.platform === "android";
  const downloadHref = detectedPlatform?.downloadUrl || "/download";

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) return;

    captureAuthenticatedEvent("computer_activation_cta_clicked", {
      surface: ANALYTICS_SURFACE,
      source: ANALYTICS_SOURCE,
      subscription_tier: "free",
      chat_mode: "ask",
    });
  };

  const handleDesktopDownload = () => {
    captureAuthenticatedEvent("computer_activation_download_clicked", {
      surface: ANALYTICS_SURFACE,
      source: ANALYTICS_SOURCE,
      subscription_tier: "free",
      chat_mode: "ask",
      platform: detectedPlatform?.platform ?? "unknown",
    });
    setOpen(false);
  };

  const handleCloudUpgrade = () => {
    setOpen(false);
    redirectToPricing({
      surface: ANALYTICS_SURFACE,
      source: ANALYTICS_SOURCE,
      from_tier: "free",
      cta_text: "Upgrade for Cloud Agent",
    });
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 w-7 rounded-md bg-muted p-0 text-foreground shadow-none hover:bg-muted/50 md:w-auto md:px-2"
          aria-label={t("desktopActivation.triggerAria")}
          title={t("desktopActivation.triggerTitle")}
          data-testid="free-ask-computer-activation-trigger"
        >
          <Monitor className="size-4" aria-hidden="true" />
          <span className="hidden md:inline" translate="no">
            Solider Desktop
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        className="w-[300px] max-w-[calc(100vw-24px)] overflow-hidden p-0"
        data-testid="free-ask-computer-activation-popover"
      >
        <div className="space-y-3 p-3">
          <div className="flex items-start gap-2">
            <Monitor
              className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium">
                {t("desktopActivation.useYourComputer")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("desktopActivation.useYourComputerDesc")}
              </p>
            </div>
          </div>

          {isMobilePlatform ? (
            <p className="text-xs text-muted-foreground">
              {t("desktopActivation.mobileDownloadHintPrefix")}{" "}
              <span translate="no">Solider Desktop</span>{" "}
              {t("desktopActivation.mobileDownloadHintSuffix")}
            </p>
          ) : (
            <Button asChild size="sm" className="w-full">
              <a
                href={downloadHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleDesktopDownload}
                data-testid="free-ask-computer-download"
              >
                {t("desktopActivation.downloadPrefix")}{" "}
                <span translate="no">Solider Desktop</span>
              </a>
            </Button>
          )}
        </div>

        <div className="border-t p-3">
          <div className="mb-3 flex items-start gap-2">
            <Cloud
              className="mt-0.5 size-5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium">
                {t("desktopActivation.cloudComputer")}
              </p>
              <p className="text-xs text-muted-foreground">
                {t("desktopActivation.cloudComputerDesc")}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleCloudUpgrade}
            data-testid="free-ask-cloud-upgrade"
          >
            {t("desktopActivation.upgradeCloudAgent")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
