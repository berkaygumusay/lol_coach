# League of Legends V1 Implementation Plan

> Status: historical initial plan, not the current task list. Original steps/checklists are preserved, not proof that implemented work must be repeated. Current next work: [ROADMAP](../../implementation/ROADMAP.md); actual checks: [STATUS](../../implementation/STATUS.md); current decisions: [DECISIONS](../../implementation/DECISIONS.md). Use `package.json` and WORKFLOW for commands/environment, not the obsolete `next lint`, Git-less, or English-only examples below. Historical delegation instructions below apply to that old task only.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable English-language local V1 demo that deterministically analyzes scoped synthetic League matches, supports evidence-backed review and focus tracking, and keeps unvalidated live interpretations visibly suppressed.

**Architecture:** One Next.js App Router application exposes server route handlers over a shared pure TypeScript domain pipeline. Demo and live adapters produce normalized snapshots; analytics, registries, persistence boundaries, and UI are separate. Browser-local focus state is isolated from player identity and scope.

**Tech Stack:** Next.js App Router, React, TypeScript, plain CSS, Vitest for domain tests, and Playwright only if browser tooling is available. Dependency versions are selected and recorded in Task 1 after checking official installation requirements.

**Spec:** `docs/superpowers/specs/2026-09-20-lol-v1-design.md` and `docs/LoL_V1_Complete_Planning_Report.md`

## Global Constraints

- Runtime analysis uses deterministic statistics, versioned rules, and prepared English content; no runtime AI, LLM calls, generated coaching, or learned recommendations.
- The scope key is resolved player identity, routing context, queue, and normalized role; display names are never durable analytical keys.
- Current and previous windows contain newest up to 10 and immediately preceding up to 10 eligible matches, with no overlap.
- Metric availability is separate from match eligibility; missing data never backfills a window or becomes an unqualified zero.
- The ten-minute anchor is 600 seconds; a death at exactly 600 seconds is not before ten minutes.
- A screen shows at most three primary findings and at most three distinct focus options; fewer or none is valid.
- Ranked Solo/Duo and Ranked Flex are analyzed separately across Top, Jungle, Mid, Bot, and Support.
- Live credentials stay server-side and never appear in logs, URLs, errors, bundles, fixtures, or client responses.
- Unvalidated source mappings, thresholds, compatibility policies, and editorial approvals suppress live personalized recommendations; synthetic rules are demo-only and labeled as such.
- Focus baselines, match membership, scope, counts, and analytical versions are frozen at selection; Recent form and Since you selected this focus remain separate datasets.
- No accounts, authentication, billing, deployment, peer benchmarks, MMR, grades, overlays, video, replay simulation, builds, runes, chat, or social features are added.
- The application and repository documentation are English; owner-facing progress updates remain Turkish.

## File map

Create the following focused files; each has one responsibility.

