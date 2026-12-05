"use client";

import { useAuth } from "@workos-inc/authkit-nextjs/components";
import { Code2, Globe, Network } from "lucide-react";
import { useComposerActions } from "../contexts/ComposerState";
import { useI18n } from "../contexts/I18nContext";

const POINTS = [
  { key: "point1", icon: Globe },
  { key: "point2", icon: Network },
  { key: "point3", icon: Code2 },
] as const;

/** Yangi tekshiruv varag'ining boshi: sarlavha va tekshiruv turlari. */
export const HackingSuggestions = () => {
  const { user } = useAuth();
  const { t } = useI18n();
  const { setInput } = useComposerActions();
  const name = user?.firstName || undefined;

  return (
    <div className="mb-4 flex w-full flex-col items-start text-left">
      <h1 className="text-balance text-2xl font-extrabold leading-tight tracking-tight text-foreground">
        {name ? t("home.titleNamed", { name }) : t("home.title")}
      </h1>
      <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">
        {t("home.lead")}
      </p>
      <ul className="mt-4 flex w-full flex-col gap-2">
        {POINTS.map(({ key, icon: Icon }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => setInput(t(`home.${key}Text`))}
              className="flex w-full items-center gap-3 rounded-lg border border-input bg-card px-3 py-2.5 text-left transition-colors hover:border-brand hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon aria-hidden="true" className="size-4 shrink-0 text-brand" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-foreground">
                  {t(`home.${key}Label`)}
                </span>
                <span className="block text-[13px] leading-snug text-muted-foreground">
                  {t(`home.${key}Text`)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
