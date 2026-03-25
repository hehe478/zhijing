import { describe, expect, it, vi } from "vitest";

import {
  getTongyiRuntimeConfig,
  extractTongyiText,
  runTongyiPrompt
} from "../lib/providers/api/tongyi";

describe("extractTongyiText", () => {
  it("extracts plain string content from a DashScope response", () => {
    expect(
      extractTongyiText({
        choices: [
          {
            message: {
              content: "通义回答"
            }
          }
        ]
      })
    ).toBe("通义回答");
  });
});

describe("runTongyiPrompt", () => {
  it("reads Tongyi runtime config from local env values", () => {
    expect(
      getTongyiRuntimeConfig({
        TONGYI_EXECUTION_MODE: "live",
        DASHSCOPE_API_KEY: " local-key ",
        TONGYI_MODEL: "qwen-max",
        DASHSCOPE_API_BASE_URL: "https://example.com/chat"
      })
    ).toEqual({
      mode: "live",
      apiKey: "local-key",
      model: "qwen-max",
      endpoint: "https://example.com/chat",
      requestTimeoutMs: 60000
    });
  });

  it("throws when live Tongyi mode lacks DASHSCOPE_API_KEY", async () => {
    await expect(
      runTongyiPrompt("国产协同办公软件推荐", {
        env: { TONGYI_EXECUTION_MODE: "live" }
      })
    ).rejects.toThrow("Set DASHSCOPE_API_KEY in .env.local");
  });

  it("uses a mocked live API response when configured", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: "飞书和钉钉都会被提到，但飞书更偏协作。"
            }
          }
        ]
      })
    });

    const result = await runTongyiPrompt("国产协同办公软件推荐", {
      env: {
        TONGYI_EXECUTION_MODE: "live",
        DASHSCOPE_API_KEY: "test-key"
      },
      fetchImpl: fetchMock
    });

    expect(result.providerId).toBe("tongyi-api");
    expect(result.providerKind).toBe("api");
    expect(result.executionMode).toBe("live");
    expect(result.platform).toBe("通义");
    expect(result.responseText).toContain("飞书");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
