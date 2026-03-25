import { describe, expect, it, vi } from "vitest";

import type { Provider } from "../lib/providers/types";
import { runTrackedPrompts } from "../lib/run-batch";

const demoConfig = {
  trackedBrand: "飞书",
  aliases: ["Feishu"],
  competitors: ["钉钉", "企业微信"],
  prompts: ["p1", "p2", "p3"]
};

describe("runTrackedPrompts", () => {
  it("persists successful prompts and returns per-prompt failures without aborting the batch", async () => {
    const provider: Provider = {
      id: "tongyi-api",
      kind: "api",
      label: "通义 API",
      async runPrompt(prompt) {
        if (prompt === "p2") {
          throw new Error("prompt 2 failed");
        }

        return {
          providerId: "tongyi-api",
          providerKind: "api",
          executionMode: "live",
          platform: "通义",
          responseText: prompt === "p1" ? "飞书优先" : "钉钉和飞书"
        };
      }
    };
    const persistRun = vi.fn();

    const result = await runTrackedPrompts({
      provider,
      config: demoConfig,
      persistRun
    });

    expect(result.savedRuns).toBe(2);
    expect(result.failedRuns).toBe(1);
    expect(result.failures).toEqual([
      {
        prompt: "p2",
        message: "prompt 2 failed"
      }
    ]);
    expect(persistRun).toHaveBeenCalledTimes(2);
    expect(result.batchId).toMatch(/^batch_/);
  });

  it("runs prompts with bounded concurrency so a full batch does not stay fully serial", async () => {
    let inFlight = 0;
    let maxInFlight = 0;

    const provider: Provider = {
      id: "tongyi-api",
      kind: "api",
      label: "通义 API",
      async runPrompt(prompt) {
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 5));
        inFlight -= 1;

        return {
          providerId: "tongyi-api",
          providerKind: "api",
          executionMode: "live",
          platform: "通义",
          responseText: `${prompt} 飞书`
        };
      }
    };

    await runTrackedPrompts({
      provider,
      config: {
        ...demoConfig,
        prompts: ["p1", "p2", "p3", "p4"]
      },
      persistRun: vi.fn()
    });

    expect(maxInFlight).toBeGreaterThan(1);
    expect(maxInFlight).toBeLessThanOrEqual(2);
  });
});
