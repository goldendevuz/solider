"use client";

import React from "react";
import { useConvexAuth } from "convex/react";
import { ChatInput } from "../components/ChatInput";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Chat } from "../components/chat";
import { SampleReport } from "../components/SampleReport";
import MigratePentestgptDialog from "../components/MigratePentestgptDialog";
import { useGlobalState } from "../contexts/GlobalState";
import { useComposerInput } from "../contexts/ComposerState";
import { usePentestgptMigration } from "../hooks/usePentestgptMigration";
import { navigateToAuth } from "../hooks/useTauri";
import { useTypingAnimation } from "../hooks/useTypingAnimation";
import { upsertDraft } from "@/lib/utils/client-storage";
import Loading from "@/components/ui/loading";
import { ShieldAlert } from "lucide-react";
import { PublicSiteFooter } from "@/components/public/PublicSiteFooter";
import { useI18n } from "../contexts/I18nContext";
import { useHasAuthenticatedBefore } from "../hooks/useHasAuthenticatedBefore";

const TAIL_KEYS = [
  "landing.tail1",
  "landing.tail2",
  "landing.tail3",
  "landing.tail4",
  "landing.tail5",
  "landing.tail6",
] as const;

const FEATURES = [
  { title: "landing.f1Title", body: "landing.f1Body" },
  { title: "landing.f2Title", body: "landing.f2Body" },
  { title: "landing.f3Title", body: "landing.f3Body" },
] as const;

// Mehmon uchun bosh sahifa: xabar yuborilsa, ro'yxatdan o'tishga yo'naltiradi.
const UnauthenticatedContent = () => {
  const input = useComposerInput();
  const { t } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      upsertDraft("new", input);
    }
    navigateToAuth("/signup", { preferSignInForReturningUser: true });
  };

  const animatedTail = useTypingAnimation({
    phrases: TAIL_KEYS.map((key) => t(key)),
    enabled: true,
  });
  const animatedPlaceholder = `${t("landing.typingPrefix")}${animatedTail}`;

  const handleStop = () => {
    // No-op for unauthenticated users
  };

  return (
    <div className="h-full bg-background flex flex-col overflow-x-hidden overflow-y-auto">
      <div className="flex-shrink-0">
        <Header />
      </div>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-start gap-4 px-3 py-4 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-7">
            <h1 className="text-balance break-words text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
              {t("landing.title")}
            </h1>
            <p className="mt-3 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg">
              {t("landing.subtitle")}
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-brand">
              {(
                [
                  "landing.badgeFree",
                  "landing.badgeNonProfit",
                  "landing.badgeLanguages",
                ] as const
              ).map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
            <div className="mt-5 [&>div:first-child]:px-0">
              <ChatInput
                onSubmit={handleSubmit}
                onStop={handleStop}
                onSendNow={() => {}}
                status="ready"
                isCentered={true}
                isNewChat={true}
                clearDraftOnSubmit={false}
                placeholder={animatedPlaceholder}
                autoFocus={false}
                restoreDraftAttachments={false}
                offlineProtection={false}
              />
              <p
                role="note"
                className="mt-3 flex items-start gap-2 rounded-lg bg-brand-soft px-3 py-2.5 text-sm text-foreground"
              >
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>{t("landing.authorizedOnly")}</span>
              </p>
            </div>
          </div>
          <SampleReport />
        </section>

        <section className="mx-auto w-full max-w-6xl px-3 pb-8 sm:px-6">
          <div className="divide-y divide-border rounded-xl border border-border bg-card">
            {FEATURES.map(({ title, body }) => (
              <article
                key={title}
                className="grid gap-x-8 gap-y-1 px-4 py-4 sm:px-7 md:grid-cols-[16rem_minmax(0,1fr)]"
              >
                <h2 className="text-base font-extrabold text-foreground">
                  {t(title)}
                </h2>
                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                  {t(body)}
                </p>
              </article>
            ))}
          </div>
        </section>

        <Footer />
      </main>

      <PublicSiteFooter />
    </div>
  );
};

// Authenticated content that shows chat (UUID generated internally)
const AuthenticatedContent = () => {
  return <Chat autoResume={false} />;
};

// Main page component with Convex authentication
export default function HomePageClient() {
  const {
    subscription,
    migrateFromPentestgptDialogOpen,
    setMigrateFromPentestgptDialogOpen,
  } = useGlobalState();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const hasAuthHint = useHasAuthenticatedBefore();

  const { isMigrating, migrate } = usePentestgptMigration();
  if (isAuthenticated || (isLoading && hasAuthHint)) {
    return (
      <>
        <AuthenticatedContent />
        <MigratePentestgptDialog
          open={migrateFromPentestgptDialogOpen}
          onOpenChange={setMigrateFromPentestgptDialogOpen}
          isMigrating={isMigrating}
          onConfirm={migrate}
        />
      </>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full bg-background flex flex-col overflow-hidden">
        <div className="flex-1 flex items-center justify-center">
          <Loading />
        </div>
      </div>
    );
  }

  return <UnauthenticatedContent />;
}
