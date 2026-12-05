import { WritableStream as NodeWritableStream } from "node:stream/web";
import {
  APICallError,
  InvalidToolInputError,
  NoSuchToolError,
  RetryError,
  streamText,
  tool,
} from "ai";
import { MockLanguageModelV3 } from "ai/test";
import { z } from "zod";
import { formatToolStreamError } from "../tool-stream-error";
import {
  STREAM_ERROR_COPY,
  resolveChatErrorKey,
  streamErrorKey,
} from "../stream-error-copy";

const originalWritableStream = globalThis.WritableStream;
beforeAll(() => {
  Object.defineProperty(globalThis, "WritableStream", {
    configurable: true,
    value: NodeWritableStream,
  });
});
afterAll(() => {
  Object.defineProperty(globalThis, "WritableStream", {
    configurable: true,
    value: originalWritableStream,
  });
});

describe("formatToolStreamError", () => {
  it("streams an actionable error for the misspelled terminal tool without executing it", async () => {
    const execute = jest.fn();
    const model = new MockLanguageModelV3({
      doStream: async () => ({
        stream: new ReadableStream({
          start(controller) {
            controller.enqueue({
              type: "tool-call",
              toolCallId: "bad-call",
              toolName: "run_terminal_cord",
              input: "{}",
            });
            controller.enqueue({
              type: "finish",
              finishReason: { unified: "tool-calls", raw: "tool-calls" },
              usage: {
                inputTokens: {
                  total: 1,
                  noCache: 1,
                  cacheRead: 0,
                  cacheWrite: 0,
                },
                outputTokens: { total: 1, text: 1, reasoning: 0 },
              },
            });
            controller.close();
          },
        }),
      }),
    });
    const result = streamText({
      model,
      prompt: "Test",
      tools: {
        run_terminal_cmd: tool({
          inputSchema: z.object({ command: z.string() }),
          execute,
        }),
      },
    });
    const chunks = [];
    for await (const chunk of result.toUIMessageStream({
      onError: formatToolStreamError,
    }))
      chunks.push(chunk);
    expect(chunks).toContainEqual(
      expect.objectContaining({
        type: "tool-input-error",
        toolName: "run_terminal_cord",
        errorText: expect.stringContaining("unavailable tool"),
      }),
    );
    expect(execute).not.toHaveBeenCalled();
  });
  it("explains unavailable tools without reflecting model-supplied names", () => {
    const result = formatToolStreamError(
      new NoSuchToolError({ toolName: "private-content" }),
    );
    expect(result).toContain("unavailable tool");
    expect(result).toContain("not executed");
    expect(result).not.toContain("private-content");
  });

  it("explains invalid arguments without revealing the input or cause", () => {
    const result = formatToolStreamError(
      new InvalidToolInputError({
        toolName: "run_terminal_cmd",
        toolInput: "private-content",
        cause: new Error("private-content"),
      }),
    );
    expect(result).toContain("invalid tool arguments");
    expect(result).not.toContain("private-content");
  });

  it.each([new Error("private-content"), "private-content", null])(
    "keeps unrecognized errors private",
    (error) => expect(formatToolStreamError(error)).toBe("An error occurred."),
  );

  const apiError = (statusCode: number, message = "boom") =>
    new APICallError({
      message,
      url: "https://example.test",
      requestBodyValues: {},
      statusCode,
      responseBody: "private-content",
    });

  it.each([
    [apiError(403, "Key limit exceeded (total limit)"), "quota"],
    [apiError(402), "quota"],
    [apiError(403), "denied"],
    [apiError(401), "denied"],
    [apiError(429), "rateLimited"],
    [apiError(504), "timeout"],
    [apiError(503), "server"],
  ] as const)("maps provider failures to a clear message", (error, kind) => {
    const result = formatToolStreamError(error);
    expect(result).toBe(STREAM_ERROR_COPY[kind]);
    expect(result).not.toContain("private-content");
    expect(streamErrorKey(result)).toBe(`errors.stream.${kind}`);
  });

  it("unwraps the last attempt of a retry error", () => {
    const retry = new RetryError({
      message: "failed",
      reason: "maxRetriesExceeded",
      errors: [apiError(500), apiError(429)],
    });
    expect(formatToolStreamError(retry)).toBe(STREAM_ERROR_COPY.rateLimited);
  });

  it("leaves unknown API errors generic", () => {
    expect(formatToolStreamError(apiError(418))).toBe("An error occurred.");
    expect(streamErrorKey("An error occurred.")).toBeUndefined();
    expect(resolveChatErrorKey("An error occurred.")).toBe("errors.generic");
  });

  it("maps rate-limit, suspension, and error-code causes to i18n keys", () => {
    expect(
      resolveChatErrorKey(
        "Your account has been suspended due to security misuse that violates our acceptable use policy. Please contact support via https://github.com/goldendevuz/solider/issues if you believe this is a mistake.",
      ),
    ).toBe("errors.suspension.policyViolations");
    expect(
      resolveChatErrorKey(
        "Your account has been suspended due to suspicious activity. Please contact support via https://github.com/goldendevuz/solider/issues if you believe this is a mistake.",
      ),
    ).toBe("errors.suspension.suspiciousActivity");
    expect(
      resolveChatErrorKey(
        "Your account has been suspended due to security misuse.",
      ),
    ).toBeUndefined();
    expect(resolveChatErrorKey("Custom message", "bad_request:database")).toBe(
      "errors.code.database",
    );
    expect(
      resolveChatErrorKey("Custom message", "unknown:surface"),
    ).toBeUndefined();
  });
});
