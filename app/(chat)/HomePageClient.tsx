"use client";

import React from "react";
import { useConvexAuth } from "convex/react";
import { ChatInput } from "../components/ChatInput";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Chat } from "../components/chat";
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

      <main className="relative flex-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-muted/50 to-transparent"
        />

        <section className="relative flex flex-col items-center px-4 sm:px-6 pt-[10vh] pb-12">
          <ul className="mb-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium">
            {(
              [
                "landing.badgeFree",
                "landing.badgeNonProfit",
                "landing.badgeLanguages",
              ] as const
            ).map((key) => (
              <li
                key={key}
                className="rounded-full border border-border bg-background px-3 py-1 text-muted-foreground"
              >
                {t(key)}
              </li>
            ))}
          </ul>

          <div className="mb-6 flex flex-col items-center px-2 sm:px-4 text-center">
            <h1 className="text-balance break-words text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-6xl md:leading-[1.1]">
              {t("landing.title")}
            </h1>
            <p className="mt-4 max-w-2xl text-balance text-lg text-muted-foreground md:text-xl">
              {t("landing.subtitle")}
            </p>
          </div>

          <div className="w-full max-w-3xl">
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
              className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-foreground"
            >
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>{t("landing.authorizedOnly")}</span>
            </p>
            <div className="mt-4 rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
              <p className="font-medium text-foreground">
                {t("landing.exampleTitle")}
              </p>
              <p className="mt-2 break-words font-mono text-[13px] leading-relaxed text-muted-foreground">
                {t("landing.exampleQuery")}
                <br />
                {t("landing.exampleResult")}
              </p>
            </div>
          </div>
        </section>

        <section className="relative mx-auto grid max-w-5xl gap-x-10 gap-y-8 px-4 sm:px-6 pb-16 md:grid-cols-3">
          {FEATURES.map(({ title, body }) => (
            <article key={title} className="border-t border-border pt-4">
              <h2 className="text-base font-semibold text-foreground">
                {t(title)}
              </h2>
              <p className="mt-1.5 max-w-prose text-sm leading-relaxed text-muted-foreground">
                {t(body)}
              </p>
            </article>
          ))}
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
