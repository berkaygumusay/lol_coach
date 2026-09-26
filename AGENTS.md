# League Coach V1

## Specification

Read `docs/LoL_V1_Complete_Planning_Report.md` before changing analytical behavior. The implementation design is in `docs/superpowers/specs/2026-09-20-lol-v1-design.md`; the active plan is in `docs/superpowers/plans/2026-09-20-lol-v1-implementation.md`.

## Critical invariants

- Scope is resolved player identity + routing context + queue + normalized role.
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

The primary checkout may not have Git metadata; use an assigned feature worktree for version-control tasks. Commit locally when the task requests it, and push only when explicitly requested.

## Demo and safety boundaries

- Open `/` for the deterministic synthetic profile. Change queue and role with the native controls; the scope is preserved in Overview, Match Review, and Progress links.
- “Reset local focus history” clears only browser-local focus records. Feedback is also browser-local and is acknowledged as “Saved locally for review.”
- `RIOT_API_KEY` is read only by the server-side live adapter. Until source mappings and validation gates are closed, live routes return sanitized unavailable states and never substitute demo data, including when a source call throws.
- Runtime analysis uses deterministic calculations and prepared English content. There is no runtime AI, peer benchmark, hidden MMR, grade, live coaching, replay, video, or build feature.

See `docs/implementation/STATUS.md` for the latest verification record and open external gates.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
