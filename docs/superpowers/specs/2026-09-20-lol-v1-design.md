# League of Legends V1 implementation design

Status: historical initial implementation design; superseded in the stated product/presentation details
Date: 2026-09-20
Specification: `docs/LoL_V1_Complete_Planning_Report.md`

Current behavior: [STATUS](../../implementation/STATUS.md), [DECISIONS](../../implementation/DECISIONS.md), [ARCHITECTURE](../../implementation/ARCHITECTURE.md). The original body below is preserved; English-only, absent Git/live verification, and broad map/rune/replay exclusions are historical and must not override the later approved descriptive features. Analytical invariants remain in force.

## Goal

Build a local, English-language V1 web application that lets a player use deterministic synthetic match data to review a scoped match history, inspect evidence, choose an explicitly labeled focus, read prepared study content, and inspect progress. The application must remain honest about missing data, unvalidated interpretations, local-only persistence, and the absence of live Riot verification.

The implementation preserves the report identifiers and treats Report 1 as product scope, Report 2 as analytical authority, Report 3 as UX/content authority, and Report 4 as verification/release authority.

## Scope boundaries

Included:

- Ranked Solo/Duo and Ranked Flex, separated by queue.
- Top, Jungle, Mid, Bot, and Support, with role-appropriate metric paths.
- Stable resolved identity plus routing context in the scope key.
- Deterministic match eligibility, ordering, disjoint current/previous windows, and historical references.
- Explicit metric availability states, evidence inspection, event filtering, and provenance.
- Overview, Match Review, and Progress destinations.
- One active focus per local learner context, frozen baseline, active intervals, pause/resume/end/replacement, and preserved history.
- FX01–FX15 deterministic fixtures and executable regression tests.
- A server-only Riot adapter boundary with credentials read only from environment variables.

Excluded:

- Runtime AI, generated coaching, chat, overlays, video/replay analysis, maps, builds, runes, peer benchmarks, MMR, grades, subscriptions, payments, accounts, and public deployment.
- Personalized live recommendations while rule parameters, source mappings, compatibility policies, or content approvals remain unvalidated.

Synthetic demo configuration may enable draft focus flows only inside an explicit demo path. It must never be used as evidence of live calibration.

## Architecture

Use one Next.js App Router application with TypeScript and route handlers. Keep the dependency set small: framework/runtime, TypeScript, a test runner, and browser checks only when available. Use plain CSS and native controls rather than adding a component library or chart dependency.

The analytical pipeline is shared by demo and live adapters:

1. Source adapter returns a normalized snapshot or an explicit source state.
2. Normalization validates identity, queue, role, timestamps, structure, and duplicate keys.
3. Pure analytics constructs eligible scope history, windows, historical references, metric observations, and summaries.
4. Versioned registries evaluate only configured rules and content.
5. Persistence stores learner focus state separately from player/scope data.
6. Route handlers expose typed view models to the UI.

The UI renders those view models and owns only interaction state such as selected tab, evidence expansion, and event filters. Calculations and rule decisions do not live in components.

## Domain invariants

The domain layer must enforce:

- Scope is resolved identity + routing context + queue + normalized role; display name is not a durable key.
- Eligible matches are deduplicated and sorted by game-start time with a stable match-ID tie-break. Current contains newest up to 10; previous contains the immediately preceding up to 10; the sets never overlap.
- Metric availability is independent of window membership. Missing metrics reduce valid denominators and never backfill from older matches.
- Historical reference for match `m` contains only eligible matches strictly preceding `m`.
- Ten-minute measurements use the 600-second boundary and approved at-or-before frame selection; later frames, interpolation, and final totals are invalid substitutes.
- A death at exactly 600 seconds is not before ten minutes. Missing event coverage cannot become an observed zero.
- Ratios with a zero denominator are not applicable, not zero. Group summaries use medians of valid per-match observations where specified.
- Focus baselines are immutable snapshots. Since-start attribution uses game-start time and active intervals, never retrieval time; paused-period games remain eligible for Recent form but not Since-start.
- Findings and study cards carry metric, rule, content, source, and snapshot versions. Unconfigured or incompatible interpretations are suppressed with a visible reason.

## Data and persistence

The demo adapter supplies deterministic FX fixtures, including mixed scopes, sparse histories, timeline gaps, discovery gaps, duplicate responses, boundary events, version changes, and corrections. No dashboard answer is hardcoded and refreshes do not randomize results.

The live adapter is server-only. `.env.example` documents placeholders; real secret files are ignored. Missing credentials, unavailable network access, unsupported mappings, rate limits, and malformed responses produce truthful live limitations and never silently fall back to synthetic player data.

Focus/history persistence is a browser-local adapter for this development build. It is explicitly labeled local-only and device/browser limited. The learner key is separate from the inspected player scope. No ownership verification, account, or cross-device promise is made.

## User experience

Every analytical view keeps player, routing context, queue, role, current/reference coverage, freshness, and demo/live provenance visible. The three primary destinations are Overview, Match Review, and Progress.

Overview shows actual coverage, up to three distinct findings, the active focus or its scope mismatch, suggested areas only when the configured demo rule permits them, and recent matches. Match Review shows match context, only prior references, evidence panels, limitations, and a filterable supported event list. Progress separately shows moving Recent form and frozen-baseline Since you selected this focus.

Use prepared English copy from SC01–SC08. Generic cards are labeled generic. No causal, blame-oriented, skill-grade, or guaranteed-improvement language is generated.

Use semantic headings, native buttons/selects, visible focus styles, non-color-only statuses, live status text for loading/update results, predictable evidence-panel focus return, responsive stacked layouts, and a textual data view for every chart-like summary. Avoid a chart library until a real visual requirement exists.

## Verification

Unit/domain tests cover identity and scope isolation, fixture windows, duplicates and tie-breaks, discovery uncertainty, metric missingness, anchor boundaries, medians/MAD, denominators, historical references, event deduplication, focus intervals, frozen baselines, corrections, version restrictions, rule suppression, and reproducibility.

Integration/browser checks cover selecting demo player/scope, Overview → Match Review → evidence/events → focus selection → study card → Progress, all roles and queues, sparse/failure states, keyboard operation, and deterministic refresh. The implementation records which checks are automated, manual, live-source, editorial, accessibility, or release-gate evidence.

Unvalidated source contracts, thresholds, compatibility groups, role coverage, editorial approval, Riot access, public persistence, and accessibility conformance remain open gates. The UI may display descriptive synthetic data and clearly marked draft/demo focus content without claiming those gates are closed.

## Delivery sequence

1. Establish the runnable project, domain contracts, deterministic fixtures, analytics, local persistence boundary, and foundational tests.
2. Deliver the complete local demo journey with all three destinations, evidence/events, focus lifecycle, and visible provenance.
3. Add remaining metric families, registries, suppression states, source adapter boundary, corrections, feedback, and traceability.
4. Run formatting/type/unit/build/browser checks, update status and traceability, and list all pending validation/release gates.

## Engineering choices

Next.js is selected provisionally because it provides one typed web application, server-side route handlers, and a straightforward local run command without introducing a separate API service. Framework and dependency versions will be checked against official documentation before installation. The implementation will preserve the option to replace the UI framework later because domain contracts and pure analytics do not depend on React.

The repository is currently not a Git repository, so this design is saved but cannot be committed until version control is initialized by the owner.
