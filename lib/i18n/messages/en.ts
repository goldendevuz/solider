/**
 * Source-of-truth dictionary. `uz` and `ru` must have exactly the same keys
 * (enforced by the type below and by lib/i18n/__tests__/messages.test.ts).
 */
export const en = {
  common: {
    free: "Free",
    paid: "Paid",
    language: "Language",
    close: "Close",
  },
  models: {
    title: "Choose a model",
    auto: "Auto",
    autoHint: "Picks a free model for you. Nothing is billed, ever.",
    thinking: "Reasoning model",
    provider: "Provider",
    via: "Reached through {route}",
    freeBadge: "Free",
    paidBadge: "Paid model",
    freeHint:
      "A free model. Providers may limit how many requests you can send; when they do, Solider tries the next free model.",
    paidHint:
      "A paid model. The platform operator pays for it, never you. If that budget runs out, Solider switches to a free model automatically.",
    fallbackTitle: "Backup providers",
    fallbackHint:
      "Used only when the main route refuses a request. All run on free plans.",
    loading: "Loading models…",
    loadError: "Could not load the model list.",
    none: "No models are configured yet.",
    nonProfit: "Solider is non-profit. You never pay for anything here.",
  },
} as const;

type Widen<T> = T extends string
  ? string
  : { -readonly [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof en>;
