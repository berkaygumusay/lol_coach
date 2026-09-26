# Riot Data Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development to implement this plan task-by-task. Every implementation and review agent uses `gpt-6-luna`, receives a League of Legends champion alias, writes tests before implementation, commits its task, and does not spawn subagents.

**Goal:** Expose the useful official Riot profile and one-match data already available to the product through a professional, progressively disclosed Revolut match report without weakening existing analytical invariants.

**Architecture:** Keep overview payloads compact. Extend the server source boundary with optional profile context and a focused rich-match operation. Normalize Riot payloads into typed participant/team/event records before rendering. The client continues to consume serialized view models and contains no Riot credential or analytical calculation.

**Tech Stack:** Next.js 16 App Router, React 19, strict TypeScript, plain CSS, Vitest and Playwright. Reuse existing components and dependencies; add no UI/data library.

**Spec:** `docs/superpowers/specs/2026-09-26-riot-data-expansion-design.md`

## Global constraints

- Preserve every invariant in `AGENTS.md` and the planning report.
- Test first and observe the intended failure before implementation.
- Use `apply_patch` for edits and keep changes minimal.
- Keep `.env.local` and API credentials untracked and absent from reports.
- Treat optional endpoint failure as partial data, not a failed match analysis.
- Use Turkish player-facing copy and accessible text fallbacks.
- Do not add replay playback, MMR, grades, peer benchmarks, build advice, runtime AI or personalized live rules.

## Task 1 — Normalize the complete useful Riot contracts

**Champion implementer:** Orianna  
**Champion reviewer:** Leona

**Files:** `src/domain/types.ts`, `src/server/adapters/source.ts`, `src/server/adapters/riot.ts`, `src/domain/events.ts`, `src/domain/analysis.ts`, `tests/server/riot.test.ts`, `tests/domain/events.test.ts`, `tests/domain/contracts.test.ts`.

- [ ] Add failing tests for optional profile/rank/mastery/challenge/replay families; detailed participants, teams, bans and objectives; lane+jungle CS; items/spells/runes; full supported timeline event families; event-time frame context; correct actor/target team semantics; and missing numeric fields staying missing.
- [ ] Split the adapter into compact `getSnapshot` and focused `getMatchDetail` behavior while reusing existing request, cooldown and cache logic.
- [ ] Normalize the fields above with explicit availability. Rename timeline `totalGold` semantics and preserve final CS components.
- [ ] Build compact overview and rich `MatchReviewViewModel` contracts without sending full detail for every overview match.
- [ ] Run focused domain/server tests, then the full unit suite, typecheck and lint.
- [ ] Commit with a focused message and write `/tmp/lol-coach-oriana-report.md` including RED/GREEN evidence and residual limits.

## Task 2 — Build the professional Revolut match report

**Champion implementer:** Senna  
**Champion reviewer:** Braum

**Files:** `src/components/designs/PersonalPanelDesign.tsx`, `src/components/designs/PersonalPanelDesign.module.css`, `src/components/designs/types.ts`, `src/components/CoachApp.tsx`, `src/components/TeamComparison.tsx`, `src/components/EventList.tsx`, `src/components/GameArt.tsx`, `app/globals.css`, `next.config.ts`, `tests/ui/design-personal-panel.spec.ts`, `tests/ui/match-review.spec.ts`, `tests/ui/overview.spec.ts`.

- [ ] Add failing browser/component-facing tests for profile/rank/mastery context, both five-player teams, detailed scoreboard disclosure, team objectives/bans, all timeline filters, event details and map context, official game imagery/fallbacks, replay availability and 390px layout.
- [ ] Add a compact profile strip to overview and a layered match report: match header, two-team scoreboard, objective/bans summary, complete timeline and replay state.
- [ ] Use Data Dragon images for champions, profile icon, items, spells and runes with match-derived version and text fallbacks. Keep CommunityDragon only for map/objective assets.
- [ ] Keep native controls, keyboard operation, non-color labels and mobile stacking. Avoid new abstractions or dependencies.
- [ ] Run focused Playwright tests, the full unit suite, typecheck, lint and build.
- [ ] Commit and write `/tmp/lol-coach-senna-report.md` with screenshots/checks and known source limitations.

## Task 3 — Integration, live smoke and release record

**Champion implementer:** Caitlyn  
**Champion reviewer:** Karma

**Files:** `tests/api/routes.test.ts`, `tests/ui/safety.spec.ts`, `docs/implementation/DECISIONS.md`, `docs/implementation/TRACEABILITY.md`, `docs/implementation/STATUS.md`, `AGENTS.md` only where current behavior requires it.

- [ ] Add or update route tests proving overview remains compact, match review returns rich detail, failures are truthful, and no credential/raw payload is serialized.
- [ ] Exercise live Ranked Flex with the configured test Riot ID when the development key is valid; record endpoint-family availability without storing response secrets or raw personal payloads.
- [ ] Run secret/copy/excluded-feature scans and the complete unit, typecheck, lint, build and serial Playwright suite.
- [ ] Update status and traceability with only executed evidence; keep external policy, accessibility, editorial and personalized-rule gates open.
- [ ] Commit and write `/tmp/lol-coach-caitlyn-report.md`.

## Final review and integration

**Champion final reviewer:** Galio

- [ ] Review the full branch against this plan, the design spec and `AGENTS.md`; report Critical/Important/Minor findings.
- [ ] Resolve Critical/Important findings with the responsible implementer and re-review.
- [ ] Independently rerun the complete verification suite and inspect the browser result.
- [ ] Merge the verified feature branch into `main`, push the private repository, and verify local/remote SHA equality.

