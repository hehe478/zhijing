# Doubao Real Runner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the placeholder Doubao runner with a minimal real Playwright browser mode while keeping fixture mode as a safe fallback.

**Architecture:** Keep `app/api/run/route.ts` unchanged as the orchestration entrypoint. Move Doubao-specific runtime decisions into `lib/runners/doubao.ts`, add small pure helpers for config validation and response extraction, and keep browser mode opt-in through environment variables so the app still works without a logged-in Doubao session.

**Tech Stack:** Next.js App Router, TypeScript, Vitest, Playwright, SQLite

---

### Task 1: Define Browser Runner Contract

**Files:**
- Modify: `/home/liuyh/zhijing/lib/runners/doubao.ts`
- Test: `/home/liuyh/zhijing/tests/doubao-runner.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it("uses browser mode only when explicitly enabled and configured", () => {
  expect(resolveDoubaoRunnerMode({ DOUBAO_RUNNER_MODE: "browser" })).toEqual({
    mode: "browser"
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because `resolveDoubaoRunnerMode` does not exist yet

- [ ] **Step 3: Write minimal implementation**

```ts
export function resolveDoubaoRunnerMode(env: NodeJS.ProcessEnv) {
  return env.DOUBAO_RUNNER_MODE === "browser"
    ? { mode: "browser" as const }
    : { mode: "fixture" as const };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS for the new runner mode test

### Task 2: Add Response Extraction Helpers

**Files:**
- Modify: `/home/liuyh/zhijing/lib/runners/doubao.ts`
- Test: `/home/liuyh/zhijing/tests/doubao-runner.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it("prefers the last non-empty candidate response", () => {
  expect(pickAssistantReply(["", "第一条", "第二条"])).toBe("第二条");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because `pickAssistantReply` does not exist yet

- [ ] **Step 3: Write minimal implementation**

```ts
export function pickAssistantReply(candidates: string[]): string | null {
  return [...candidates].reverse().find((item) => item.trim().length > 0) ?? null;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS for extraction tests

### Task 3: Wire Real Doubao Browser Mode

**Files:**
- Modify: `/home/liuyh/zhijing/lib/runners/doubao.ts`
- Modify: `/home/liuyh/zhijing/package.json`
- Create: `/home/liuyh/zhijing/.env.example`
- Test: `/home/liuyh/zhijing/tests/doubao-runner.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it("throws a clear error when browser mode is requested without auth state", async () => {
  await expect(runDoubaoPrompt("test", { env: { DOUBAO_RUNNER_MODE: "browser" } }))
    .rejects.toThrow("DOUBAO_AUTH_STATE_PATH");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because the browser-mode precondition is not enforced yet

- [ ] **Step 3: Write minimal implementation**

```ts
if (mode.mode === "browser" && !env.DOUBAO_AUTH_STATE_PATH) {
  throw new Error("Browser mode requires DOUBAO_AUTH_STATE_PATH.");
}
```

- [ ] **Step 4: Implement browser navigation**

Use Playwright to:
- launch Chromium
- open `https://www.doubao.com/chat/`
- restore auth state from `DOUBAO_AUTH_STATE_PATH`
- fill the prompt textarea
- submit
- wait for a stable assistant response candidate
- extract the latest non-empty reply text

- [ ] **Step 5: Run verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS

### Task 4: Document Manual Browser Setup

**Files:**
- Create: `/home/liuyh/zhijing/docs/doubao-runner.md`
- Create: `/home/liuyh/zhijing/playwright/.gitkeep`
- Modify: `/home/liuyh/zhijing/.gitignore`

- [ ] **Step 1: Write setup notes**

Document:
- how to install Playwright Chromium
- how to create a logged-in storage state file
- how to switch between fixture and browser mode
- current known limitations

- [ ] **Step 2: Run final verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS
