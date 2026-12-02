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
    stream: {
      quota:
        "The free model service has reached its usage limit. Please try again later or choose another model.",
      denied:
        "The model provider denied this request. Please try again later or choose another model.",
      rateLimited:
        "The model is temporarily rate limited. Please wait a moment and try again.",
      timeout: "The model took too long to respond. Please try again.",
      server:
        "The model provider had a server error. Please try again or choose another model.",
    },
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
  footer: {
    about: "About",
    trust: "Security & Trust",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    project: "Project",
    legal: "Legal",
    source: "Source code",
    issues: "Report an issue",
    rights:
      "Solider is free and non-profit. Built on the open-source HackerAI project.",
    updated: "Last updated {date}",
    start: "Start for free",
  },
  header: {
    about: "About",
    trust: "Trust",
    signIn: "Sign in",
    getStarted: "Get started",
    explore: "Explore",
    openNav: "Open navigation",
    closeNav: "Close navigation",
    navigation: "Navigation",
    primary: "Primary",
    mobile: "Mobile",
    home: "Solider home",
  },
  landing: {
    title: "What will we secure today?",
    subtitle:
      "Find and fix vulnerabilities by working with AI. Free for everyone.",
    badgeFree: "Free",
    badgeNonProfit: "Non-profit",
    badgeLanguages: "3 languages",
    typingPrefix: "Ask Solider to ",
    tail1: "find vulnerabilities in...",
    tail2: "audit the security of...",
    tail3: "test the defenses of...",
    tail4: "review the code of...",
    tail5: "write a pentest report for...",
    tail6: "hunt for bugs in...",
    f1Title: "Free, always",
    f1Body:
      "No plans, ads or credits. When one free model hits its limit, the next one takes over.",
    f2Title: "Real tools",
    f2Body:
      "A terminal and a browser in a safe cloud environment, plus file uploads and reports.",
    f3Title: "Honest about models",
    f3Body:
      "You see which model and provider answers, and whether it is free or paid, before you send.",
    authorizedOnly: "For systems you own or are authorized to test.",
  },
  consent: {
    prefix: "By messaging Solider, you agree to the ",
    terms: "Terms",
    middle: " and have read the ",
    privacy: "Privacy Policy",
    cookies: "Cookie settings",
  },
} as const;

type Widen<T> = T extends string
  ? string
  : { -readonly [K in keyof T]: Widen<T[K]> };

export type Messages = Widen<typeof en>;
