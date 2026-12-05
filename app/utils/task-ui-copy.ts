import type { Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

const SUPPORT_CHAT_PLACEHOLDER = "__HACKERAI_SUPPORT_CHAT__";

export function formatTaskUiCopy(copy: string): string {
  return copy
    .replace(/support via chat/gi, SUPPORT_CHAT_PLACEHOLDER)
    .replace(/\bChats\b/g, "Tasks")
    .replace(/\bchats\b/g, "tasks")
    .replace(/\bChat\b/g, "Task")
    .replace(/\bchat\b/g, "task")
    .replaceAll(SUPPORT_CHAT_PLACEHOLDER, "support via chat");
}

export function formatTaskTitle(title: string, locale?: Locale): string {
  if (title === "New Chat") {
    return locale ? translate(locale, "chatHeader.newTask") : "New Task";
  }
  return title;
}
