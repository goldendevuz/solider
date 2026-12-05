import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { cookies, headers } from "next/headers";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  LOCALE_COOKIE,
  isLocale,
  pickLocaleFromAcceptLanguage,
} from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { AutoRetryButton } from "./auto-retry-button";

type ErrorCode = "429" | "401" | "403" | "500" | "502" | "503" | "504";

const KNOWN_CODES: ReadonlySet<string> = new Set<ErrorCode>([
  "429",
  "401",
  "403",
  "500",
  "502",
  "503",
  "504",
]);

type SearchParams = Promise<{ code?: string }>;

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [{ code }, cookieStore, requestHeaders] = await Promise.all([
    searchParams,
    cookies(),
    headers(),
  ]);
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale)
    ? cookieLocale
    : pickLocaleFromAcceptLanguage(requestHeaders.get("accept-language"));

  const codeKey =
    code && KNOWN_CODES.has(code) ? (code as ErrorCode) : ("default" as const);
  const title = translate(locale, `authError.codes.${codeKey}.title`);
  const description = translate(
    locale,
    `authError.codes.${codeKey}.description`,
  );
  const autoRetry = codeKey === "500";

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-xl break-words">{title}</CardTitle>
          <CardDescription className="mt-2 break-words">
            {description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {code && (
            <p className="text-center text-xs text-muted-foreground">
              {translate(locale, "authError.errorCode", { code })}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3 sm:flex-row w-full">
          {autoRetry ? (
            <AutoRetryButton loginUrl="/login" />
          ) : (
            <Button asChild className="w-full sm:flex-1 min-w-0">
              <a href="/login">
                <RefreshCw className="h-4 w-4 shrink-0" />
                {translate(locale, "authError.tryAgain")}
              </a>
            </Button>
          )}
          <Button
            asChild
            variant="outline"
            className="w-full sm:flex-1 min-w-0"
          >
            <Link href="/">
              <Home className="h-4 w-4 shrink-0" />
              {translate(locale, "authError.goHome")}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
