import type { Metadata } from "next";
import { Golos_Text, Martian_Mono } from "next/font/google";
import { cookies, headers } from "next/headers";
import { withAuth } from "@workos-inc/authkit-nextjs";
import "./globals.css";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { GlobalStateProvider } from "./contexts/GlobalState";
import { I18nProvider } from "./contexts/I18nContext";
import {
  LOCALE_COOKIE,
  isLocale,
  pickLocaleFromAcceptLanguage,
} from "@/lib/i18n/locales";
import { AgentAutoReviewAvailabilityProvider } from "./contexts/AgentAutoReviewAvailabilityContext";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { TodoBlockProvider } from "./contexts/TodoBlockContext";
import { AgentApprovalProvider } from "./contexts/AgentApprovalContext";
import { AnalyticsConsentManager } from "./components/AnalyticsConsentManager";
import { DataStreamProvider } from "./components/DataStreamProvider";
import { ChunkLoadRecovery } from "./components/ChunkLoadRecovery";
import { resolveClientInitialAuth } from "@/lib/auth/initial-auth";
import { FIRST_TOUCH_ATTRIBUTION_COOKIE_NAME } from "@/lib/analytics/acquisition";
import { parseFirstTouchAttributionCookie } from "@/lib/analytics/acquisition-cookie";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  ORGANIZATION_JSON_LD,
  SITE_DESCRIPTION,
  SITE_LOGO_URL,
  SITE_NAME,
  SITE_URL,
  WEBSITE_JSON_LD,
} from "@/lib/seo/site";
import {
  ANALYTICS_CONSENT_COOKIE_NAME,
  countryCodeFromHeaders,
  getAnalyticsConsentDecision,
} from "@/lib/privacy/analytics-consent";
import { IntercomMessenger } from "./components/IntercomMessenger";
import { createIntercomMessengerIdentity } from "@/lib/intercom/messenger";

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const APP_NAME = SITE_NAME;
const APP_DEFAULT_TITLE =
  "Solider — bepul sun’iy intellekt xavfsizlik yordamchisi";
const APP_TITLE_TEMPLATE = "%s | Solider";
const APP_DESCRIPTION = SITE_DESCRIPTION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: APP_NAME,
  title: {
    default: APP_DEFAULT_TITLE,
    template: "%s",
  },
  description: APP_DESCRIPTION,
  manifest: "/manifest.json",
  keywords: [
    "solider",
    "solider.uz",
    "pentest",
    "xavfsizlik",
    "zaifliklarni topish",
    "AI yordamchi",
    "security testing",
    "bug bounty",
    "безопасность",
    "пентест",
  ],
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
    images: [
      {
        url: SITE_LOGO_URL,
        width: 512,
        height: 512,
        alt: "Solider",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
    images: [
      {
        url: SITE_LOGO_URL,
        width: 512,
        height: 512,
        alt: "Solider",
      },
    ],
  },
};

async function getInitialAuth() {
  const requestHeaders = await headers();

  // Static public pages are prerendered without proxy-injected AuthKit headers.
  if (!requestHeaders.has("x-workos-middleware")) {
    return { user: null } as const;
  }

  // Never serialize the server-only access token into the client provider.
  // An ended refresh session is equivalent to being signed out; hydrating that
  // state keeps the root layout available so the user can sign in again.
  return resolveClientInitialAuth(withAuth);
}

/** Renders the application shell with server-resolved auth and integrations. */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Supplying server-resolved auth prevents AuthKitProvider from invoking its
  // getAuth Server Action on every mount.
  const [initialAuth, cookieStore, requestHeaders] = await Promise.all([
    getInitialAuth(),
    cookies(),
    headers(),
  ]);
  const intercomIdentity = initialAuth.user
    ? await createIntercomMessengerIdentity(initialAuth.user)
    : null;
  const firstTouchAttribution = parseFirstTouchAttributionCookie(
    cookieStore.get(FIRST_TOUCH_ATTRIBUTION_COOKIE_NAME)?.value,
  );
  const countryCode = countryCodeFromHeaders(requestHeaders);
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale)
    ? cookieLocale
    : pickLocaleFromAcceptLanguage(requestHeaders.get("accept-language"));
  const analyticsConsent = getAnalyticsConsentDecision({
    cookieValue: cookieStore.get(ANALYTICS_CONSENT_COOKIE_NAME)?.value,
    countryCode,
    // If a production proxy ever stops providing country data, ask rather
    // than silently placing optional analytics storage on a covered visitor.
    failClosed: process.env.NODE_ENV === "production",
  });

  const content = (
    <I18nProvider initialLocale={locale}>
      <GlobalStateProvider>
        <AnalyticsConsentManager
          consentRequired={analyticsConsent.consentRequired}
          firstTouchAttribution={firstTouchAttribution}
          initialConsent={analyticsConsent.consent}
          initialDecisionResolved={countryCode !== null}
        >
          <AgentAutoReviewAvailabilityProvider>
            <ChunkLoadRecovery />
            <DataStreamProvider>
              <TodoBlockProvider>
                <AgentApprovalProvider>
                  <TooltipProvider>
                    {children}
                    <Toaster />
                  </TooltipProvider>
                </AgentApprovalProvider>
              </TodoBlockProvider>
            </DataStreamProvider>
          </AgentAutoReviewAvailabilityProvider>
        </AnalyticsConsentManager>
      </GlobalStateProvider>
    </I18nProvider>
  );

  return (
    <html
      lang={locale}
      className={`${golos.variable} ${martian.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <JsonLd data={ORGANIZATION_JSON_LD} />
        <JsonLd data={WEBSITE_JSON_LD} />
      </head>
      <body className="antialiased h-full">
        <ConvexClientProvider initialAuth={initialAuth}>
          {content}
          <IntercomMessenger identity={intercomIdentity} />
        </ConvexClientProvider>
      </body>
    </html>
  );
}
