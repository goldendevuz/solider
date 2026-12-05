import { X } from "lucide-react";
import { useI18n } from "@/app/contexts/I18nContext";
import type { Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import type { ChatMode, SubscriptionTier } from "@/types";
import type { LimitCapReason } from "@/lib/limit-pressure";
import type { AgentRunSpendCapBasis } from "@/lib/chat/agent-run-spend-cap";

// Discriminated union for warning data (server shape; kept for the parser).
export type RateLimitWarningData =
  | {
      warningType: "sliding-window";
      remaining: number;
      resetTime: Date;
      mode: ChatMode;
      subscription: SubscriptionTier;
    }
  | {
      warningType: "token-bucket";
      bucketType: "monthly" | "daily";
      remainingPercent: number;
      resetTime: Date;
      subscription: SubscriptionTier;
      severity?: "info" | "warning";
      usedDollars?: number;
      limitDollars?: number;
      capReason?: LimitCapReason;
      midStream?: boolean;
      cutOff?: boolean;
    }
  | {
      warningType: "extra-usage-active";
      bucketType: "monthly";
      resetTime: Date;
      subscription: SubscriptionTier;
      capReason?: LimitCapReason;
      midStream?: boolean;
    }
  | {
      warningType: "paid-daily-free-allowance";
      resetTime: Date;
      subscription: SubscriptionTier;
      mode: ChatMode;
      costLimitDollars: number;
    }
  | {
      warningType: "agent-run-spend-cap";
      resetTime: Date;
      subscription: "pro";
      mode: "agent";
      runCostDollars: number;
      runCapDollars: number;
      monthlyRemainingDollars: number;
      capBasis: AgentRunSpendCapBasis;
      premiumContinuationAllowed: boolean;
      midStream?: boolean;
    };

interface RateLimitWarningProps {
  data: RateLimitWarningData;
  onDismiss: () => void;
  compact?: boolean;
}

/** "1d 3h", "2h 5m", "7m" kabi qisqa muddat; o'tib ketgan bo'lsa null. */
export const formatDuration = (
  resetTime: Date,
  now = new Date(),
  locale: Locale = "en",
): string | null => {
  const diff = resetTime.getTime() - now.getTime();
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  if (days >= 1) {
    return hours > 0
      ? translate(locale, "duration.daysHours", { days, hours })
      : translate(locale, "duration.days", { days });
  }
  if (hours >= 1) {
    return minutes > 0
      ? translate(locale, "duration.hoursMinutes", { hours, minutes })
      : translate(locale, "duration.hours", { hours });
  }
  return translate(locale, "duration.minutes", {
    minutes: Math.max(minutes, 1),
  });
};

const WARNING_STYLES = "bg-input-chat border-black/8 dark:border-border";

/**
 * Notijorat loyihada limit faqat umumiy quvvatni himoya qiladi: to'lov,
 * tarif yoki "upgrade" tugmalari yo'q, faqat nima bo'lgani va qachon tiklanishi.
 */
export const RateLimitWarning = ({
  data,
  onDismiss,
  compact = false,
}: RateLimitWarningProps) => {
  const { locale, t } = useI18n();
  const duration = formatDuration(data.resetTime, undefined, locale);
  const time = duration
    ? t("limits.resetsIn", { time: duration })
    : t("limits.resetsNow");

  const message = (() => {
    if (data.warningType === "sliding-window") {
      return data.remaining === 0
        ? t("limits.reached", { time })
        : t("limits.remaining", { count: data.remaining });
    }
    if (data.warningType === "token-bucket") {
      if (data.remainingPercent === 0) {
        return data.cutOff
          ? t("limits.cutOff", { time })
          : t("limits.reached", { time });
      }
      return t("limits.percentLeft", {
        percent: data.remainingPercent,
        time,
      });
    }
    return t("limits.allowanceUsed", { time });
  })();

  return (
    <div
      data-testid="rate-limit-warning"
      className={`mb-2 flex items-center justify-between gap-2 rounded-[22px] border px-3 ${compact ? "mx-4 min-w-0 py-1.5" : "py-2.5"} ${WARNING_STYLES}`}
    >
      <span
        className={`flex-1 text-foreground text-sm ${compact ? "leading-5" : ""}`}
      >
        {message}
      </span>
      <button
        onClick={onDismiss}
        className={
          compact
            ? "flex h-7 w-7 flex-shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            : "flex-shrink-0 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
        }
        aria-label={t("limits.dismiss")}
      >
        <X className={compact ? "h-4 w-4" : "h-5 w-5"} />
      </button>
    </div>
  );
};
