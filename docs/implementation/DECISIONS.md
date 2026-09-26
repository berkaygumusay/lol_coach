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
- Match-V5 discovery requests up to 100 queue-filtered IDs and inspects source matches until the current and previous role-scoped windows can be filled; this prevents the first 20 queue matches from being mistaken for the last 10 role matches.
- Live snapshots use a 60-second process-local cache and per-host rate-limit cooldown. This is sufficient for the local build; a shared cache is a production scaling dependency.
- The workspace is not a Git repository; no branch, commit, push, or worktree claim is made.

## Open validation dependencies

- TR1 real-key Riot access and the basic field mapping are verified; role/remake semantics, frame/event completeness, supported history, and source coverage remain V01–V07 gates. Deterministic adapter fixtures cover the current mapping contract.
- Metric thresholds, recurrence, compatibility groups, and editorial approval remain unvalidated. Live personalized rules stay suppressed.
- Public persistence, accessibility review, Riot access/policy review, and production release evidence remain open.
- Playwright browser automation is pending because the installed test package has no local Chromium executable; manual localhost checks and HTTP smoke checks passed.
