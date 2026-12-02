import type { SubscriptionTier } from "@/types";

/**
 * Safely coerce a raw entitlements value (from a JWT or session) into a
 * typed string array.
 */
export function parseEntitlements(raw: unknown): string[] {
  return Array.isArray(raw)
    ? raw.filter((e: unknown): e is string => typeof e === "string")
    : [];
}

/**
 * Solider is free and non-profit: every account is on the free tier, whatever
 * entitlements a legacy WorkOS session still carries. This keeps all paid and
 * extra-usage branches unreachable.
 */
export function resolveSubscriptionTier(
  _entitlements: readonly string[],
): SubscriptionTier {
  return "free";
}

export function hasPaidEntitlement(entitlements: readonly string[]): boolean {
  return resolveSubscriptionTier(entitlements) !== "free";
}
