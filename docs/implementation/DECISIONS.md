# Implementation decisions

## 2026-09-20

- Selected Next.js App Router with TypeScript and route handlers for one local application and one server-side boundary.
- Node `22.22.3` is available. Next.js official installation guidance requires Node `20.9+`; this runtime satisfies it.
- Initial package versions are Next `16.3.5`, React `19.3.0`, TypeScript `6.0.3`, Vitest `5.0.1`, Playwright `1.63.0`, ESLint `9.39.5`, and `eslint-config-next` `16.3.5`, resolved on 2026-09-20.
- Next 16 uses the standalone `eslint` command, so the project script is `eslint .` rather than the removed `next lint` command.
- Browser-local `localStorage` is the development persistence adapter. It is explicitly device/browser limited and does not provide account ownership, authentication, or cross-device continuity.
- Focus records use `lol-coach:focus:v1`; feedback uses `lol-coach:feedback:v1`; the anonymous learner key is separate from the inspected Riot display identity.
- Feedback is validated by `/api/feedback` and then stored in browser localStorage for review; the route does not mutate snapshots, focus baselines, or remote records.
- Source state is shown in the shell and affected views use explicit loading, partial, stale, unresolved, and unavailable language instead of stronger conclusions.
- Synthetic demo rules are marked demo-only and use explicit synthetic provenance. They do not approve live recommendations.
- The live adapter resolves Riot ID through Account-V1, validates the platform through Summoner-V4, loads ranked history through Match-V5 `/ids`, and normalizes timeline frames/events. TR1 uses `tr1` platform routing and `europe` regional routing; live personalized rules remain disabled until the remaining real-source validation is complete.
- Live analysis and match-review routes convert unexpected source exceptions to a generic HTTP 503 response; they do not echo exception text that could contain credentials or source payloads. Route tests cover these failures and normalized detail serialization.
- Match-V5 discovery requests up to 100 queue-filtered IDs and inspects source matches until the current and previous role-scoped windows can be filled; this prevents the first 20 queue matches from being mistaken for the last 10 role matches.
- Live snapshots use a 60-second process-local cache and per-host rate-limit cooldown. This is sufficient for the local build; a shared cache is a production scaling dependency.
- The assigned feature worktree is Git-enabled; task commits are local. No push or merge is implied.

## Open validation dependencies

- On 2026-09-27, a live Ranked Flex/mid TR1 overview smoke returned HTTP 200 with 10 current and 11 eligible matches; ranks (2) and masteries (5) were observed, while challenges were unavailable. The focused detail request returned HTTP 503 due to Riot rate limiting, so participant/timeline/replay families were not verified by this smoke. This does not close V01–V07; deterministic adapter fixtures cover the current mapping contract.
- Metric thresholds, recurrence, compatibility groups, and editorial approval remain unvalidated. Live personalized rules stay suppressed.
- Public persistence, accessibility review, Riot access/policy review, and production release evidence remain open.
- Serial Playwright browser automation is available and passed 15 Chromium tests on 2026-09-27; formal accessibility review remains open.
