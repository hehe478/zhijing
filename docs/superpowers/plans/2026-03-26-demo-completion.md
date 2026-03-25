# Demo Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the current China-focused GEO demo so the Tongyi live path is stable, observable, and presentable without adding new product scope.

**Architecture:** Keep the existing provider split and debug the batch path systematically instead of expanding features. First isolate whether failures happen in the provider, batch orchestrator, or route integration; then fix only the confirmed cause, and finally surface batch results clearly in the UI.

**Tech Stack:** Next.js App Router, TypeScript, SQLite, Fetch API, Vitest

---

### Task 1: Isolate Live Batch Failure Source

**Files:**
- Modify: `/home/liuyh/zhijing/lib/run-batch.ts`
- Modify: `/home/liuyh/zhijing/app/api/run/route.ts`
- Test: `/home/liuyh/zhijing/tests/run-batch.test.ts`

- [ ] **Step 1: Add a failing test for partial batch reporting**

```ts
expect(result.failedRuns).toBe(1);
expect(result.failures[0].prompt).toBe("p2");
```

- [ ] **Step 2: Reproduce the real batch path with diagnostics**

Run a local script that:
- loads `.env.local`
- resolves the active provider
- executes `runTrackedPrompts`
- prints only prompt names, status, durations, and error messages

Expected: enough evidence to identify whether the instability is provider timeout, provider schema drift, or route integration.

- [ ] **Step 3: Implement only the confirmed fix**

Candidates:
- per-prompt timeout handling
- sequential control bug
- swallowed failures in route response

- [ ] **Step 4: Verify**

Run: `npm test`
Expected: PASS

### Task 2: Make Batch Results Visible

**Files:**
- Modify: `/home/liuyh/zhijing/app/page.tsx`
- Modify: `/home/liuyh/zhijing/app/run-button.tsx`
- Modify: `/home/liuyh/zhijing/app/globals.css`

- [ ] **Step 1: Write a failing test or explicit acceptance condition**

Acceptance condition:
- latest batch id is visible
- saved/failed counts are visible
- failures are visible without checking SQLite manually

- [ ] **Step 2: Implement minimal UI**

Add:
- latest batch summary card or panel
- prompt failure list if present
- provider mode context for the last batch

- [ ] **Step 3: Verify**

Run: `npm run build`
Expected: PASS

### Task 3: Final Demo Polish

**Files:**
- Modify: `/home/liuyh/zhijing/app/layout.tsx`
- Modify: `/home/liuyh/zhijing/docs/superpowers/plans/2026-03-26-demo-completion.md`
- Modify: `/home/liuyh/zhijing/docs/doubao-runner.md` if wording needs to reflect final demo state

- [ ] **Step 1: Remove misleading labels**

Confirm:
- no stale Doubao-first wording remains
- no stale button wording remains

- [ ] **Step 2: Final verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS
