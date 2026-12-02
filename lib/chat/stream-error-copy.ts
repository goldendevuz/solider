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

/** Server matni ma'lum bo'lsa, uning til kalitini qaytaradi. */
export function streamErrorKey(
  message: string,
): `errors.stream.${StreamErrorKind}` | undefined {
  const kind = (Object.keys(STREAM_ERROR_COPY) as StreamErrorKind[]).find(
    (k) => STREAM_ERROR_COPY[k] === message,
  );
  return kind ? `errors.stream.${kind}` : undefined;
}
