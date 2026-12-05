import Link from "next/link";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getConvexClient } from "@/lib/db/convex-client";
import { ArrowRight, Gift } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { SoliderMark } from "@/components/icons/solider-mark";
import {
  getReferralRewardConfig,
  isValidReferralCode,
} from "@/lib/referrals/config";
import {
  LOCALE_COOKIE,
  isLocale,
  pickLocaleFromAcceptLanguage,
} from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";
import { workos } from "@/app/api/workos";

export const runtime = "nodejs";

type SignupPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const firstValue = (
  value: string | string[] | undefined,
): string | undefined => (Array.isArray(value) ? value[0] : value);

const buildAuthHref = (
  searchParams: Record<string, string | string[] | undefined>,
) => {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (!value) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        params.append(key, item);
      }
      continue;
    }
    params.set(key, value);
  }

  const query = params.toString();
  return query ? `/signup/auth?${query}` : "/signup/auth";
};

const getSafeDisplayName = (user: {
  firstName?: string | null;
  lastName?: string | null;
}) => {
  const parts = [user.firstName, user.lastName]
    .map((part) => part?.trim())
    .filter(Boolean);

  return parts.length > 0 ? parts.join(" ") : undefined;
};

const getReferralInviteContext = async (
  referralCode: string,
): Promise<{ active: boolean; referrerName?: string }> => {
  try {
    const invite = await getConvexClient().query(
      api.referrals.getReferralInvite,
      {
        serviceKey: process.env.CONVEX_SERVICE_ROLE_KEY!,
        referralCode,
      },
    );

    if (!invite?.active) return { active: false };

    try {
      const referrer = await workos.userManagement.getUser(
        invite.referrerUserId,
      );
      return { active: true, referrerName: getSafeDisplayName(referrer) };
    } catch (error) {
      console.warn("[signup] Failed to resolve referral referrer", {
        referralCode,
        referrerUserId: invite.referrerUserId,
        error: error instanceof Error ? error.message : String(error),
      });
      return { active: true };
    }
  } catch (error) {
    console.warn("[signup] Failed to resolve referral invite", {
      referralCode,
      error: error instanceof Error ? error.message : String(error),
    });
    return { active: false };
  }
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const referralCode =
    firstValue(params.referral_code) ?? firstValue(params.ref);

  if (!referralCode || !isValidReferralCode(referralCode)) {
    redirect(buildAuthHref(params));
  }

  const invite = await getReferralInviteContext(referralCode);
  if (!invite.active) {
    redirect(
      buildAuthHref({
        ...params,
        referral_code: undefined,
        ref: undefined,
      }),
    );
  }

  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ]);
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(cookieLocale)
    ? cookieLocale
    : pickLocaleFromAcceptLanguage(requestHeaders.get("accept-language"));

  const authHref = buildAuthHref({
    ...params,
    referral_code: referralCode,
  });
  const bonusUnits = getReferralRewardConfig().referredSignupBonusUnits;
  const bonusHeading =
    bonusUnits > 0
      ? translate(
          locale,
          bonusUnits === 1
            ? "signupPage.bonusHeadingOne"
            : "signupPage.bonusHeadingMany",
          { count: bonusUnits },
        )
      : translate(locale, "signupPage.referralHeading");
  const referralLine = invite.referrerName
    ? translate(locale, "signupPage.referralLineNamed", {
        name: invite.referrerName,
      })
    : translate(locale, "signupPage.referralLineGeneric");

  return (
    <main className="bg-background text-foreground flex min-h-dvh items-center justify-center px-3 py-6">
      <div className="border-border bg-card w-full max-w-xl rounded-xl border p-5 sm:p-8">
        <div className="border-foreground mb-8 flex justify-start border-b-2 pb-5">
          <SoliderMark theme="dark" scale={0.15} />
          <span className="ml-2.5 self-center text-xl font-extrabold">
            Solider
          </span>
        </div>

        <h1 className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">
          {translate(locale, "signupPage.title")}
        </h1>

        <div className="bg-brand-soft mt-8 rounded-lg p-4 sm:p-6">
          <div className="flex gap-3 sm:gap-4">
            <div className="bg-card text-brand border-border flex size-10 shrink-0 items-center justify-center rounded-lg border">
              <Gift className="size-5" />
            </div>
            <div className="min-w-0 space-y-2">
              <p className="break-words text-lg font-semibold sm:text-xl">
                {bonusHeading}
              </p>
              <p className="text-muted-foreground break-words text-base leading-relaxed sm:text-lg">
                {referralLine}
              </p>
            </div>
          </div>
        </div>

        <Button
          asChild
          size="lg"
          className="mt-6 h-auto min-h-12 w-full py-3 text-center text-base whitespace-normal"
        >
          <Link href={authHref}>
            {translate(locale, "signupPage.continue")}
            <ArrowRight className="size-4" />
          </Link>
        </Button>

        <p className="text-muted-foreground mt-8 text-center text-base">
          {translate(locale, "signupPage.alreadyHaveAccount")}{" "}
          <Link
            className="text-foreground underline underline-offset-4"
            href="/login"
          >
            {translate(locale, "signupPage.logIn")}
          </Link>
        </p>

        <p className="text-muted-foreground mx-auto mt-8 max-w-md text-center text-sm leading-relaxed">
          {translate(locale, "signupPage.termsPrefix")}
          <Link
            className="underline underline-offset-4"
            href="/terms-of-service"
          >
            {translate(locale, "signupPage.termsLink")}
          </Link>
          {translate(locale, "signupPage.termsAnd")}
          <Link className="underline underline-offset-4" href="/privacy-policy">
            {translate(locale, "signupPage.privacyLink")}
          </Link>
          {translate(locale, "signupPage.termsLearnPrefix")}
          <Link className="underline underline-offset-4" href="/trust">
            {translate(locale, "signupPage.trustLink")}
          </Link>
          {translate(locale, "signupPage.termsLearnSuffix")}
        </p>
      </div>
    </main>
  );
}
