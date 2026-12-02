import {
  hasPaidEntitlement,
  resolveSubscriptionTier,
} from "@/lib/auth/entitlements";

describe("resolveSubscriptionTier", () => {
  it.each([[[]], [["pro-plan"]], [["ultra-plan", "team-plan"]]])(
    "always resolves to free for %j (Solider is non-profit)",
    (entitlements) => {
      expect(resolveSubscriptionTier(entitlements)).toBe("free");
      expect(hasPaidEntitlement(entitlements)).toBe(false);
    },
  );
});
