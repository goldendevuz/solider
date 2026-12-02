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
  limits: {
    stopped:
      "This run stopped because the free allowance ran out. Completed work was saved.",
    remaining: "{count} requests left today.",
    reached:
      "Today's limit is reached. It resets {time}. Meanwhile you can switch to another free model.",
    resetsNow: "now",
    resetsIn: "in {time}",
    percentLeft: "{percent}% of the free allowance is left. It resets {time}.",
    cutOff:
      "The free allowance ran out and this reply was cut off. It resets {time}.",
    allowanceUsed: "The free allowance is used up. It resets {time}.",
    dismiss: "Dismiss",
    freeForever:
      "Solider is free and non-profit, so limits only protect shared capacity for everyone.",
    switchModel: "Try another model",
    retry: "Try again",
  },
  errors: {
    generic: "Something went wrong.",
    tryAgain: "Try again",
    tryAgainIn: "Try again in {time}",
    resetsIn: "Resets in {time}",
    sameFailsAgain: "Retrying with the same conversation usually fails again.",
    newTask: "New task",
    reconnect: "Reconnect",
  },
  settings: {
    account: "Account",
    accountHint: "Solider is free for everyone. There is no plan to manage.",
    deleteAccount: "Delete account",
    delete: "Delete",
    language: "Language",
  },
  nav: {
    settings: "Settings",
    downloadApp: "Download App",
    installApp: "Install App",
    help: "About",
    trust: "Security & Trust",
    sourceCode: "Source code",
    logout: "Log out",
    openMenu: "Open user menu for {name}",
    guest: "User",
    freeForever: "Free · non-profit",
    language: "Language",
  },
  chat: {
    attachFiles: "Attach files",
    addFiles: "Add files",
  },
} as const;

type Widen<T> = T extends string
  ? string
  : { -readonly [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof en>;
