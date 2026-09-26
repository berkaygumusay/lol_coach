# Implementation status

## Current checkpoint

- Tasks 1–9 plus the server-side Riot ingestion path are implemented as a local, demo-first V1 surface with one Kişisel Panel/Revolut presentation design.
- The Riot data expansion is verified on `feat/riot-data-expansion` and ready to merge into the private repository's `main` branch.
- Demo entry: `/`; scope controls cover Ranked Solo/Duo and Ranked Flex across all five roles.
- Live ingestion is configured locally; the latest TR1 Ranked Flex/mid overview smoke passed, while its focused detail request was rate-limited. Live personalized rules remain disabled until the remaining V01–V10 source and validation gates are closed.

## Delivered

- Deterministic FX01–FX15 fixtures, scope isolation, stable deduplication, rolling windows, historical references, explicit metric states, event filters, and focus chronology.
- Versioned demo-only rules/content registry; live rules are disabled and never fall back to demo data.
- Overview, Match Review, evidence inspection, keyboard focus return, Progress, local focus lifecycle, and local feedback review form.
- Server-only Riot adapter covering Riot ID, Account-V1, Summoner-V4, Match-V5, timeline normalization, rate-limit cooldowns, a 60-second process-local cache, and truthful unavailable responses without credential serialization.
- Live analysis and match-review routes plus a UI switch between demo and live source modes; demo data is never used as a live fallback.
- Unexpected live snapshot-source exceptions return a generic HTTP 503 without echoing exception text; live data is never replaced with demo data.
- Profile context covers level/icon, Solo/Duo and Flex ranks, champion masteries, and challenge availability; focused match detail adds both teams, loadouts, objectives, bans, supported timeline families, event-time context, and truthful replay availability.
- Browser-local focus/feedback storage is namespaced and does not claim accounts, authentication, or cross-device continuity.
- The Kişisel Panel/Revolut design presents the shared analysis, match, focus, and navigation state. Missing, invalid, and repeated design query values resolve to this design; internal links may preserve `design=revolut`.

## Verification log

| Check | Result | Evidence |
|---|---|---|
| Route tests | passed | 12 tests; compact overview, rich detail, truthful unavailable state, sanitized source exceptions, and no credential/raw payload serialization |
| `npm run test:unit` | passed | 15 files, 85 tests |
| `npm run typecheck` | passed | No TypeScript errors |
| `npm run lint` | passed | ESLint clean |
| `npm run build` | passed | Next 16.3.5 production build; all app/API routes generated |
| `npx playwright test --workers=1` | passed | All 20 Chromium tests passed serially |
| Live TR1 Ranked Flex/mid overview smoke | partial | HTTP 200, live mode, 10 current / 11 eligible matches; ranks 2 and masteries 5 observed; challenges unavailable |
| Live focused match detail smoke | rate-limited | HTTP 503; adapter reported Riot API cooldown, so participant, timeline, and replay families remain unverified by this live smoke |
| Tracked/build credential scan | passed | Tracked files and `.next` build output were scanned; the scan output listed filenames only and contained no credential-pattern matches |
| Excluded-feature copy scan | passed | No matches in `app` or `src/components`; specs, tests, and docs were excluded because they discuss these exclusions |

## Open gates

- V01–V10: Role/remake semantics, compatibility, thresholds, content approval, and operational validation remain open; the overview smoke does not validate participant/timeline/replay detail due to rate limiting. Deterministic adapter fixtures cover the current mapping contract.
- G01–G10: scope fidelity, accessibility audit, source access/policy review, persistence approval, and release readiness remain open.
- External Riot policy/production access, accessibility audit, editorial approval, persistence approval, personalized-rule validation, and release readiness remain open.

## Local run

```text
npm install
npm run dev
```

Open `http://localhost:3100` for the current local run. Focus history can be cleared with “Reset local focus history”; feedback is saved only in the browser under its local namespace.

## Next concrete task

Complete the remaining external Riot/content/accessibility/release gates before enabling live personalized rules.
