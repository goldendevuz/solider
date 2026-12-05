"use client";

import React from "react";
import { useAuth } from "@workos-inc/authkit-nextjs/components";
import {
  AnalyticsConsentPreferences,
  useAnalyticsConsentPreferencesAvailable,
} from "@/app/components/AnalyticsConsentManager";
import { useI18n } from "@/app/contexts/I18nContext";

const linkClass = "text-foreground underline decoration-foreground";

const Footer: React.FC = () => {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const analyticsPreferencesAvailable =
    useAnalyticsConsentPreferencesAvailable();

  if (loading || user) {
    return null;
  }

  return (
    <div className="text-muted-foreground relative flex min-h-8 w-full items-center justify-center p-4 text-center text-xs md:px-[60px] flex-shrink-0">
      <span className="text-sm leading-relaxed break-words">
        {t("consent.prefix")}
        <a
          href="/terms-of-service"
          target="_blank"
          className={linkClass}
          rel="noreferrer"
        >
          {t("consent.terms")}
        </a>
        {t("consent.middle")}
        <a
          href="/privacy-policy"
          target="_blank"
          className={linkClass}
          rel="noreferrer"
        >
          {t("consent.privacy")}
        </a>
        {t("consent.suffix")}
        {analyticsPreferencesAvailable ? (
          <>
            {" "}
            <span className="text-muted-foreground">&middot;</span>{" "}
            <AnalyticsConsentPreferences>
              <button
                type="button"
                className="text-foreground decoration-foreground focus-visible:ring-ring rounded-sm underline focus-visible:ring-2 focus-visible:outline-none"
              >
                {t("consent.cookies")}
              </button>
            </AnalyticsConsentPreferences>
          </>
        ) : null}
      </span>
    </div>
  );
};

export default Footer;
