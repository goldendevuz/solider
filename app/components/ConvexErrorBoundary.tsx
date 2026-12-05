"use client";

import React, { Component, ReactNode } from "react";
import { ConvexError } from "convex/values";
import { toast } from "sonner";
import { isExpectedConvexErrorCode } from "@/lib/utils/expected-convex-errors";
import { useI18n } from "@/app/contexts/I18nContext";
import { getDocumentLocale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { resolveChatErrorKey } from "@/lib/chat/stream-error-copy";
import { ISSUES_URL } from "@/lib/seo/site";

function ConvexErrorFallback({
  isSuspended,
  errorMessage,
  onRetry,
  onRefresh,
  onGoHome,
}: {
  isSuspended: boolean;
  errorMessage?: string;
  onRetry: () => void;
  onRefresh: () => void;
  onGoHome: () => void;
}) {
  const { t } = useI18n();
  const translatedMessageKey = errorMessage
    ? resolveChatErrorKey(errorMessage)
    : undefined;
  const localizedErrorMessage = translatedMessageKey
    ? t(translatedMessageKey)
    : errorMessage;
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 min-h-0">
      <div className="w-full max-w-full sm:max-w-[768px] sm:min-w-[390px] flex flex-col items-center space-y-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">
            {isSuspended
              ? t("convexBoundary.accountSuspended")
              : t("convexBoundary.somethingWrong")}
          </h1>
          <p className="text-muted-foreground mb-6 break-words [overflow-wrap:anywhere]">
            {isSuspended
              ? localizedErrorMessage || t("convexBoundary.suspendedBody")
              : t("convexBoundary.unexpectedFallback")}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {isSuspended ? (
              <a
                href={ISSUES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
              >
                {t("convexBoundary.contactSupport")}
              </a>
            ) : (
              <>
                <button
                  onClick={onRetry}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  {t("convexBoundary.tryAgain")}
                </button>
                <button
                  onClick={onRefresh}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors text-sm font-medium"
                >
                  {t("convexBoundary.refreshPage")}
                </button>
                <button
                  onClick={onGoHome}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors text-sm font-medium"
                >
                  {t("convexBoundary.newTask")}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ConvexErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const locale = getDocumentLocale();
    // Handle ConvexError with toast
    if (error instanceof ConvexError) {
      const errorData = error.data as { code?: string; message?: string };
      if (!isExpectedConvexErrorCode(errorData?.code)) {
        console.error("ConvexErrorBoundary caught an error:", error, errorInfo);
      }

      // Note: CHAT_NOT_FOUND is now handled gracefully in the query itself
      // by returning empty results, so we don't need to handle it here
      if (errorData?.code === "CHAT_UNAUTHORIZED") {
        toast.error(translate(locale, "convexBoundary.accessDenied"), {
          description: translate(locale, "convexBoundary.accessDeniedDesc"),
        });
      } else {
        const translatedKey = errorData?.message
          ? resolveChatErrorKey(errorData.message)
          : undefined;
        toast.error(
          errorData?.code === "CHAT_ACCESS_SUSPENDED"
            ? translate(locale, "convexBoundary.accountSuspended")
            : translate(locale, "convexBoundary.errorTitle"),
          {
            description: translatedKey
              ? translate(locale, translatedKey)
              : errorData?.message ||
                translate(locale, "convexBoundary.unexpectedError"),
          },
        );
      }
    } else {
      console.error("ConvexErrorBoundary caught an error:", error, errorInfo);
      toast.error(translate(locale, "convexBoundary.somethingWrong"), {
        description: translate(locale, "convexBoundary.tryRefreshing"),
      });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleRefresh = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      const errorData =
        this.state.error instanceof ConvexError
          ? (this.state.error.data as { code?: string; message?: string })
          : null;
      const isSuspended = errorData?.code === "CHAT_ACCESS_SUSPENDED";
      return (
        this.props.fallback || (
          <ConvexErrorFallback
            isSuspended={isSuspended}
            errorMessage={errorData?.message}
            onRetry={this.handleRetry}
            onRefresh={this.handleRefresh}
            onGoHome={this.handleGoHome}
          />
        )
      );
    }

    return this.props.children;
  }
}
