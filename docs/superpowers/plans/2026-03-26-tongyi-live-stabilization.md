# Tongyi Live Stabilization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the current Tongyi live demo more stable and demo-friendly without expanding scope beyond timeout policy, prompt count, and execution-mode assessment.

**Architecture:** Keep the existing provider and batch architecture. Increase the single-request timeout to reflect measured real-world latency, shrink the default prompt set so the demo batch completes in a practical time, and keep `/api/run` synchronous for now unless evidence shows the smaller batch is still unusably slow.

**Tech Stack:** Next.js App Router, TypeScript, SQLite, Vitest, Fetch API

---

### Task 1: Adjust Tongyi Timeout Policy

**Files:**
- Modify: `/home/liuyh/zhijing/lib/providers/api/tongyi.ts`
- Modify: `/home/liuyh/zhijing/.env.example`
- Test: `/home/liuyh/zhijing/tests/tongyi-provider.test.ts`

- [ ] **Step 1: Write or update the failing test**

Expected default timeout:

```ts
expect(getTongyiRuntimeConfig({}).requestTimeoutMs).toBe(60000);
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test`
Expected: FAIL while default timeout is still lower

- [ ] **Step 3: Implement the new timeout default**

Set the default to `60000ms` and keep `TONGYI_REQUEST_TIMEOUT_MS` overrideable from local env.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test`
Expected: PASS

### Task 2: Reduce Demo Prompt Set

**Files:**
- Modify: `/home/liuyh/zhijing/prompts/feishu.json`
- Modify: `/home/liuyh/zhijing/app/page.tsx`

- [ ] **Step 1: Replace the current 8-prompt set with a smaller demo-focused set**

Target:
- broad recommendation prompt
- Feishu vs DingTalk comparison
- Feishu vs WeCom comparison
- one workflow/tooling intent prompt

- [ ] **Step 2: Verify the UI still reflects the new prompt count**

Run: `npm run build`
Expected: PASS

### Task 3: Assess `/api/run` Sync vs Async

**Files:**
- No required code changes unless sync remains unusably slow

- [ ] **Step 1: Run one real batch after Tasks 1 and 2**

Measure:
- total batch time
- saved/failed counts
- homepage batch summary visibility

- [ ] **Step 2: Decide**

If the smaller batch completes in a tolerable demo time, keep sync and document why.
If not, recommend moving to async batch execution in the next step.

- [ ] **Step 3: Final verification**

Run: `npm test`
Expected: PASS

Run: `npm run build`
Expected: PASS
