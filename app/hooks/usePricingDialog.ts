import type { SubscriptionTier } from "@/types";
import { captureUpgradeCtaClick } from "@/lib/analytics/client";

type PricingRedirectAnalytics = {
  surface?: string;
  source?: string;
  from_tier?: SubscriptionTier;
  reason?: string;
  limit_type?: string;
  cta_text?: string;
};

const PRICING_CONTEXT_PARAMS = {
  surface: "pricing_surface",
  source: "pricing_source",
  fromTier: "pricing_from_tier",
  reason: "pricing_reason",
  limitType: "pricing_limit_type",
} as const;

const clearPricingContextParams = (url: URL) => {
  for (const key of Object.values(PRICING_CONTEXT_PARAMS)) {
    url.searchParams.delete(key);
  }
};

export const redirectToPricing = (analytics: PricingRedirectAnalytics = {}) => {
  captureUpgradeCtaClick({
    surface: analytics.surface ?? "unknown",
    source: analytics.source ?? "redirect_to_pricing",
    ...(analytics.from_tier && { from_tier: analytics.from_tier }),
    ...(analytics.reason && { reason: analytics.reason }),
    ...(analytics.limit_type && { limit_type: analytics.limit_type }),
    ...(analytics.cta_text && { cta_text: analytics.cta_text }),
  });

  const url = new URL(window.location.href);
  clearPricingContextParams(url);
  if (analytics.surface) {
    url.searchParams.set(PRICING_CONTEXT_PARAMS.surface, analytics.surface);
  }
  if (analytics.source) {
    url.searchParams.set(PRICING_CONTEXT_PARAMS.source, analytics.source);
  }
  if (analytics.from_tier) {
    url.searchParams.set(PRICING_CONTEXT_PARAMS.fromTier, analytics.from_tier);
  }
  if (analytics.reason) {
    url.searchParams.set(PRICING_CONTEXT_PARAMS.reason, analytics.reason);
  }
  if (analytics.limit_type) {
    url.searchParams.set(
      PRICING_CONTEXT_PARAMS.limitType,
      analytics.limit_type,
    );
  }
  url.hash = "pricing";

  window.history.pushState(null, document.title || "", url.toString());
  window.dispatchEvent(new Event("hashchange"));
};
