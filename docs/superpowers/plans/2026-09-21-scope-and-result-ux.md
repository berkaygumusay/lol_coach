# Scope and Result UX Plan

> Approved implementation plan for making the League Coach search scope explicit and the result screens easier to read.

**Goal:** Remove the hidden Mid-only search, support an optional champion filter end to end, preserve scope in the URL, and reduce result-screen noise without changing the Riot data contract beyond the required scope fields.

**Architecture:** Keep the existing App Router and domain pipeline. Add an optional `championId` to the shared scope/request types, filter history in the existing eligibility layer, make the client URL the source of truth for selected scope, retain previous results while a new scope loads, and reuse the existing visual match cards for review references.

**Tech Stack:** Next.js App Router, React, TypeScript, existing CSS, Vitest, existing browser smoke tests.

## Global constraints

- Riot credentials remain server-only; no key is added to client code.
- Reuse current domain, API, and visual components; do not add a state library or UI dependency.
- Keep partial-history and missing-history states explicit.
- Preserve existing demo mode and existing API compatibility when `championId` is omitted.
- Use `apply_patch` for all edits and verify with unit tests, lint, typecheck, build, and the available browser smoke path.

## Task 1: Make champion scope a first-class domain/API value

**Files:** `src/domain/types.ts`, `src/domain/scope.ts`, `src/domain/eligibility.ts`, `src/domain/analysis.ts`, `src/server/adapters/source.ts`, `src/demo/demo-adapter.ts`, `src/server/adapters/riot.ts`, API route files.

1. Add optional `championId` to `ScopeKey` and `AnalysisRequest`.
2. Include the champion in scope identity/cache keys so different champion searches cannot reuse each other’s results.
3. Filter eligible matches by queue, role, and champion (case-insensitive) in the existing eligibility path.
4. Preserve and expose readable reference match summaries for review pages.
5. Read and forward `champion` through live/demo analysis and match-detail routes.
6. Keep the live Riot adapter’s existing timeline and rate-limit behavior intact.

## Task 2: Expose and persist search scope in the UI

**Files:** `src/components/ScopeControls.tsx`, `src/components/CoachApp.tsx`, `app/overview/page.tsx`, `app/progress/page.tsx`, `app/match-review/[matchId]/page.tsx`, `src/domain/scope.ts`.

1. Add visible queue, role, and optional champion controls to the landing search disclosure.
2. Use the same controls in results so “Mid” is no longer an invisible default.
3. Update the URL whenever a player or scope changes, including queue, role, champion, Riot ID, and server where applicable.
4. Keep old analysis visible during a scope refresh and show a clear refresh state.
5. Skip the overview request on match-review routes and mark review loading/errors explicitly.
6. Offer all supported server codes already accepted by the adapter.

## Task 3: Simplify result hierarchy and failure states

**Files:** `src/components/CoachApp.tsx`, `src/components/MatchList.tsx`, `src/components/StatusBanner.tsx`, `app/globals.css`.

1. Hide the demo action after entering results.
2. Replace raw reference IDs with readable, reusable match cards.
3. Collapse secondary recommendations and explain when live automatic coaching is unavailable.
4. Add actionable notices for no previous matches and incomplete discovery, including retry.
5. Add inline Riot ID format help/validation and an accessible live status for refreshes.

## Task 4: Regression coverage

**Files:** `tests/domain/eligibility.test.ts`, `tests/domain/analysis.test.ts`, `tests/api/routes.test.ts`, `tests/server/riot.test.ts`, `tests/ui/overview.spec.ts`.

1. Write failing tests for champion-filtered windows and scope propagation before production edits.
2. Add route/adapter assertions for champion forwarding and cache isolation behavior.
3. Update the browser smoke assertions for the visible scope controls, URL persistence, and readable reference section.
4. Run targeted tests to prove the new behavior, then run the full verification suite.

## Verification

- `npm run test:unit`
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npx playwright test tests/ui/overview.spec.ts` if the local browser binary is available; otherwise use the running local site for manual browser validation and report the missing binary accurately.
