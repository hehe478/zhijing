# Provider Architecture Rework Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rework the demo into a dual-track provider architecture with `providers/api/*` and `providers/ui/*`, defaulting to Tongyi API while keeping Doubao as an experimental UI provider.

**Architecture:** Introduce a provider registry that resolves the active provider from environment/config, then let `app/api/run/route.ts` orchestrate prompt execution through that registry. Keep analysis and persistence unchanged in spirit, but extend the run schema so each record stores provider identity and execution mode (`live` or `fixture`).

**Tech Stack:** Next.js App Router, TypeScript, Vitest, SQLite, Playwright, Fetch API

---

### Task 1: Define Provider Contracts

**Files:**
- Create: `/home/liuyh/zhijing/lib/providers/types.ts`
- Create: `/home/liuyh/zhijing/lib/providers/index.ts`
- Test: `/home/liuyh/zhijing/tests/provider-registry.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
it("defaults to the Tongyi API provider", () => {
  expect(resolveActiveProvider({}).id).toBe("tongyi-api");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because provider registry files do not exist yet

- [ ] **Step 3: Write minimal implementation**

```ts
export function resolveActiveProvider(env: NodeJS.ProcessEnv) {
  return env.PRIMARY_PROVIDER === "doubao-web-experimental"
    ? doubaoProvider
    : tongyiProvider;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS for provider selection tests

### Task 2: Add Minimal Tongyi API Provider

**Files:**
- Create: `/home/liuyh/zhijing/lib/providers/api/tongyi.ts`
- Test: `/home/liuyh/zhijing/tests/tongyi-provider.test.ts`
- Modify: `/home/liuyh/zhijing/.env.example`

- [ ] **Step 1: Write the failing test**

```ts
it("throws when live Tongyi mode lacks DASHSCOPE_API_KEY", async () => {
  await expect(runTongyiPrompt("test", { env: { TONGYI_EXECUTION_MODE: "live" } }))
    .rejects.toThrow("DASHSCOPE_API_KEY");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because Tongyi provider does not exist yet

- [ ] **Step 3: Write minimal implementation**

Implement:
- fixture mode for local demo
- live mode using DashScope-compatible Chat Completions API
- response text extraction from `choices[0].message.content`

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS for Tongyi provider tests

### Task 3: Migrate Doubao to Experimental UI Provider

**Files:**
- Create: `/home/liuyh/zhijing/lib/providers/ui/doubao.ts`
- Modify: `/home/liuyh/zhijing/docs/doubao-runner.md`
- Modify: `/home/liuyh/zhijing/.env.example`

- [ ] **Step 1: Move the current runner into the UI provider namespace**

Keep:
- fixture fallback
- optional browser mode
- explicit experimental labeling

- [ ] **Step 2: Run verification**

Run: `npm test`
Expected: PASS

### Task 4: Wire Provider Metadata Through Route, DB, and UI

**Files:**
- Modify: `/home/liuyh/zhijing/app/api/run/route.ts`
- Modify: `/home/liuyh/zhijing/lib/db.ts`
- Modify: `/home/liuyh/zhijing/app/page.tsx`
- Modify: `/home/liuyh/zhijing/app/globals.css`
- Modify: `/home/liuyh/zhijing/app/run-button.tsx`

- [ ] **Step 1: Write the failing test**

```ts
it("stores provider metadata alongside each run", () => {
  expect(listRuns()[0].providerId).toBeDefined();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL because run records do not expose provider metadata yet

- [ ] **Step 3: Write minimal implementation**

Add DB columns:
- `provider_id`
- `provider_kind`
- `execution_mode`

Update route to use the active provider registry and persist those fields.

- [ ] **Step 4: Run verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS
