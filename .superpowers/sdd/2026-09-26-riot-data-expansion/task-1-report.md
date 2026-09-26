# Task 1 implementation report

Date: 2026-09-26  
Branch: `feat/riot-data-expansion`

## Summary

Expanded Riot normalization for optional player profile data, focused match details, participant/team statistics, loadouts, timeline events, and replay availability. Snapshot responses remain compact; Match Review obtains focused details independently. Missing source numbers remain missing, timeline gold is represented as `totalGold`, and building destruction distinguishes actor team from target team. Demo routing follows the focused-detail contract without claiming replay availability.

## Changed files

- `src/domain/types.ts` — availability and profile/detail/replay/timeline/team contracts.
- `src/server/adapters/source.ts` — focused match-detail adapter contract.
- `src/server/adapters/riot.ts` — defensive normalization, focused cached detail retrieval, replay-link validation, optional profile requests, compact timeline overview, and full supported event normalization.
- `src/domain/events.ts` — safely displays normalized event titles.
- `src/domain/analysis.ts` — compact overview and rich review view models.
- `src/domain/metrics.ts` — consumes `totalGold` and preserves missing evidence.
- `src/demo/demo-adapter.ts`, `src/demo/fixtures.ts` — demo detail contract and corrected timeline/CS fields.
- `src/components/TeamComparison.tsx` — renders missing values as unavailable rather than zero.
- `app/api/demo/match/[matchId]/route.ts`, `app/api/live/match/[matchId]/route.ts` — fetch focused details for match review.
- `tests/server/riot.test.ts`, `tests/domain/events.test.ts`, `tests/domain/metrics.test.ts`, `tests/api/routes.test.ts` — focused adapter, domain, and route coverage.

## TDD evidence

RED command: `npm run test:unit -- tests/server/riot.test.ts`

Expected initial failure: 3 tests failed on the missing profile fields, absent `getMatchDetail` implementation, and overview responses still carrying full participant detail. This established the missing contract behavior before implementation.

## GREEN verification

- `npm run test:unit -- tests/server/riot.test.ts tests/domain/events.test.ts tests/domain/contracts.test.ts tests/domain/metrics.test.ts tests/domain/analysis.test.ts tests/api/routes.test.ts` — 6 files, 37 tests passed.
- `npm run test:unit` — 15 files, 75 tests passed.
- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run build` — passed; production routes generated.
- `npx playwright test` — 11 browser tests passed.
- `git diff --check` — passed.

## Self-review

- Overview match records contain only the player’s compact evidence; focused detail supplies the roster, teams, objectives, loadouts, and richer timeline only to Match Review.
- Optional numbers stay absent when Riot omits them; derived team totals are not manufactured from partial inputs.
- `totalGold` is not labeled earned gold. Building events preserve actor and destroyed-team semantics separately.
- Existing analysis-window, historical-reference, strict ten-minute boundary, and live personalized-rule suppression behavior is unchanged.
- Replay handling reports only a defensively normalized Riot `.rofl` availability URL; it does not implement playback.
- No new dependencies or speculative shared abstractions were introduced.

## Concerns and residual limits

- Live Riot source mappings and role semantics still require the project’s external validation gates before personalized rules can be enabled; live personalized-rule suppression remains intact.
- Replay endpoint availability and URL shape depend on Riot’s account/region response. The adapter tolerates absent or malformed replay entries by reporting unavailable.
- Browser verification emitted existing environment/scroll-behavior warnings; all 11 tests passed.

## Commits

Implementation: `e5b4f82` (`feat: normalize focused Riot match details`).

Report: committed separately after implementation as required by the task handoff.

## Review fix round 1 — Leona

Review findings addressed:

- Non-jungle early farm now reads `laneCs` only; jungle continues to read `jungleCs`. A regression fixture with lane CS 22 and jungle CS 13 verifies the result is 22, not combined CS 35.
- Successful but empty challenge summaries now normalize as unavailable instead of observed.
- Added adapter coverage rejecting malformed and non-HTTPS replay URLs; both normalize unavailable without a replay URL.

TDD evidence:

- RED: `npm run test:unit -- tests/domain/metrics.test.ts tests/server/riot.test.ts` — 2 failures/18 passes. The new farm assertion received 35 instead of 22; empty challenges were `observed` instead of `unavailable`. The malformed and HTTP replay rejection cases passed against the existing validation behavior and now guard those branches.
- GREEN focused: `npm run test:unit -- tests/domain/metrics.test.ts tests/server/riot.test.ts` — 2 files, 20 tests passed.
- GREEN full: `npm run test:unit` — 15 files, 78 tests passed.
- `npm run typecheck` — passed.
- `npm run lint` — passed.

Fix commit: `e52ce9635765d7199dd542b61d76f23219529981` (`fix: address Riot normalization review findings`).
