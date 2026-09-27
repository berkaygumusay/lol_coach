# League Coach V1

## Specification

Start at `docs/README.md`, then read `docs/implementation/STATUS.md`, `ROADMAP.md`, and `WORKFLOW.md`. Use `ARCHITECTURE.md` for the actual source/data flow and `DECISIONS.md` for approved changes from the original baseline. Read `docs/LoL_V1_Complete_Planning_Report.md` before changing analytical behavior. Dated files under `docs/superpowers/` are task snapshots, not automatically active instructions; the 2026-09-20 plan is historical. The current Riot expansion contract is `docs/superpowers/specs/2026-09-26-riot-data-expansion-design.md`.

Update STATUS, ROADMAP, and the dated `docs/journal/` entry when handing off a task; update architecture, decisions, and traceability when affected. Record the checkout/revision and distinguish previous test evidence from newly executed checks. Never put credentials or raw personal Riot payloads in docs.

## Critical invariants

- Scope is resolved player identity + routing context + queue + normalized role + optional champion filter.
- Current/previous windows are disjoint newest up to 10 and immediately preceding up to 10 eligible matches.
- Metric missingness never backfills a window or becomes an unqualified zero.
- The 600-second boundary is strict: exactly 600 seconds is not before ten minutes.
- Historical match references contain only matches before the reviewed match.
- Focus baselines are immutable; Since-start uses game-start time and active intervals.
- Live personalized rules remain disabled until their source, threshold, compatibility, and content validation exists.

## Commands

```text
npm install
npm run dev
npm run test:unit
npm run typecheck
npm run lint
npm run build
npx playwright test
```

The repository is Git-enabled. Preserve dirty user changes and use an isolated worktree when requested. A new worktree does not include uncommitted main-checkout changes or local secrets. Commit locally when the task requests it, and push only when explicitly requested. Use `npm run dev -- --port 3100` for the usual local URL, or another free port for an isolated server; Playwright must target that checkout's server (see WORKFLOW).

## Demo and safety boundaries

- Open `/` for search or the explicitly labeled deterministic demo. Queue, role, and optional champion controls preserve scope in Overview, Match Review, and Progress links. The player-facing UI is Turkish; only Kişisel Panel/Revolut remains.
- “Reset local focus history” clears only browser-local focus records. Feedback is also browser-local and is acknowledged as “Saved locally for review.”
- `RIOT_API_KEY` is read only by the server-side live adapter. Live routes may return validated descriptive data with explicit limitations; affected failures return sanitized unavailable states and never substitute demo data, including when a source call throws. Unapproved personalized live rules remain disabled.
- Runtime analysis uses deterministic calculations and prepared content. There is no runtime AI, peer benchmark, hidden MMR, grade, live coaching, replay/video playback or analysis, or build advice. Static event maps, recorded items/spells/runes, and optional `.rofl` availability are descriptive features, not those excluded capabilities.

See `docs/implementation/STATUS.md` for the latest verification record and open external gates.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
