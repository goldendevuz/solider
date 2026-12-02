import {
  APICallError,
  InvalidToolInputError,
  NoSuchToolError,
  RetryError,
} from "ai";
import { STREAM_ERROR_COPY, type StreamErrorKind } from "./stream-error-copy";

/** Provayder xatosini xavfsiz toifaga ajratadi; matn tafsilotlari chiqmaydi. */
function classifyProviderError(error: unknown): StreamErrorKind | undefined {
  const apiError = RetryError.isInstance(error) ? error.lastError : error;
  if (!APICallError.isInstance(apiError)) return undefined;
  const status = apiError.statusCode;
  const text = `${apiError.message} ${apiError.responseBody ?? ""}`;
  if (status === 402 || /limit exceeded|insufficient|quota|credits/i.test(text))
    return "quota";
  if (status === 401 || status === 403) return "denied";
  if (status === 429) return "rateLimited";
  if (status === 408 || status === 504) return "timeout";
  if (status !== undefined && status >= 500) return "server";
  return undefined;
}

/** Explain model tool-call mistakes without exposing inputs or provider errors. */
export function formatToolStreamError(error: unknown): string {
  if (NoSuchToolError.isInstance(error)) {
    return "The model requested an unavailable tool. Retry using a tool offered for this step and provide its required arguments. The tool was not executed.";
  }
  if (InvalidToolInputError.isInstance(error)) {
    return "The model provided invalid tool arguments. Correct the arguments to match the tool schema and retry. The tool was not executed.";
  }
  const kind = classifyProviderError(error);
  if (kind) return STREAM_ERROR_COPY[kind];
  return "An error occurred.";
}
