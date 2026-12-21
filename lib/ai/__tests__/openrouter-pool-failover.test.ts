import { afterAll, beforeAll, describe, it, expect, jest } from "@jest/globals";
import {
  chunkPool,
  createPoolFailoverFetch,
  parsePool,
} from "../openrouter-pool-failover";

const edge = require("next/dist/compiled/@edge-runtime/primitives/fetch") as {
  Headers: typeof Headers;
  Response: typeof Response;
};
const originalHeaders = globalThis.Headers;
const originalResponse = globalThis.Response;
beforeAll(() => {
  globalThis.Headers = edge.Headers;
  globalThis.Response = edge.Response;
});
afterAll(() => {
  globalThis.Headers = originalHeaders;
  globalThis.Response = originalResponse;
});

const URL_ = "https://openrouter.ai/api/v1/chat/completions";
const pool = ["a", "b", "c", "d", "e", "f", "g"];
const req = (models: string[]) => ({
  method: "POST",
  body: JSON.stringify({ model: models[0], models, messages: [] }),
});

describe("chunkPool / parsePool", () => {
  it("splits into groups of 3", () => {
    expect(chunkPool(pool)).toEqual([["a", "b", "c"], ["d", "e", "f"], ["g"]]);
  });
  it("dedupes and trims", () => {
    expect(parsePool(" a, b ,a,,c ")).toEqual(["a", "b", "c"]);
  });
});

describe("createPoolFailoverFetch", () => {
  it.each([402, 403])(
    "switches from the paid pool to the free pool on %i",
    async (status) => {
      const base = jest.fn(async (_u: unknown, init?: RequestInit) => {
        const models = JSON.parse(init!.body as string).models as string[];
        return new Response("x", { status: models[0] === "f" ? 200 : status });
      });
      const f = createPoolFailoverFetch(base as unknown as typeof fetch, () => [
        ["p", "q"],
        ["f", "g"],
      ]);
      expect((await f(URL_, req(["p", "q"]))).status).toBe(200);
      expect(base).toHaveBeenCalledTimes(2);
    },
  );

  it("retries the next chunk after a 429 and returns the first success", async () => {
    const base = jest.fn(async (_u: unknown, init?: RequestInit) => {
      const models = JSON.parse(init!.body as string).models as string[];
      return new Response("x", { status: models[0] === "d" ? 200 : 429 });
    });
    const f = createPoolFailoverFetch(base as unknown as typeof fetch, () => [
      pool,
    ]);
    const res = await f(URL_, req(["a", "b", "c"]));
    expect(res.status).toBe(200);
    expect(base).toHaveBeenCalledTimes(2);
  });

  it("returns the original error when every chunk fails", async () => {
    const base = jest.fn(async () => new Response("no", { status: 429 }));
    const f = createPoolFailoverFetch(base as unknown as typeof fetch, () => [
      pool,
    ]);
    expect((await f(URL_, req(["a", "b", "c"]))).status).toBe(429);
    expect(base).toHaveBeenCalledTimes(3);
  });

  it("does not retry non-retryable errors or unknown pools", async () => {
    const base = jest.fn(async () => new Response("bad", { status: 400 }));
    const f = createPoolFailoverFetch(base as unknown as typeof fetch, () => [
      pool,
    ]);
    await f(URL_, req(["a", "b", "c"]));
    expect(base).toHaveBeenCalledTimes(1);
    base.mockClear();
    base.mockResolvedValue(new Response("x", { status: 429 }));
    await f(URL_, req(["zzz"]));
    expect(base).toHaveBeenCalledTimes(1);
  });
});
