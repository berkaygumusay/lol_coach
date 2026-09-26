# Implementation traceability

Status values: `planned`, `implemented`, `automated`, `manual-pending`, `external-pending`, `suppressed`.

## Product requirements

| IDs | Status | Evidence | Location |
|---|---|---|---|
| FR01–FR04 | automated | Scope/identity contracts plus manual queue/role scope check | `src/domain/scope.ts`, `tests/domain/contracts.test.ts`, `tests/ui` |
| FR05–FR08 | automated | Eligibility, missingness, deduplication, route/source-state checks | `src/domain/eligibility.ts`, `tests/domain/eligibility.test.ts`, `tests/api/routes.test.ts` |
| FR09–FR12 | automated | Window/analysis tests and manual Overview journey | `src/domain/analysis.ts`, `tests/domain/analysis.test.ts`, `tests/ui/overview.spec.ts` |
| FR13–FR17 | automated | Match Review, historical reference, event and filter checks | `src/domain/events.ts`, `tests/domain/events.test.ts`, `tests/ui/match-review.spec.ts` |
| FR18–FR21 | automated | Demo/live registry gates, prepared cards, typed adapters/routes | `src/domain/registry.ts`, `tests/domain/registry.test.ts`, `tests/api/routes.test.ts` |
| FR22–FR26 | automated | Focus lifecycle/store tests and manual Progress lifecycle/scope isolation | `src/domain/focus.ts`, `src/client/focus-store.ts`, `tests/domain/focus*.test.ts`, `tests/ui/progress.spec.ts` |
| FR27–FR30 | implemented | Feedback route/form, explicit limitations, safety scan; full accessibility audit remains open | `app/api/feedback/route.ts`, `src/components/FeedbackForm.tsx`, `src/components/EvidencePanel.tsx` |

## Analytical, content, and acceptance IDs

| IDs | Status | Evidence | Location |
|---|---|---|---|
| M01–M02, M04, M07–M08, M10 | automated | Median/MAD, anchor, missingness, boundary, ratio, and denominator tests | `src/domain/metrics.ts`, `tests/domain/metrics.test.ts` |
| M03, M05–M06, M09, M11 | implemented | Role-aware prepared cards, context fields, and supported event presentation; source validation remains open | `src/domain/registry.ts`, `src/components/StudyCard.tsx`, `src/components/EventList.tsx` |
| AR01–AR10 | automated | Versioned registry, demo-only status, suppression, family deduplication, and cap checks | `src/domain/registry.ts`, `tests/domain/registry.test.ts` |
| SC01–SC08 | automated | Eight prepared cards, demo-only status, generic labeling, and manual card journey | `src/domain/registry.ts`, `src/components/StudyCard.tsx`, `tests/domain/registry.test.ts` |
| FX01–FX15 | automated | Complete deterministic fixture catalog and targeted expectations | `src/demo/fixtures.ts`, `tests/domain/fixtures.test.ts` |
| AT01–AT63 | automated | Domain/API suites plus manual Overview, Match Review, Progress, and scope journeys | `tests/domain`, `tests/api`, `tests/ui` |
| AT64–AT71 | manual-pending | Keyboard, content, and release/accessibility review is not a substitute for external approval | `docs/implementation/STATUS.md` |
| AT72 | automated | Local focus store tests and manual local-only disclosure/reset journey | `src/client/focus-store.ts`, `tests/domain/focus-store.test.ts` |
| AT73–AT76 | implemented | Feedback/safety boundaries and excluded-feature scan; browser automation pending | `app/api/feedback/route.ts`, `tests/api/feedback.test.ts`, `tests/ui/safety.spec.ts` |
| G01–G10 | external-pending | Release-gate record | `docs/implementation/STATUS.md` |
| V01–V10 | external-pending | Source/content/operational validation record | `docs/implementation/DECISIONS.md` |
| DF01–DF08 | suppressed | Deferred by product specification | `docs/LoL_V1_Complete_Planning_Report.md` |

## Current checkpoint

The local deterministic demo and server-side Riot ingestion path are implemented and verified through unit/API/build/manual HTTP and browser checks. Basic TR1 real-key source access is verified; editorial approval, public persistence, formal accessibility review, and release gates remain deliberately open.
