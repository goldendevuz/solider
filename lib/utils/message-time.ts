import {
  differenceInCalendarDays,
  format,
  isSameDay,
  isSameYear,
} from "date-fns";
import { enUS, ru, uz } from "date-fns/locale";
import type { Locale } from "@/lib/i18n/locales";

const DATE_FNS_LOCALES = {
  en: enUS,
  ru,
  uz,
} as const;

export function formatMessageActionTimestamp(
  timestamp: number | undefined,
  now: Date = new Date(),
  locale: Locale = "en",
): string | null {
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp)) {
    return null;
  }

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const dateFnsLocale = DATE_FNS_LOCALES[locale];
  const use24Hour = locale !== "en";

  if (isSameDay(date, now)) {
    return format(date, use24Hour ? "HH:mm" : "h:mm a", {
      locale: dateFnsLocale,
    });
  }

  const daysAgo = differenceInCalendarDays(now, date);
  if (daysAgo >= 1 && daysAgo <= 7) {
    return format(date, use24Hour ? "EEEE HH:mm" : "EEEE h:mm a", {
      locale: dateFnsLocale,
    });
  }

  if (use24Hour) {
    return isSameYear(date, now)
      ? format(date, "d MMM HH:mm", { locale: dateFnsLocale })
      : format(date, "d MMM yyyy HH:mm", { locale: dateFnsLocale });
  }

  return isSameYear(date, now)
    ? format(date, "MMM d h:mm a", { locale: dateFnsLocale })
    : format(date, "MMM d, yyyy h:mm a", { locale: dateFnsLocale });
}
