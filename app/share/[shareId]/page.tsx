import { Metadata } from "next";
import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE,
  isLocale,
  pickLocaleFromAcceptLanguage,
} from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { SharedChatView } from "./SharedChatView";

type Props = {
  params: Promise<{ shareId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await params;
  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ]);
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale)
    ? cookieLocale
    : pickLocaleFromAcceptLanguage(requestHeaders.get("accept-language"));

  return {
    title: translate(locale, "tools.sharedPageTitle"),
    description: translate(locale, "tools.sharedPageDesc"),
    robots: "noindex, nofollow", // Don't index shared chats
  };
}

export default async function SharedChatPage({ params }: Props) {
  const { shareId } = await params;

  return <SharedChatView shareId={shareId} />;
}
