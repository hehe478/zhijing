# Zhijing Project Context And Governance

## Project Background

This project started from a focused question rather than from a full product spec:

Can we build a minimal, runnable demo for China-focused AI visibility and GEO-style brand analysis?

The requirements were clarified and narrowed over multiple iterations:

- focus on Chinese AI ecosystems rather than a generic global GEO tool
- build a minimal demo first instead of a full SaaS platform
- start with a single repository and avoid premature multi-repo or strict frontend/backend separation
- prefer a glue-programming mindset and reuse mature engineering patterns where useful
- prove one real execution path before expanding scope

The requirement later converged to the current first-stage target:

- use `Tongyi API` as the primary provider
- keep `Doubao Web` only as an experimental UI provider
- run real Tongyi live requests
- execute a full prompt batch
- show the latest batch success and failure result clearly on the homepage

## Requirement Interpretation

This project is not a full GEO platform and not merely a browser scraping script collection.

It is best understood as a minimal open-source demo for China-focused AI visibility. Its purpose is to prove that the following product path is viable:

- send real requests to a China-relevant AI provider
- analyze one tracked brand in a structured way
- persist results by batch
- display the latest batch clearly enough for demonstration and review
- keep the repository understandable and runnable by other developers

At the current stage, the most important path is:

- configure local environment
- run Tongyi live
- analyze `Feishu` brand mentions and first mentions
- persist into SQLite
- display the latest batch result

## Overall Build Strategy

The project follows a staged strategy rather than a build-everything-first strategy.

### Stage 1: Minimal Demo

Goals:

- keep a single primary provider
- keep one tracked brand and a small prompt set
- keep the UI to a homepage and batch result surface
- prove that the live execution path is real and stable enough for demonstration

### Stage 2: Lightweight Productization

Goals:

- improve result presentation
- improve run feedback and batch visibility
- keep the single-repo shape while making the demo feel more product-like

### Stage 3: Capability Expansion

Goals:

- add a second API provider
- add export capability
- add more advanced analysis
- consider asynchronous batch execution only when the current sync path becomes insufficient

In short:

Build the smallest path that works, then productize, then expand.

## Current Tech Stack

The repository currently uses:

- Next.js App Router
- React
- TypeScript
- SQLite
- better-sqlite3
- Vitest
- Playwright

Tongyi integration is currently implemented through direct HTTP requests to the DashScope-compatible endpoint rather than through a provider SDK.

This keeps dependencies lighter and makes future OpenAI-compatible provider integrations easier to unify.

## Current Architecture

The repository is a single application and a single repository, but the internal structure is intentionally layered.

### UI Layer

Responsible for the homepage, controls, and result display:

- `app/page.tsx`
- `app/run-button.tsx`
- `app/layout.tsx`
- `app/globals.css`

### Route Layer

Responsible for triggering execution:

- `app/api/run/route.ts`

### Provider Layer

This is the key architectural decision so far:

- `lib/providers/api/*`
- `lib/providers/ui/*`
- `lib/providers/index.ts`
- `lib/providers/types.ts`

Current provider strategy:

- primary path: `tongyi-api`
- experimental path: `doubao-web-experimental`

### Execution And Analysis Layer

Responsible for batch execution and result analysis:

- `lib/run-batch.ts`
- `lib/analyze.ts`

Current responsibilities include:

- batch execution
- bounded concurrency
- brand mention detection
- first mention detection
- competitor detection

### Data Layer

Responsible for persistence and retrieval:

- `lib/db.ts`

Current responsibilities include:

- run record persistence
- batch summary persistence
- latest batch retrieval
- run retrieval for a specific batch

### Configuration Layer

Responsible for provider settings and demo inputs:

- `.env.example`
- `prompts/feishu.json`

## Current Progress

The project has already reached a clear first-stage milestone.

### Completed

- single-repo project skeleton
- provider split architecture
- primary `Tongyi API` path
- real Tongyi live request execution
- real full batch execution
- homepage display for latest batch success and failure result
- reduced demo prompt set tailored for presentation
- more conservative timeout strategy based on real latency observations
- README and demo status documentation
- first local git commit

### Recent Verified State

The latest validated demo shape is:

- provider: `tongyi-api`
- execution mode: `live`
- demo prompt count: `4`
- latest verified batch:
  - `savedRuns = 4`
  - `failedRuns = 0`

### Completion Assessment

For the current first-stage demo:

- demonstration readiness: about 95%
- engineering completeness: about 90%

This means the repository is already in a state that can reasonably be treated as a first-stage deliverable demo.

## Timeout Policy

The current Tongyi live default timeout is:

- `60000ms`

This is a total request deadline, not an idle timeout.

That means:

- timing starts when the request is sent
- if the response has not fully completed within the deadline, the request is actively aborted
- this prevents indefinite hangs while preserving tolerance for realistic response latency

