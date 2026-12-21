import { describe, it, expect, jest, afterAll } from "@jest/globals";

describe("Solider paid/free routing", () => {
  const saved = { ...process.env };
  afterAll(() => {
    process.env = saved;
  });

  it("only the explicitly picked DeepSeek key uses the paid pool", () => {
    process.env.OPENROUTER_MODEL_OVERRIDE = "paid/a";
    process.env.OPENROUTER_FREE_MODEL_OVERRIDE = "free/a:free";
    jest.isolateModules(() => {
      const { myProvider } = require("../providers");
      const {
        DEEPSEEK_1017_MODEL_KEY,
      } = require("@/lib/experiments/paid-deepseek-1017");
      const id = (key: string) => myProvider.languageModel(key).modelId;
      expect(id(DEEPSEEK_1017_MODEL_KEY)).toBe("paid/a");
      for (const key of [
        "model-glm-5.3-flash",
        "model-glm-5.3",
        "model-deepseek-v4-pro-0813",
        "model-deepseek-v4-flash-vision",
        "fallback-agent-model",
        "agent-model-free",
      ]) {
        expect(id(key)).toBe("free/a:free");
      }
    });
  });
});