- `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `playwright.config.ts`: runnable project and checks.
- `.env.example`, `.gitignore`: server-only configuration and secret protection.
- `AGENTS.md`: concise handoff instructions and actual commands.
- `docs/implementation/DECISIONS.md`: provisional stack, provenance, and unresolved validation dependencies.
- `docs/implementation/TRACEABILITY.md`: FR/M/AR/SC/AT/V/DF status and evidence.
- `docs/implementation/STATUS.md`: completed increments, exact checks, open defects, and next task.
- `src/domain/types.ts`: shared contracts and discriminated availability states.
- `src/domain/scope.ts`: scope key construction and isolation helpers.
- `src/domain/eligibility.ts`: normalization gates, deduplication, stable sorting, windows, and historical references.
- `src/domain/metrics.ts`: median, MAD, anchor selection, death rates, contribution ratios, and role metric summaries.
- `src/domain/events.ts`: supported event normalization, stable ordering, filtering, and deduplication.
- `src/domain/focus.ts`: immutable baselines, active intervals, lifecycle transitions, and post-selection attribution.
- `src/domain/registry.ts`: versioned metric/rule/content registry and suppression decisions.
- `src/domain/analysis.ts`: pure composition of normalized snapshots into Overview, Match Review, and Progress view models.
- `src/demo/fixtures.ts`: deterministic FX01–FX15 source records.
- `src/demo/demo-adapter.ts`: demo snapshot selection and explicit synthetic provenance.
- `src/server/adapters/source.ts`, `src/server/adapters/riot.ts`: source boundary and disabled/unverified live adapter behavior.
- `src/server/view-model.ts`: server route serialization that excludes secrets and raw unsupported payloads.
- `app/api/demo/analysis/route.ts`, `app/api/demo/match/[matchId]/route.ts`, `app/api/live/analysis/route.ts`: typed server boundary.
- `src/client/focus-store.ts`: browser-local learner focus persistence and reset.
- `src/components/StatusBanner.tsx`, `ScopeControls.tsx`, `CoverageSummary.tsx`, `FindingCard.tsx`, `EvidencePanel.tsx`, `EventList.tsx`, `FocusPanel.tsx`, `StudyCard.tsx`, `MatchList.tsx`: accessible shared UI.
- `app/layout.tsx`, `app/page.tsx`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, `app/progress/page.tsx`, `app/globals.css`: shell, entry, destinations, and responsive styling.
- `tests/domain/*.test.ts`, `tests/api/*.test.ts`, `tests/ui/*.spec.ts`: executable unit, route, and browser checks.

## Task 1: Bootstrap the runnable project and handoff records

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `.env.example`, `.gitignore`, `AGENTS.md`.
- Create: `docs/implementation/DECISIONS.md`, `docs/implementation/TRACEABILITY.md`, `docs/implementation/STATUS.md`.
- Test: `tests/smoke/project.test.ts`.

**Interfaces:**
- Produces `npm run dev`, `npm run build`, `npm run typecheck`, `npm run test:unit`, and `npm run lint` scripts used by every later task.
- Produces a `demo` mode flag and environment names without storing secret values.

- [ ] **Step 1: Verify runtime requirements before installing dependencies.**

Check the official Next.js installation documentation and the installed Node/npm versions. Record the chosen compatible versions and the reason for using one Next app with route handlers in `docs/implementation/DECISIONS.md`.

- [ ] **Step 2: Create the smallest project configuration.**

Use scripts with these meanings:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "typecheck": "tsc --noEmit",
  "test:unit": "vitest run",
  "test:unit:watch": "vitest",
  "lint": "next lint"
}
```

Keep TypeScript strict. `.env.example` contains only names such as `RIOT_API_KEY=` and `RIOT_ROUTING_REGION=`. `.gitignore` excludes `.env*` except `.env.example`, `.next`, `node_modules`, coverage, and local test output.

- [ ] **Step 3: Add a smoke test and run the empty project checks.**

The smoke test must assert the project exposes the expected scripts/configuration rather than testing business behavior. Run `npm run test:unit`, `npm run typecheck`, and `npm run build`; record exact outcomes in `STATUS.md`.

- [ ] **Step 4: Record the first traceability baseline.**

Add rows for FR01–FR30, M01–M11, AR01–AR10, SC01–SC08, FX01–FX15, AT01–AT76, G01–G10, V01–V10, and DF01–DF08 with status `planned`, evidence type, and the implementation/test location that the later tasks will fill.

## Task 2: Define contracts and deterministic fixture inputs

**Files:**
- Create: `src/domain/types.ts`, `src/domain/scope.ts`, `src/demo/fixtures.ts`.
- Create: `tests/domain/contracts.test.ts`, `tests/domain/fixtures.test.ts`.
- Modify: `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- `ScopeKey = { playerId: string; routingContext: string; queue: Queue; role: Role }`.
- `MatchRecord = { matchId: string; gameStartMs: number; gameEndMs: number; queue: Queue; version: string; status: MatchStatus; participant: ParticipantRecord; frames: TimelineFrame[]; events: TimelineEvent[]; source: Provenance }`.
- `MetricState = 'observed' | 'validated-implicit-zero' | 'not-applicable' | 'source-pending' | 'source-unavailable' | 'schema-invalid' | 'compatibility-restricted' | 'insufficient-evidence'`.
- `MetricObservation<T> = { matchId: string; metricId: string; state: MetricState; value?: T; unit?: string; sampleTimeSec?: number; reason?: string; version: string; provenance: Provenance }`.
- `AnalysisSnapshot = { snapshotId: string; asOfMs: number; scope: ScopeKey; player: PlayerReference; matches: MatchRecord[]; completeness: Completeness; versions: VersionSet; provenance: Provenance }`.
- `WindowSnapshot = { current: MatchRecord[]; previous: MatchRecord[]; discovery: DiscoveryState; asOfMs: number }`.

- [ ] **Step 1: Write failing contract tests.**

Test that queues are only `solo` and `flex`, roles are exactly `top`, `jungle`, `mid`, `bot`, `support`, scope equality includes player/routing/queue/role, and metric states cannot represent an absent value as an observed zero.

- [ ] **Step 2: Run the contract tests and confirm they fail.**

Run `npx vitest run tests/domain/contracts.test.ts`; expected failure is missing domain types/helpers.

- [ ] **Step 3: Implement the contracts and scope helpers.**

Use discriminated unions for stateful values. `scopeId(scope: ScopeKey): string` must encode all four scope dimensions and exclude display name. `sameScope(a, b)` compares the encoded dimensions.

- [ ] **Step 4: Create deterministic fixtures for FX01–FX15.**

Use match IDs A01–A21 with fixed UTC timestamps, explicit player/queue/role, stable participant IDs, frames at 540/600/660 seconds, events at 599.999/600/600.001, zero-denominator matches, duplicate responses, ambiguous roles, missing participants, incompatible versions, discovery gaps, and a source correction. Keep fixture provenance `source: 'synthetic-demo'`, `configuration: 'demo-v1'`, and never use `Math.random()`.

- [ ] **Step 5: Test fixture shape and independence.**

Assert every fixture has a stable expected result declaration, mixed-scope records never change another scope, duplicated records are representable, and all five roles plus both queues occur. Run `npx vitest run tests/domain/contracts.test.ts tests/domain/fixtures.test.ts`.

## Task 3: Implement and test the pure analytical engine

**Files:**
- Create: `src/domain/eligibility.ts`, `src/domain/metrics.ts`, `src/domain/events.ts`, `src/domain/focus.ts`, `src/domain/analysis.ts`.
- Create: `tests/domain/eligibility.test.ts`, `tests/domain/metrics.test.ts`, `tests/domain/events.test.ts`, `tests/domain/focus.test.ts`, `tests/domain/analysis.test.ts`.
- Modify: `src/domain/types.ts`, `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- `normalizeEligibleMatches(snapshot: AnalysisSnapshot): NormalizedHistory`.
- `buildWindows(history: NormalizedHistory, scope: ScopeKey): WindowSnapshot`.
- `historicalReference(history: NormalizedHistory, matchId: string, limit = 10): MatchRecord[]`.
- `median(values: number[]): number | undefined` and `mad(values: number[]): number | undefined`.
- `selectAnchorFrame(frames: TimelineFrame[], anchorSec: number, maxAgeSec: number | undefined): MetricObservation<TimelineFrame>`.
- `earlyDeathObservation(match: MatchRecord): MetricObservation<boolean>`.
- `killParticipation(match: MatchRecord): MetricObservation<number>` and `damageShare(match: MatchRecord): MetricObservation<number>`.
- `deduplicateEvents(events: TimelineEvent[]): TimelineEvent[]` and `filterEvents(events, filter): TimelineEvent[]`.
- `createFocus(input): FocusRecord`, `transitionFocus(focus, action, atMs): FocusRecord`, and `matchesSinceFocusStart(focus, matches): MatchRecord[]`.
- `buildAnalysis(snapshot, config): AnalysisViewModel` and `buildMatchReview(snapshot, matchId, config): MatchReviewViewModel`.

- [ ] **Step 1: Write window and identity tests first.**

Cover FX01/FX02 exactly, FX03 scope separation, FX04 sparse counts, FX06 unresolved discovery, FX09 duplicates, equal timestamps, and out-of-order arrival. Assert `current ∩ previous = ∅`, `A11–A20`/`A01–A10`, then `A12–A21`/`A02–A11`.

- [ ] **Step 2: Implement normalization, deduplication, stable sorting, and windows.**

Reject malformed participants, ambiguous roles, reversed timestamps, unsupported queues, and confirmed remakes with explicit reasons. Keep unresolved discovery from producing a definitive latest-ten claim. Never filter by result or timeline availability.

- [ ] **Step 3: Write arithmetic and missingness tests first.**

Assert FX14 medians 52 and 58, absolute change +6, MAD 2 and 2.5; FX05 leaves membership unchanged while reducing metric count; FX07 classifies only `< 600`; FX08 returns not-applicable ratios; AT25 uses percentage points; AT26 preserves 6/8; AT28 uses median of per-match ratios; AT29 rejects unspent gold as earned gold.

- [ ] **Step 4: Implement metrics with explicit states.**

Use no interpolation, no later anchor frame, no final-total substitute, and no zero fill for failed sources. Make `maxAgeSec` a required configured value for interpretation and return `insufficient-evidence` when absent. Keep role metric applicability explicit: lane economy for Top/Mid/Bot, jungle economy for Jungle, vision/death paths for Support.

- [ ] **Step 5: Write event and historical-reference tests first.**

Assert player deaths and major objectives are deduplicated, equal-time events retain stable order without causal prose, unknown attribution remains unknown, partial timelines are not complete negatives, and reviewing A15 excludes A15 and A16–A21.

- [ ] **Step 6: Implement events and historical references.**

Use stable event identity or a validated compound key. Format game-relative seconds independently from calendar time. `historicalReference` filters strictly older ordered matches and records member IDs.

- [ ] **Step 7: Write focus chronology tests first.**

Cover pre-start, in-progress-at-start, active-interval, paused-interval, resumed, wrong-scope, replacement, end, correction, and version-break cases. Assert a baseline remains unchanged after new matches and that two post-start matches do not become ten practiced matches.

- [ ] **Step 8: Implement focus lifecycle and analysis composition.**

Use active intervals `[activation, pauseOrEnd)`. Count a match by game-start time, require completed eligible metric data, preserve `baselineSnapshot`, and return `review-needed` on correction or compatibility break. Findings are deterministic, capped at three, deduplicated by family, and carry evidence/limitation/version fields.

- [ ] **Step 9: Run the complete domain suite.**

Run `npx vitest run tests/domain`; expected result is a passing deterministic foundation before any UI work.

## Task 4: Add registries, adapters, and typed server routes

**Files:**
- Create: `src/domain/registry.ts`, `src/demo/demo-adapter.ts`, `src/server/adapters/source.ts`, `src/server/adapters/riot.ts`, `src/server/view-model.ts`.
- Create: `app/api/demo/analysis/route.ts`, `app/api/demo/match/[matchId]/route.ts`, `app/api/live/analysis/route.ts`.
- Create: `tests/domain/registry.test.ts`, `tests/api/routes.test.ts`.
- Modify: `src/domain/analysis.ts`, `.env.example`, `docs/implementation/DECISIONS.md`, `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- `Registry = { metricDefinitions; ruleDefinitions; studyCards; configurationVersion }`.
- `RuleDefinition = { id: 'AR01'|'AR02'|...|'AR10'; status: 'disabled'|'demo-only'|'approved'; roles: Role[]; metricIds: string[]; evaluate(input): RuleOutcome; suppression: string[] }`.
- `SourceAdapter = { getSnapshot(request: AnalysisRequest): Promise<SourceResult> }`.
- `DemoAdapter.getSnapshot(request)` returns the same normalized shape as the live adapter with `provenance.mode = 'demo'`.

- [ ] **Step 1: Write registry-gate tests first.**

Assert unconfigured sample/change/recurrence/compatibility values suppress live personalized findings, draft SC01–SC08 cards are demo-only, descriptive valid metrics remain available, economy rules deduplicate, and no more than three findings/options are returned.

- [ ] **Step 2: Implement metric, rule, and study-card registries.**

Represent thresholds as optional configuration, not invented production constants. Give demo configuration an explicit `synthetic: true` marker. Include the exact limitations from SC01–SC08 and label generic cards separately from personalized demo suggestions.

- [ ] **Step 3: Write adapter and route tests.**

Test demo routes return deterministic view models with no raw source secrets, unknown scope yields a typed 400, unknown match yields a typed 404, and live route without credentials returns a truthful unavailable state rather than demo data.

- [ ] **Step 4: Implement the demo adapter and route handlers.**

Parse queue/role/match IDs with allowlists. Return only serialized player, scope, coverage, evidence, event, finding, provenance, and limitation fields. Do not expose raw API responses or environment variables.

- [ ] **Step 5: Implement the server-only Riot boundary without claiming validation.**

Read the API key only in `src/server/adapters/riot.ts`; use bounded request handling and honor `Retry-After` for 429 responses. Until field mappings are validated, return `source-unavailable`/`compatibility-restricted` for affected analysis instead of guessing DTO fields or silently using demo data.

- [ ] **Step 6: Run route and registry checks.**

Run `npx vitest run tests/domain/registry.test.ts tests/api/routes.test.ts` and record the live-source mapping as an open V01–V07 dependency.

## Task 5: Deliver the Overview, Match Review, and evidence journey

**Files:**
- Create: `app/layout.tsx`, `app/page.tsx`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, `app/globals.css`.
- Create: `src/components/StatusBanner.tsx`, `ScopeControls.tsx`, `CoverageSummary.tsx`, `FindingCard.tsx`, `EvidencePanel.tsx`, `EventList.tsx`, `MatchList.tsx`.
- Create: `tests/ui/overview.spec.ts`, `tests/ui/match-review.spec.ts`.
- Modify: `src/server/view-model.ts`, `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- Components consume serialized view models and callbacks; none imports a source adapter or performs metric calculations.
- `EventList` receives `{ events, filter, onFilterChange, completeness }` and exposes native filter buttons/selects.
- `EvidencePanel` receives an evidence object, returns focus to its invoking button on close, and exposes a text table for values.

- [ ] **Step 1: Write browser journey checks before UI implementation.**

The checks must open the demo entry, select a player/scope, verify the persistent “Demo / synthetic data” indicator, open Overview, open one finding’s evidence, filter “Your deaths” and “Major objectives,” open Match Review, and return to Overview without losing queue/role.

- [ ] **Step 2: Implement the shared shell and entry state.**

Use English headings and native controls. Show player, routing context, queue, role, current/reference coverage, freshness, completeness, and provenance in the shell. Include all five roles and both queues even when a scope is empty.

- [ ] **Step 3: Implement Overview.**

Render up to three distinct findings, actual metric denominators, active-focus scope notices, demo-only suggestion labels, recent matches, and honest empty/partial/stale/unresolved states. Do not fill empty finding slots with accusations or generated text.

- [ ] **Step 4: Implement Match Review and evidence.**

Render match result as context, historical references strictly before the match, metric states/reasons, rule and version information, limitations, supported events, and event filters. Keep death/objective rows chronological and never add causal language.

- [ ] **Step 5: Add accessibility and responsive behavior.**

Use semantic headings, keyboard-operable controls, visible focus, non-color-only status text, `aria-live` for loading/update messages, predictable dialog/drawer focus, and narrow-screen stacked layout. Verify the browser journey with keyboard actions.

- [ ] **Step 6: Run UI checks and production build.**

Run the available Playwright command plus `npm run typecheck`, `npm run lint`, and `npm run build`. Record unavailable browser tooling as pending manual verification rather than claiming it passed.

## Task 6: Add local focus persistence and Progress

**Files:**
- Create: `src/client/focus-store.ts`, `src/components/FocusPanel.tsx`, `src/components/StudyCard.tsx`, `app/progress/page.tsx`.
- Create: `tests/domain/focus-store.test.ts`, `tests/ui/progress.spec.ts`.
- Modify: `src/domain/analysis.ts`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- `FocusStore.load(learnerId: string): FocusRecord[]`.
- `FocusStore.save(learnerId: string, focus: FocusRecord): void`.
- `FocusStore.clear(learnerId: string): void`.
- `learnerId()` returns an anonymous browser-local key and never uses the inspected player ID as the learner owner.

- [ ] **Step 1: Write persistence and lifecycle UI tests.**

Assert opening evidence or a study card does not activate a focus, explicit “Start tracking this focus” freezes current baseline/membership, replacing a focus ends the old record, pause/resume changes intervals, end preserves history, wrong-scope matches do not count, and reset removes only local learner data.

- [ ] **Step 2: Implement the browser-local adapter.**

Use `localStorage` under one namespaced key containing a versioned JSON record. Treat malformed storage as empty with a visible local-storage limitation. Never store API keys or raw source payloads.

- [ ] **Step 3: Implement FocusPanel and StudyCard.**

Show focus name, queue/role, reason, baseline values/count/members, baseline status, the demo-only or generic label, study-card content, tracked measurement, limitation, and explicit lifecycle actions. A missing baseline says “Baseline not yet available,” never zero.

- [ ] **Step 4: Implement Progress.**

Show Recent form from current/previous windows separately from Since you selected this focus. Use the full post-selection set, not a ten-match cap. Include a text summary/table alongside any visual trend. Never call median an average or declare success/causality.

- [ ] **Step 5: Add reset and scope-isolation checks.**

Verify Solo/Duo Mid and Flex Support use distinct focus baselines, a display-name change does not alter scope ID, and browser reset does not change synthetic match data.

- [ ] **Step 6: Run focus and browser checks.**

Run `npx vitest run tests/domain/focus-store.test.ts tests/domain/focus.test.ts` and the available Progress browser spec. Record local-only persistence limitations in `STATUS.md` and AT72 evidence.

## Task 7: Complete feedback, source states, and safety disclosures

**Files:**
- Create: `src/components/FeedbackForm.tsx`, `src/components/SourceState.tsx`.
- Create: `app/api/feedback/route.ts`, `tests/api/feedback.test.ts`, `tests/ui/safety.spec.ts`.
- Modify: `src/domain/types.ts`, `src/server/view-model.ts`, `app/layout.tsx`, `docs/implementation/DECISIONS.md`, `docs/implementation/TRACEABILITY.md`.

**Interfaces:**
- `Feedback = { findingId: string; findingVersion: string; scopeId: string; category: 'wrong-role'|'wrong-value'|'bad-comparison'|'unclear-suggestion'; note?: string; createdAtMs: number }`.
- `POST /api/feedback` validates the allowlisted fields and returns an acknowledgement that it was saved locally for review; it never changes analytics.

- [ ] **Step 1: Write safety tests.**

Assert no rendered or serialized response contains `RIOT_API_KEY`, unapproved recommendation rules are absent in live mode, feedback includes finding/version/scope, and feedback cannot mutate a snapshot or focus baseline.

- [ ] **Step 2: Implement SourceState and limitations.**

Distinguish loading, empty history, partial timeline, unresolved discovery, stale snapshot, unavailable source, incompatible comparison, and review-needed focus. Keep the last coherent snapshot when an update fails.

- [ ] **Step 3: Implement local feedback.**

Validate category and bounded note length at the route boundary. Store no remote submission claim; display “Saved locally for review.”

- [ ] **Step 4: Exercise safety and excluded-feature checks.**

Search rendered copy/navigation for AI chat, builds, live coaching, peer ranks, MMR, grades, video, replay, payments, and unsupported modes. Keep excluded capabilities absent rather than disabled teasers.

## Task 8: Finish verification records and release handoff

**Files:**
- Modify: `AGENTS.md`, `docs/implementation/DECISIONS.md`, `docs/implementation/TRACEABILITY.md`, `docs/implementation/STATUS.md`.
- Create if tooling is available: `tests/ui/roles-and-queues.spec.ts`, `tests/ui/sparse-and-failure.spec.ts`.

**Interfaces:**
- Documentation names exact commands, actual outcomes, known defects, and open G01–G10/V01–V10 gates.
- Traceability entries distinguish automated unit/route/browser checks from manual UX/content/accessibility review, live-source validation, and external release approval.

- [ ] **Step 1: Run the complete local verification suite.**

Run, in order:

```text
npm run test:unit
npm run typecheck
npm run lint
npm run build
npx playwright test
```

Run role/queue/sparse checks for all five roles and both queues. If Playwright is unavailable, run the app manually with `npm run dev` and mark browser evidence as manual/pending.

- [ ] **Step 2: Perform a security and copy scan.**

Search tracked files and build output for secret names, raw credentials, generated coaching, causal blame, peer comparisons, MMR, grades, and excluded navigation. Confirm `.env.example` contains names only.

- [ ] **Step 3: Update traceability with exact evidence.**

Mark only executed checks as passed. Keep V01–V10, G01–G10, live Riot mapping, editorial review, accessibility audit, and public persistence approval open until their evidence exists.

- [ ] **Step 4: Update STATUS.md and AGENTS.md.**

Record how to install/run, how to enter demo mode, how local focus reset works, how credentials would be configured without exposure, exact test outcomes, failed or unavailable checks, disabled rules, and the next concrete task.

- [ ] **Step 5: Re-run the smallest relevant checks after documentation edits.**

Run `npm run test:unit` and `npm run typecheck`; report the final outcomes without claiming production readiness.

## Self-review checklist

- Scope and product limits map to Tasks 2–6; excluded features are explicitly guarded in Tasks 1, 4, 5, and 7.
- Analytical invariants map to Task 3 tests and pure functions; no UI task is allowed to own business calculations.
- Registry and source uncertainty map to Task 4 and remain suppressed outside demo mode.
- Focus chronology and local-only persistence map to Task 6; learner state remains separate from player identity.
- Accessibility, security, feedback, and honest states map to Tasks 5 and 7.
- Exact verification and release-gate reporting map to Task 8.
- No step relies on random data, a peer benchmark, a runtime model, or a hidden threshold.
- The repository has no Git metadata, so commit steps are intentionally omitted and no commit is claimed.
