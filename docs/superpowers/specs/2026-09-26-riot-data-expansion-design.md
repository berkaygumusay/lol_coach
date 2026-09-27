# Riot data expansion design

Status: implemented in the integrated feature baseline; external validation gates remain open
Date: 2026-09-26
Baseline: `docs/LoL_V1_Complete_Planning_Report.md`

Checkpoint: `32a7088`, reviewed 2026-09-27. [STATUS](../../implementation/STATUS.md) separates this baseline from the uncommitted rate-limit fix; [ROADMAP](../../implementation/ROADMAP.md) owns remaining work. Focused detail has a separate payload contract, but its current source operation still depends on `getSnapshot`; do not infer independent fetching from the design intent below. Asset version/coverage and external gates are not fully validated.

## Goal

Turn the single Revolut/Kişisel Panel presentation into a complete but readable Riot match-inspection experience. Keep the existing ten-versus-ten analytical model intact while exposing substantially more of the official data available for one player and one selected ranked Flex or Solo/Duo match.

## Product shape

The overview remains concise. Profile context shows the resolved Riot ID, profile icon and level, Solo/Duo and Flex rank entries, selected top champion masteries, and a small challenges summary when those endpoints return valid data. These fields confirm identity and context; they do not become peer benchmarks, grades, or coaching rules.

Opening one match loads a richer detail contract instead of expanding every overview row into a large payload. The match page uses progressive disclosure:

1. Match identity, result, patch, duration, map and data-completeness status.
2. Both teams with all ten participants, champion art, Riot IDs, role, K/D/A, CS, gold, damage, vision, items, summoner spells and primary rune when available.
3. Team objective totals and bans, with explicit unavailable labels for omitted fields.
4. A complete supported event timeline with filters and expandable event-time context.
5. Official replay availability as a `.rofl` download/open action when Riot returns a replay URL. This is not a video player or reconstructed replay.

## Data contracts

Keep `AnalysisSnapshot` as the compact overview source and add detail-rich fields to a separately loaded match review. The source adapter exposes one focused detail operation so overview does not serialize full timelines for twenty matches.

Profile data is optional and stateful. Rank, mastery, challenges and replay failures do not invalidate otherwise valid match analysis. Each family is either observed or carries a truthful reason for being unavailable.

Participant detail includes separate lane and jungle CS, total earned gold, current gold only when explicitly named, champion damage, team damage share inputs, vision, items, spells and runes. An absent optional Riot field remains absent; only fields whose omission contract is validated may become an implicit zero.

Team detail preserves the source team ID, win state, bans and objective counts. Objective events distinguish the acting team from the team whose structure was destroyed. Building `teamId` is not presented as the capturing team without validated transformation.

Timeline support covers champion kills, special kills, elite monsters, buildings, turret plates, dragon soul, item purchases/sales/destruction/undo, wards, level-ups, skill-ups and game end. Unknown event types may be retained as neutral supported records only when they have a safe title and source fields; they never receive invented meaning. Each event may include position, actors, item/objective metadata and the nearest same-or-earlier frame context. Equal timestamps preserve source order and do not imply causality.

## Asset policy

Use official game imagery where a stable identifier exists: Data Dragon for champions, items, summoner spells, runes and profile icons; CommunityDragon only for map/objective assets that Data Dragon does not provide. Derive the Data Dragon patch from match/profile context instead of one hardcoded global patch. Every image has a text fallback and accessible alternative.

## Analytical and safety invariants

- Current and previous windows stay disjoint newest-up-to-10 and immediately-preceding-up-to-10.
- Match review references only matches before the reviewed match.
- Missing data never backfills a window or becomes an unqualified zero.
- The early boundary remains strict: exactly 600 seconds is not before ten minutes.
- `totalGold` in a timeline is labeled total gold, never earned gold.
- Final CS names and preserves lane/minion and jungle components.
- Focus baselines remain immutable and use game-start time plus active intervals.
- Live personalized rules stay disabled until their source, threshold, compatibility and content gates are approved.
- No MMR, peer-rank comparison, composite grade, blame, live coaching, build advice, generated narrative or causal claim is added.

## Accessibility and responsive behavior

The ten-player scoreboard is a semantic list/table with a stacked mobile representation, not an unreadable compressed grid. Detail disclosures are keyboard operable and retain visible focus. Images supplement labels rather than replacing them. Timeline filters expose counts, empty and partial states differ, and expanded event details remain readable without the map.

## Verification

Tests must prove source normalization before UI work: missing-versus-zero behavior, gold/CS naming, objective attribution, optional profile families, replay availability, all supported event families and at-or-before frame context. Route tests prove compact overview and rich detail stay separate. Browser tests prove profile, both teams, objectives, event filters/details, imagery fallbacks, replay state, keyboard operation and 390px layout. The full unit/type/lint/build/Playwright suite remains required before merge.
