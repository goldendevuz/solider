import { ConvexError } from "convex/values";
import type { Locale } from "@/lib/i18n/locales";
import { translate } from "@/lib/i18n/translate";

/** Keep branch guidance fixed instead of displaying arbitrary server errors. */
export function getBranchErrorMessage(
  error: unknown,
  locale: Locale = "en",
): string {
  if (
    error instanceof ConvexError &&
    error.data !== null &&
    typeof error.data === "object" &&
    !Array.isArray(error.data) &&
    "code" in error.data &&
    error.data.code === "BRANCH_HISTORY_TOO_LARGE"
  ) {
    return translate(locale, "chatToasts.branchTooLarge");
  }

  return translate(locale, "chatToasts.branchFailed");
}
