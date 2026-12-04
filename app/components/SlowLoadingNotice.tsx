"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/app/contexts/I18nContext";

/** Keep brief auth refreshes quiet, but never leave a failed load unexplained. */
export function SlowLoadingNotice({
  label,
}: {
  label?: string;
}) {
  const { t } = useI18n();
  const resolvedLabel = label ?? t("messages.loadingTask");
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 15_000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="space-y-2 p-3 text-center text-sm text-muted-foreground"
      role="status"
    >
      <p>{isSlow ? t("messages.slowLoading") : resolvedLabel}</p>
      {isSlow && (
        <>
          <p>{t("messages.slowLoadingHint")}</p>
          <button
            type="button"
            className="rounded-md border px-3 py-2 text-foreground hover:bg-accent"
            onClick={() => window.location.reload()}
          >
            {t("messages.reload")}
          </button>
        </>
      )}
    </div>
  );
}
