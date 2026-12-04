"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  type Locale,
} from "@/lib/i18n/locales";
import { translate, type MessageKey } from "@/lib/i18n/translate";

const localeListeners = new Set<() => void>();

function subscribeLocaleCookie(listener: () => void): () => void {
  localeListeners.add(listener);
  return () => {
    localeListeners.delete(listener);
  };
}

function readCookieLocale(): Locale | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]+)`),
    );
    const value = match?.[1] ? decodeURIComponent(match[1]) : null;
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

function getServerLocaleSnapshot(): Locale | null {
  return null;
}

type TranslateFn = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string;

interface I18nValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslateFn;
}

const I18nContext = createContext<I18nValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (key, params) => translate(DEFAULT_LOCALE, key, params),
});

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [explicitLocale, setExplicitLocale] = useState<Locale | null>(null);
  const cookieLocale = useSyncExternalStore(
    subscribeLocaleCookie,
    readCookieLocale,
    getServerLocaleSnapshot,
  );
  const locale = explicitLocale ?? cookieLocale ?? initialLocale;

  useEffect(() => {
    try {
      document.documentElement.lang = locale;
    } catch {
      // Ignore DOM access issues in restricted environments.
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setExplicitLocale(next);
    try {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
      document.documentElement.lang = next;
    } catch {
      // Cookie yozib bo'lmasa ham til shu sessiyada almashadi.
    }
    for (const listener of localeListeners) {
      listener();
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      t: (key, params) => translate(locale, key, params),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = (): I18nValue => useContext(I18nContext);
