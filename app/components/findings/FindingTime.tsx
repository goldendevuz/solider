"use client";

import { format, formatDistanceToNow } from "date-fns";
import { enUS, ru, uz } from "date-fns/locale";
import { useSyncExternalStore } from "react";
import { useI18n } from "@/app/contexts/I18nContext";
import type { Locale } from "@/lib/i18n/locales";

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

const INTL_LOCALES: Record<Locale, string> = {
  uz: "uz-UZ",
  ru: "ru-RU",
  en: "en-US",
};

const DATE_FNS_LOCALES = {
  uz,
  ru,
  en: enUS,
} as const;

const useClientLocale = () =>
  useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot,
  );

const formatAbsoluteTime = (
  date: Date,
  clientLocale: boolean,
  locale: Locale,
) => {
  if (clientLocale && locale === "uz") {
    return format(date, "d MMM yyyy, HH:mm", { locale: uz });
  }
  return new Intl.DateTimeFormat(
    clientLocale ? INTL_LOCALES[locale] : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
      ...(clientLocale ? {} : { timeZone: "UTC" }),
    },
  ).format(date);
};

export function FindingDiscoveredAt({ timestamp }: { timestamp: number }) {
  const { locale } = useI18n();
  const clientLocale = useClientLocale();
  const date = new Date(timestamp);

  return (
    <time dateTime={date.toISOString()}>
      {formatAbsoluteTime(date, clientLocale, locale)}
    </time>
  );
}

export function FindingRelativeTime({ timestamp }: { timestamp: number }) {
  const { locale } = useI18n();
  const clientLocale = useClientLocale();
  const date = new Date(timestamp);
  const absoluteTime = formatAbsoluteTime(date, clientLocale, locale);

  return (
    <time dateTime={date.toISOString()} title={absoluteTime}>
      {clientLocale
        ? formatDistanceToNow(date, {
            addSuffix: true,
            locale: DATE_FNS_LOCALES[locale],
          })
        : absoluteTime}
    </time>
  );
}
