import type { MessageKey } from "@/lib/i18n/translate";

/**
 * Model oqimi xatolarining (server tomonida) inglizcha matnlari va ularning
 * til kalitlari. Server matnni qaytaradi, brauzer esa uni foydalanuvchi tilida
 * ko'rsatish uchun shu jadvaldan foydalanadi.
 */
export const STREAM_ERROR_COPY = {
  quota:
    "The free model service has reached its usage limit. Please try again later or choose another model.",
  denied:
    "The model provider denied this request. Please try again later or choose another model.",
  rateLimited:
    "The model is temporarily rate limited. Please wait a moment and try again.",
  timeout: "The model took too long to respond. Please try again.",
  server:
    "The model provider had a server error. Please try again or choose another model.",
} as const;

export type StreamErrorKind = keyof typeof STREAM_ERROR_COPY;

const ERROR_CODE_KEYS: Record<string, MessageKey> = {
  "bad_request:api": "errors.code.badRequestApi",
  "unauthorized:auth": "errors.code.unauthorizedAuth",
  "forbidden:auth": "errors.code.forbiddenAuth",
  "rate_limit:chat": "errors.code.rateLimitChat",
  "bad_request:chat": "errors.code.badRequestChat",
  "not_found:chat": "errors.code.notFoundChat",
  "forbidden:chat": "errors.code.forbiddenChat",
  "unauthorized:chat": "errors.code.unauthorizedChat",
  "offline:chat": "errors.code.offlineChat",
  "bad_request:stream": "errors.code.badRequestStream",
  "bad_request:sandbox": "errors.code.badRequestSandbox",
  "forbidden:stream": "errors.code.forbiddenStream",
  "not_found:document": "errors.code.notFoundDocument",
  "forbidden:document": "errors.code.forbiddenDocument",
  "unauthorized:document": "errors.code.unauthorizedDocument",
  "bad_request:document": "errors.code.badRequestDocument",
};

const EXACT_ERROR_COPY_KEYS: Array<readonly [string, MessageKey]> = [
  ["An error occurred.", "errors.generic"],
  [
    "An error occurred while executing a database query.",
    "errors.code.database",
  ],
  [
    "The request couldn't be processed. Please check your input and try again.",
    "errors.code.badRequestApi",
  ],
  ["You need to sign in before continuing.", "errors.code.unauthorizedAuth"],
  [
    "Your account does not have access to this feature.",
    "errors.code.forbiddenAuth",
  ],
  [
    "You have exceeded your maximum number of messages for the day. Please try again later.",
    "errors.code.rateLimitChat",
  ],
  [
    "The chat couldn't accept that message. Please try again.",
    "errors.code.badRequestChat",
  ],
  [
    "The requested chat was not found. Please check the chat ID and try again.",
    "errors.code.notFoundChat",
  ],
  [
    "This chat belongs to another user. Please check the chat ID and try again.",
    "errors.code.forbiddenChat",
  ],
  [
    "You need to sign in to view this chat. Please sign in and try again.",
    "errors.code.unauthorizedChat",
  ],
  [
    "We're having trouble sending your message. Please check your internet connection and try again.",
    "errors.code.offlineChat",
  ],
  ["The model provider returned an error.", "errors.code.badRequestStream"],
  ["The computer attachment upload failed.", "errors.code.badRequestSandbox"],
  ["The model provider blocked this request.", "errors.code.forbiddenStream"],
  [
    "The requested document was not found. Please check the document ID and try again.",
    "errors.code.notFoundDocument",
  ],
  [
    "This document belongs to another user. Please check the document ID and try again.",
    "errors.code.forbiddenDocument",
  ],
  [
    "You need to sign in to view this document. Please sign in and try again.",
    "errors.code.unauthorizedDocument",
  ],
  [
    "The request to create or update the document was invalid. Please check your input and try again.",
    "errors.code.badRequestDocument",
  ],
];

const PREFIX_ERROR_COPY_KEYS: Array<readonly [string, MessageKey]> = [
  [
    "You've used all your daily requests.",
    "errors.rateLimit.dailyRequestsExhausted",
  ],
  [
    "You've used today's free Agent allowance.",
    "errors.rateLimit.dailyAgentExhausted",
  ],
  [
    "This Agent run's daily allowance window has ended.",
    "errors.rateLimit.dailyAgentWindowEnded",
  ],
  [
    "You've used today's free cost allowance.",
    "errors.rateLimit.dailyCostExhausted",
  ],
  [
    "You've used your free monthly usage.",
    "errors.rateLimit.monthlyCostExhausted",
  ],
  [
    "You already have a free request running.",
    "errors.rateLimit.concurrentRequest",
  ],
  [
    "Rate limiting service is not configured",
    "errors.rateLimit.serviceUnavailable",
  ],
  ["Rate limiting service unavailable", "errors.rateLimit.serviceUnavailable"],
  [
    "Rate limiting service returned invalid usage",
    "errors.rateLimit.serviceUnavailable",
  ],
  [
    "Another Agent run started in this chat.",
    "errors.chat.anotherAgentRunStarted",
  ],
  [
    "The chat was deleted while the Agent run was starting.",
    "errors.chat.chatDeletedWhileStarting",
  ],
  ["No message content was found for this request.", "errors.chat.emptyPrompt"],
  [
    "Desktop-local attachments can only be used with the desktop sandbox.",
    "errors.chat.desktopAttachmentsOnly",
  ],
  [
    "Agent approval is temporarily unavailable while its worker version is being deployed.",
    "errors.chat.approvalDeploying",
  ],
];

/** Server matni ma'lum bo'lsa, uning til kalitini qaytaradi. */
export function streamErrorKey(
  message: string,
): `errors.stream.${StreamErrorKind}` | undefined {
  const kind = (Object.keys(STREAM_ERROR_COPY) as StreamErrorKind[]).find(
    (k) => STREAM_ERROR_COPY[k] === message,
  );
  return kind ? `errors.stream.${kind}` : undefined;
}

/** Ma'lum server/chat xato matni yoki xato kodi uchun i18n kalitini qaytaradi. */
export function resolveChatErrorKey(
  message: string,
  errorCode?: string,
): MessageKey | undefined {
  const streamKey = streamErrorKey(message);
  if (streamKey) return streamKey;

  const exactMatch = EXACT_ERROR_COPY_KEYS.find(([copy]) => copy === message);
  if (exactMatch) return exactMatch[1];

  if (
    message.startsWith("Your account has been suspended due to ") &&
    message.includes("Please contact support via ")
  ) {
    return message.includes("violates")
      ? "errors.suspension.policyViolations"
      : "errors.suspension.suspiciousActivity";
  }

  const prefixMatch = PREFIX_ERROR_COPY_KEYS.find(([prefix]) =>
    message.startsWith(prefix),
  );
  if (prefixMatch) return prefixMatch[1];

  if (errorCode) {
    if (errorCode.includes("database")) return "errors.code.database";
    if (errorCode in ERROR_CODE_KEYS) return ERROR_CODE_KEYS[errorCode];
  }

  return undefined;
}
