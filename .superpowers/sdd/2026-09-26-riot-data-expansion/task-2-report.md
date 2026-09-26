# Task 2 — Professional match report

Branch: `feat/riot-data-expansion`
Base: `3fb1553`
Implementation commit: `75865d71bd7fb494cb26f80f83d249b9ad4d2a20`.

## Result

The overview now includes a compact Riot profile strip with profile icon, level, Solo/Duo and Flex ranks, leading champion masteries, and challenge summary. Match Review now presents match context, both five-player teams, a disclosed detailed scoreboard, team objective and ban summaries, filtered timeline counts and event context, and the replay availability/download action.

Missing optional values are labeled as unavailable. Profile, champion, item, summoner spell, and supported primary-rune art use Data Dragon; map and objective art use CommunityDragon. Asset failures retain readable text alternatives. Champion, item, and spell paths use the match-derived Data Dragon patch; rune paths follow the icon path returned by Data Dragon’s rune data.

## Changed files

- `src/components/designs/PersonalPanelDesign.tsx` — profile strip, match context and replay state/action.
- `src/components/designs/PersonalPanelDesign.module.css` — profile layout, detailed scoreboard and mobile stacked rows.
- `src/components/TeamComparison.tsx` — both rosters, team outcomes, objective/ban summaries and detailed statistics/assets.
- `src/components/EventList.tsx` — match-version champion art, filter counts and pressed state, map fallback.
- `src/components/GameArt.tsx` — match-derived Data Dragon URLs, supported rune/spell mappings and image text fallbacks.
- `src/components/MatchList.tsx` — pass each match’s asset version to its champion portrait.
- `src/domain/analysis.ts` — carry the existing match version through `MatchSummary` for its image asset; no analytical behavior changed.
- `src/demo/demo-adapter.ts`, `src/demo/fixtures.ts` — deterministic synthetic profile, team objective/ban, map, item, spell and rune examples.
- `tests/ui/design-personal-panel.spec.ts`, `tests/ui/match-review.spec.ts`, `tests/ui/overview.spec.ts` — profile, scoreboard, imagery, replay, filters, event details and responsive browser coverage.

`app/globals.css`, `next.config.ts`, `src/components/designs/types.ts`, and `src/components/CoachApp.tsx` needed no edits: existing global focus/reduced-motion rules, Data Dragon and CommunityDragon remote patterns, optional profile/review fields, and the focused match route already provide the required behavior.

## RED/GREEN evidence

- RED: after adding the focused browser assertions and before implementation, `npx playwright test tests/ui/design-personal-panel.spec.ts tests/ui/match-review.spec.ts tests/ui/overview.spec.ts` produced 6 failures and 7 passes. Five failures identified the new missing UI states (profile context, match report data, asset fallback, unavailable fields/replay, and mobile detail); the remaining failure was an intermittent pre-existing evidence-panel focus test, which passed on serial reruns without a product change.
- GREEN: the focused three-file suite passed all 13 tests serially.
- Full browser suite: `npx playwright test --workers=1` — 15 passed.
- Unit suite: `npm run test:unit` — 15 files, 78 tests passed.
- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run build` — passed on Next.js 16.3.5.
- `git diff --check` — passed.
- Responsive check: Chromium at 390px across landing, overview, match review, and progress; expanded event and scoreboard states fit without horizontal page overflow.

## Screenshots

- [Overview profile and concise summary](/tmp/lol-coach-task2-overview.png)
- [Desktop match report with expanded scoreboard and event context](/tmp/lol-coach-task2-match-report.png)
- [390px stacked detailed scoreboard](/tmp/lol-coach-task2-mobile.png)

The screenshots are local verification artifacts in `/tmp`, not repository assets.

## Self-review

- Kept `AnalysisViewModel` and `MatchReviewViewModel` semantics intact; the only view-model surface addition carries `MatchRecord.version` through an existing `MatchSummary`.
- Used observed `TeamRecord.win` when available; missing objective, ban, gold, CS, damage, vision, item, spell, rune, and replay data remain visibly unavailable instead of being shown as zero.
- Kept the overview profile summary compact. The match detail table is a native disclosure and semantic table; at mobile width each cell includes its field label. Native filters and disclosures remain keyboard operable with existing focus styling.
- Replay is only a secure `.rofl` link with a download/open action; there is no playback surface.
- No new dependencies, component library, analytical rules, peer comparisons, grades, or coaching behavior were added.
- Existing image host configuration was reused. CommunityDragon remains limited to map/objective art.

## Concerns

- Profile, rank, mastery, challenges, replay, and match-detail availability still depends on Riot’s optional upstream responses. The UI preserves unavailable states; demo profile values are synthetic and shown under the existing demo source label.
- Future or unknown primary-rune IDs use the numeric text fallback until their Data Dragon icon mapping is added. External asset failures use the readable fallbacks covered by browser tests.
- Screenshots and test runs use a mocked `16.18.1` match version for stable asset assertions; live images follow the version on each returned match.

## Fix round 1 — 2026-09-27

- Mobile scoreboard values now have explicit label and value elements, a visible 10px column gap, and retain the table’s scoped column headers. The 390px browser assertion checks the nodes, computed layout and header semantics.
- Observed numeric bans resolve through the versioned Turkish Data Dragon champion index and use existing `ChampionPortrait` art. While names load the numeric ID remains visible; failed lookups show `Bilinmeyen şampiyon (ID …)`. No dependency was added.
- K/D/A completeness is computed once and reused by the score and its unavailable label.
- The missing-data browser case opens the detailed scoreboard and verifies absent lane CS and champion damage remain “Kullanılamıyor.”

### Fix-round RED/GREEN evidence

- RED: against `089d49d`, the new mobile assertion found no explicit label element and the ban assertion found no champion name; entries still rendered as numeric IDs. The detailed missing-data assertions passed after scoping each check to one row, confirming existing unavailable values were correct and only coverage was missing.
- GREEN: focused `npx playwright test tests/ui/match-review.spec.ts tests/ui/design-personal-panel.spec.ts --workers=1` — 9 passed.
- Full serial browser suite: `npx playwright test --workers=1` — 15 passed.
- `npm run test:unit` — 15 files, 78 tests passed; `npm run typecheck`, `npm run lint`, and `npm run build` — passed.
- `git diff --check` — passed.
- Refreshed 390px scoreboard screenshot: [/tmp/lol-coach-task2-mobile.png](/tmp/lol-coach-task2-mobile.png).

### Fix-round concern

- Ban names depend on the match-version Data Dragon champion index being reachable. If it is missing or omits an ID, the UI keeps the numeric ID in an explicit unknown-champion fallback.
