import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { MemoizedMarkdown } from "./MemoizedMarkdown";
import {
  ChatSDKError,
  deserializeChatSDKErrorFromStream,
  isNetworkStreamError,
} from "@/lib/errors";
import { useGlobalState } from "@/app/contexts/GlobalState";
import { useI18n } from "@/app/contexts/I18nContext";
import type { Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import type { ChatMode } from "@/types";
import type { RetryOptions } from "../hooks/useChatHandlers";
import { formatTaskUiCopy } from "@/app/utils/task-ui-copy";
import { resolveChatErrorKey } from "@/lib/chat/stream-error-copy";

interface MessageErrorStateProps {
  error: Error;
  onRetry: (options?: RetryOptions) => void;
  onReconnect?: () => void;
  mode?: ChatMode;
}

const formatCountdown = (ms: number, locale: Locale): string => {
  if (ms <= 0) return "";
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return translate(locale, "duration.daysHours", { days, hours });
  if (hours > 0)
    return translate(locale, "duration.hoursMinutes", { hours, minutes });
  if (minutes > 0) return translate(locale, "duration.minutes", { minutes });
  return translate(locale, "duration.seconds", { seconds });
};

/**
 * Xato holati. Solider notijorat: limit xatosida faqat qachon tiklanishi va
 * qayta urinish ko'rsatiladi, to'lov yoki tarif tugmalari yo'q.
 */
export const MessageErrorState = ({
  error,
  onRetry,
  onReconnect,
}: MessageErrorStateProps) => {
  const { initializeNewChat } = useGlobalState();
  const { locale, t } = useI18n();
  const displayError = useMemo(
    () => deserializeChatSDKErrorFromStream(error) ?? error,
    [error],
  );
  const isRateLimitError =
    displayError instanceof ChatSDKError && displayError.type === "rate_limit";
  const metadata =
    displayError instanceof ChatSDKError ? displayError.metadata : undefined;
  const resetTimestamp = metadata?.resetTimestamp as number | undefined;

  const [timeRemaining, setTimeRemaining] = useState<number>(0);

  useEffect(() => {
    if (!resetTimestamp) return;
    const update = () =>
      setTimeRemaining(Math.max(0, resetTimestamp - Date.now()));
    update();
    const interval = setInterval(update, 1_000);
    return () => {
      clearInterval(interval);
      setTimeRemaining(0);
    };
  }, [resetTimestamp]);

  const rawMessage =
    displayError instanceof ChatSDKError
      ? typeof displayError.cause === "string"
        ? displayError.cause
        : displayError.message
      : displayError.message || t("errors.generic");
  const errorKey = resolveChatErrorKey(
    rawMessage,
    displayError instanceof ChatSDKError &&
      typeof displayError.cause !== "string"
      ? `${displayError.type}:${displayError.surface}`
      : undefined,
  );
  const errorMessage = errorKey ? t(errorKey) : formatTaskUiCopy(rawMessage);
  const isProviderContentBlocked =
    metadata?.providerErrorCategory === "content_blocked" ||
    /provider blocked this request|flagged by its safety system|PROHIBITED_CONTENT|content[_ -]?filter|content[_ -]?policy/i.test(
      errorMessage,
    );
  const canReconnect =
    !isProviderContentBlocked &&
    !!onReconnect &&
    isNetworkStreamError(displayError);
  const isSuspensionError = metadata?.suspensionCategory !== undefined;
  const waiting = timeRemaining > 0;

  return (
    <div
      className={
        isProviderContentBlocked
          ? "bg-amber-500/10 border border-amber-500/25 rounded-lg p-3"
          : "bg-destructive/10 border border-destructive/20 rounded-lg p-3"
      }
    >
      <div
        className={
          isProviderContentBlocked
            ? "text-foreground text-sm mb-2 break-words [overflow-wrap:anywhere]"
            : "text-destructive text-sm mb-2 break-words [overflow-wrap:anywhere]"
        }
      >
        {isRateLimitError ? (
          <MemoizedMarkdown content={errorMessage} />
        ) : isProviderContentBlocked ? (
          <>
            <p>{errorMessage}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {t("errors.sameFailsAgain")}
            </p>
          </>
        ) : (
          <p>{errorMessage}</p>
        )}
        {isRateLimitError && waiting && (
          <p className="text-xs text-muted-foreground mt-1">
            {t("errors.resetsIn", {
              time: formatCountdown(timeRemaining, locale),
            })}
          </p>
        )}
        {isRateLimitError && (
          <p className="text-xs text-muted-foreground mt-1">
            {t("limits.freeForever")}
          </p>
        )}
      </div>
      <div className="flex gap-2 flex-wrap">
        {isRateLimitError ? (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onRetry()}
            disabled={waiting}
          >
            {waiting
              ? t("errors.tryAgainIn", {
                  time: formatCountdown(timeRemaining, locale),
                })
              : t("errors.tryAgain")}
          </Button>
        ) : isProviderContentBlocked ? (
          <Button variant="outline" size="sm" onClick={initializeNewChat}>
            {t("errors.newTask")}
          </Button>
        ) : isSuspensionError ? null : (
          <>
            {canReconnect && (
              <Button variant="default" size="sm" onClick={onReconnect}>
                {t("errors.reconnect")}
              </Button>
            )}
            <Button variant="destructive" size="sm" onClick={() => onRetry()}>
              {t("errors.tryAgain")}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
