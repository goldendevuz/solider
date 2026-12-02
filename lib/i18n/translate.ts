import { en, type Messages } from "./messages/en";
import { ru } from "./messages/ru";
import { uz } from "./messages/uz";
import { DEFAULT_LOCALE, type Locale } from "./locales";

export const MESSAGES: Record<Locale, Messages> = { en, ru, uz };

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<typeof en>;

const lookup = (messages: Messages, key: string): string | undefined => {
  let node: unknown = messages;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
};

/** Kalit bo'yicha matn; yo'q bo'lsa ingliz tiliga, so'ng kalitning o'ziga tushadi. */
export function translate(
  locale: Locale,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  const template =
    lookup(MESSAGES[locale], key) ??
    lookup(MESSAGES[DEFAULT_LOCALE], key) ??
    lookup(en, key) ??
    key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
