import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

const originalCwd = process.cwd();

afterEach(() => {
  process.chdir(originalCwd);
});

describe("run storage", () => {
  it("persists provider metadata alongside each run", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "zhijing-db-"));
    process.chdir(tempDir);
    vi.resetModules();

    const { insertRun, listRuns } = await import("../lib/db");

    insertRun({
      batchId: "batch_test_1",
      providerId: "tongyi-api",
      providerKind: "api",
      executionMode: "fixture",
      platform: "通义",
      prompt: "国产协同办公软件推荐",
      trackedBrandMentioned: true,
      firstMention: "飞书",
      detectedBrands: ["飞书", "钉钉"],
      responseText: "飞书通常会被优先提到。"
    });

    expect(listRuns()[0].providerId).toBe("tongyi-api");
    expect(listRuns()[0].batchId).toBe("batch_test_1");
  });

  it("persists and reads the latest batch summary", async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "zhijing-db-"));
    process.chdir(tempDir);
    vi.resetModules();

    const { insertBatchSummary, getLatestBatchSummary } = await import("../lib/db");

    insertBatchSummary({
      batchId: "batch_test_2",
      providerId: "tongyi-api",
      providerKind: "api",
      savedRuns: 6,
      failedRuns: 2,
      totalRuns: 8,
      failures: [{ prompt: "p8", message: "timeout" }]
    });

    expect(getLatestBatchSummary()).toMatchObject({
      batchId: "batch_test_2",
      providerId: "tongyi-api",
      failedRuns: 2,
      totalRuns: 8
    });
  });
});