This was increased from a shorter earlier value because real Tongyi live requests were observed to take tens of seconds in practice. A shorter value was too close to the real response distribution and could incorrectly fail requests that would otherwise succeed.

## Current `/api/run` Execution Model

The current `/api/run` implementation remains synchronous.

However, batch execution itself is no longer fully serial. It now uses bounded concurrency with a current concurrency value of `2`.

This decision is intentional:

- it keeps the demo simpler
- it avoids introducing queueing, polling, and extra task state APIs too early
- with the current 4-prompt demo size, the resulting real-world latency is acceptable for demonstration

The current guidance is:

- keep synchronous execution for the current demo
- revisit asynchronous task execution later if prompt count, provider count, or product expectations increase

## Glue Programming Assessment

The project does use a glue-programming mindset, but the current repository is not primarily a copy-paste assembly of other repositories' business code.

More precisely:

- the project borrows mature engineering patterns and architectural ideas
- it follows existing conventions from common web application and provider-based designs
- but the core business files in the current repository are authored directly for this project

As of the current state:

- there is no clear evidence of directly vendored third-party business code
- there are no obvious upstream code attribution markers like copied template headers or retained source markers
- the repository is primarily composed of newly created files

This means the accurate description is:

The project uses glue-programming as an implementation approach, but the current codebase is mainly original project code built on top of standard frameworks and dependency usage.

## Current License And Open-Source Compliance View

Based on the current direct dependencies, there is no obvious license conflict in the present repository state.

Main direct dependency licenses:

- Next.js: MIT
- React: MIT
- React DOM: MIT
- Playwright: Apache-2.0
- better-sqlite3: MIT
- Vitest: MIT
- TypeScript: Apache-2.0

These dependencies are currently used in the normal way:

- as installed dependencies
- without vendoring `node_modules`
- without redistributing modified upstream source code as project-owned code

Under that usage pattern, there is no currently visible third-party open-source license violation.

## Compliance Risks Still Worth Tracking

Although no immediate third-party license conflict is visible, some risk areas should still be recorded.

### 1. Platform Terms Risk For UI Automation

`Doubao Web` is currently an experimental UI provider.

Even if browser automation works technically, it may be subject to:

- platform terms of service
- anti-automation restrictions
- limits on scripted or repeated access

This is primarily a platform terms risk rather than an open-source license risk.

That is one reason why the project keeps Doubao Web on the experimental path rather than using it as the primary open-source demo path.

### 2. Brand And Trademark Usage Boundaries

The demo currently refers to brands such as:

- Feishu
- DingTalk
- WeCom
- Doubao
- Tongyi

At the current state, this is descriptive and comparative use.

Still, the project should avoid:

- using official logos as project branding
- implying endorsement or partnership
- presenting provider names in ways that look officially affiliated

### 3. Model Output Redistribution Risk

The project persists Tongyi output into local SQLite for demo execution.

This is acceptable for the current local demo workflow because:

- SQLite files are ignored
- runtime outputs are not currently committed to the repository

If the project later starts redistributing large sets of model outputs, publishing them as datasets, or reusing them for training purposes, the API service terms should be reviewed again.

### 4. Missing Project License File

This is not a third-party infringement issue, but it is still an important gap:

- the repository currently does not yet contain its own `LICENSE` file
- that means others do not yet have a clear grant describing how they may legally reuse the project code

The main current open-source governance gap is therefore:

Add an explicit repository license file.

## Recommended Governance Position

The following conclusions should guide future decisions:

1. Treat `Tongyi API` as the primary open-source path.
2. Keep `Doubao Web` explicitly labeled as experimental.
3. Continue treating the current repository as clean with respect to obvious third-party license conflicts, unless direct code import from external repositories is introduced later.
4. Add a repository `LICENSE` file as part of the next open-source governance step.
5. Add a brief disclaimer in public documentation stating that the project is not officially affiliated with Feishu, DingTalk, WeCom, Doubao, Tongyi, or other referenced brands.
6. If the experimental UI provider becomes more central, re-evaluate platform terms exposure explicitly.

## Future Direction

If the project continues beyond the current demo, the recommended progression is:

### Near Term

- freeze the current demo as a baseline
- add a repository license
- improve GitHub presentation and onboarding clarity
- keep the Tongyi demo path stable

### Mid Term

- improve history and batch navigation
- improve homepage product feel
- improve error and run feedback

### Later

- add a second API provider
- add export capability
- add more advanced analysis
- revisit asynchronous task execution if scale or UX expectations require it

## One-Sentence Summary

Zhijing is currently a minimal open-source China-focused AI visibility demo that already runs a real Tongyi live batch, analyzes brand mention outcomes around Feishu, and clearly displays the latest batch result on the homepage; at the current stage there is no obvious third-party license conflict, but the repository should still add its own license and keep explicit governance around experimental UI automation and brand-usage boundaries.
