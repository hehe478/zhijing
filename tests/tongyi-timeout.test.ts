import { describe, expect, it, vi } from "vitest";

import { getTongyiRuntimeConfig, runTongyiPrompt } from "../lib/providers/api/tongyi";

describe("Tongyi timeout handling", () => {
  it("reads the request timeout from env", () => {
    expect(
      getTongyiRuntimeConfig({
        TONGYI_REQUEST_TIMEOUT_MS: "4321"
      }).requestTimeoutMs
    ).toBe(4321);
  });

  it("returns a clear timeout error for slow live requests", async () => {
    const fetchMock = vi.fn().mockImplementation(async (_input, init) => {
      const signal = init?.signal as AbortSignal;

      await new Promise((_, reject) => {
        signal.addEventListener("abort", () => {
          const error = new Error("aborted");
          error.name = "AbortError";
          reject(error);
        });
      });
    });

    await expect(
      runTongyiPrompt("国产协同办公软件推荐", {
        env: {
          TONGYI_EXECUTION_MODE: "live",
          DASHSCOPE_API_KEY: "test-key",
          TONGYI_REQUEST_TIMEOUT_MS: "1"
        },
        fetchImpl: fetchMock
      })
    ).rejects.toThrow("Tongyi API request timed out");
  });
});
