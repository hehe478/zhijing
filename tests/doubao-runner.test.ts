import { describe, expect, it } from "vitest";

import {
  pickAssistantReply,
  resolveDoubaoRunnerMode,
  runDoubaoPrompt
} from "../lib/runners/doubao";

describe("resolveDoubaoRunnerMode", () => {
  it("uses fixture mode by default", () => {
    expect(resolveDoubaoRunnerMode({})).toEqual({ mode: "fixture" });
  });

  it("uses browser mode when explicitly requested", () => {
    expect(
      resolveDoubaoRunnerMode({ DOUBAO_RUNNER_MODE: "browser" })
    ).toEqual({ mode: "browser" });
  });
});

describe("pickAssistantReply", () => {
  it("returns the last non-empty response candidate", () => {
    expect(pickAssistantReply(["", "第一条回答", "第二条回答"])).toBe(
      "第二条回答"
    );
  });

  it("returns null when all candidates are empty", () => {
    expect(pickAssistantReply(["", "   "])).toBeNull();
  });
});

describe("runDoubaoPrompt", () => {
  it("throws a clear error when browser mode lacks auth state", async () => {
    await expect(
      runDoubaoPrompt("国产协同办公软件推荐", {
        env: {
          DOUBAO_RUNNER_MODE: "browser"
        }
      })
    ).rejects.toThrow("DOUBAO_AUTH_STATE_PATH");
  });
});
