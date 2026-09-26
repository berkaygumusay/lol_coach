# Switchable Design Systems Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` to implement the three isolated design modules in parallel after the shared contracts are stable. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Implement three complete, switchable League Coach designs—Çalışma Alanı, Kişisel Panel, and Rift Hibrit—over the same data and behavior.

**Architecture:** Keep analysis, API, source handling, and focus lifecycle shared. Parse a presentation-only `design` URL parameter, render one of three independent full-page compositions, and preserve the current route and query state while switching. Establish the shared state contract first, then delegate one isolated design module to each of three agents, and integrate and verify them together.

**Tech Stack:** Existing Next.js 16.3.5 App Router, React 19.3, TypeScript 6, plain CSS/CSS Modules, Vitest 5, and Playwright 1.63. Add no dependencies.

**Spec:** `docs/superpowers/specs/2026-09-23-switchable-design-systems-design.md`

## Global Constraints

- Scope is resolved player identity + routing context + queue + normalized role.
- Current/previous windows are disjoint newest up to 10 and immediately preceding up to 10 eligible matches.
- Metric missingness never backfills a window or becomes an unqualified zero.
- The 600-second boundary is strict: exactly 600 seconds is not before ten minutes.
- Historical match references contain only matches before the reviewed match.
- Focus baselines are immutable; Since-start uses game-start time and active intervals.
- Live personalized rules remain disabled until their source, threshold, compatibility, and content validation exists.
- `design` is presentation state only; it must never enter API requests or analytical scope keys.
- Demo/live provenance, coverage, Riot credential boundaries, and Turkish copy remain truthful and unchanged.
- The current workspace has no Git metadata; do not stage, commit, or push. Keep each task's file ownership narrow for review.
- Before changing Next.js routing/navigation or CSS import behavior, read the relevant Next.js 16 guides from `node_modules/next/dist/docs/` as required by `AGENTS.md`.

## Review Focus

- Missing, invalid, repeated, or malformed `design` values select `hybrid` without throwing. Pin this in Task 1 tests.
- Switching a live search preserves Riot ID, server, queue, role, champion, path, and other query values without putting `design` on a live API request. Pin this in Task 2 browser tests.
- Switching while evidence or an event detail is open preserves that selection. Pin this in Task 3 and Task 8 tests.
- Match, study, return, and top-level navigation links retain the selected design and their page-specific query state. Pin this in Task 2 and Task 8 tests.
- At mobile widths, the selector and controls stay keyboard-operable and the page has no horizontal overflow. Pin this in Task 8 browser checks.

---

## File map

Create:

- `src/presentation/design.ts`: design IDs, default, parser, and a tested URL update helper.
- `src/components/DesignSwitcher.tsx`: accessible single-choice design control.
- `src/components/designs/types.ts`: typed screen-model contract shared by the three designs.
- `src/components/designs/DesignRenderer.tsx`: design-to-component mapping, added after the parallel modules are ready in Task 8.
- `src/components/designs/WorkbenchDesign.tsx` and `WorkbenchDesign.module.css`: Çalışma Alanı composition.
- `src/components/designs/PersonalPanelDesign.tsx` and `PersonalPanelDesign.module.css`: Kişisel Panel composition.
- `src/components/designs/RiftHybridDesign.tsx` and `RiftHybridDesign.module.css`: Rift Hibrit composition.
- `tests/presentation/design.test.ts`: pure design parsing and URL-state tests.
- `tests/ui/design-switch.spec.ts`: design switching, route persistence, and no-refetch browser tests.

Modify:

- `app/page.tsx`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, `app/progress/page.tsx`: parse and pass the validated design selection.
- `src/components/CoachApp.tsx`: maintain shared data/control state, expose the switcher on landing and app pages, build presentation models, and render through `DesignRenderer`.
- `src/components/EventList.tsx`: support externally controlled selected event state so changing design does not close the open event.
- `src/components/MatchList.tsx`, `src/components/FocusPanel.tsx`: include design in in-app navigation links without changing API query strings.
- `app/globals.css`: consolidate the existing layered/duplicated rules into base styles and shared shell rules; keep per-design styling in each isolated CSS Module.
- `playwright.config.ts`: allow `PLAYWRIGHT_BASE_URL` to target an already-running local app without trying to start a second Next dev server.
- `tests/ui/overview.spec.ts`, `tests/ui/match-review.spec.ts`, `tests/ui/progress.spec.ts`: retain current user flows and add design-parity regressions if the new switch tests do not cover them.
- `docs/implementation/STATUS.md`: record actual checks and any remaining Playwright/browser limitation after implementation.

## Task 1: Define and test presentation design state

**Files:**
- Create: `src/presentation/design.ts`
- Create: `tests/presentation/design.test.ts`

**Interface:**

```ts
export const DESIGN_VARIANTS = ["linear", "revolut", "hybrid"] as const;
export type DesignVariant = (typeof DESIGN_VARIANTS)[number];
export const DEFAULT_DESIGN: DesignVariant = "hybrid";
export function parseDesignVariant(value: string | string[] | undefined): DesignVariant;
export function updateDesignUrl(href: string, design: DesignVariant): string;
```

- [x] **Step 1: Write failing tests.** Cover all three valid values, missing and unknown values, repeated parameters, and preserving path/hash plus queue, role, champion, mode, Riot ID, server, and study parameters when updating `design`.
- [x] **Step 2: Run the focused test and confirm failure.** Run `npx vitest run tests/presentation/design.test.ts`; expected result is failure because the module is not implemented.
- [x] **Step 3: Implement the pure helpers.** Parse only the three allowlisted IDs; use `hybrid` for missing, invalid, or ambiguous repeated values. `updateDesignUrl` changes only `design` and returns a relative URL.
- [x] **Step 4: Run the focused test.** Run `npx vitest run tests/presentation/design.test.ts`; all parsing and query-preservation cases must pass.

## Task 2: Add the selector and route-state persistence

**Files:**
- Create: `src/components/DesignSwitcher.tsx`
- Create: `tests/ui/design-switch.spec.ts`
- Modify: `app/page.tsx`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, `app/progress/page.tsx`, `src/components/CoachApp.tsx`, `src/components/MatchList.tsx`, `src/components/FocusPanel.tsx`

**Interfaces:**

- Each page passes `initialDesign: DesignVariant` to `CoachApp`.
- `DesignSwitcher` is controlled by `{ value: DesignVariant; onChange: (next: DesignVariant) => void }` and renders the product-neutral labels “Çalışma Alanı”, “Kişisel Panel”, and “Rift Hibrit”.
- The existing API-only `scopeQuery(...)` remains unchanged. Add/use a separate page-navigation query builder that adds `design` only to browser page URLs.

- [x] **Step 1: Read current Next.js 16 docs.** Before using navigation or search-param APIs, read the installed App Router `page` and `useRouter`/`usePathname` guides in `node_modules/next/dist/docs/`; follow their current route/search parameter conventions rather than older API examples.
- [x] **Step 2: Add failing browser tests.** Test the selector on `/`, Overview, Match Review, and Progress; switching updates `design`, leaves all other query/path values unchanged, and retains the selected design through search, match, study, back, and navigation links.
- [x] **Step 3: Pass the validated design through each route.** Add `design?: string | string[]` to the promised `searchParams` shapes, parse it with `parseDesignVariant`, and pass `initialDesign`. Make the landing page read its query state as well.
- [x] **Step 4: Implement the accessible switcher.** Use a labeled native radio group styled as a compact segmented control. On change, update client state and call the current documented client navigation method with `updateDesignUrl`; do not reload the analysis.
- [x] **Step 5: Preserve the design in every internal URL.** Update lookup submission, queue/role/champion changes, Overview/Progress navigation, match review links, study links, and return-to-overview links. Keep `design` out of `/api/demo/*` and `/api/live/*` URLs.
- [x] **Step 6: Verify state and network behavior.** Run `npx playwright test tests/ui/design-switch.spec.ts`; assert a design switch does not produce a second `/api/demo/analysis` or `/api/live/analysis` request and preserves the same displayed player/scope.

## Task 3: Establish the shared screen contract and preserve interactive state

**Files:**
- Create: `src/components/designs/types.ts`
- Modify: `src/components/CoachApp.tsx`, `src/components/EventList.tsx`
- Test: `tests/ui/match-review.spec.ts`, `tests/ui/overview.spec.ts`, `tests/ui/progress.spec.ts`

**Interfaces:**

- `DesignPageModel` is a discriminated union for `landing`, `loading`, `overview`, `review`, `progress`, `progress-placeholder`, and `error`. Every variant carries `chrome`: validated design and change callback; player/server/routing label; queue/role/champion and their existing callbacks; source mode/state; and already-built internal navigation URLs plus search values/actions. Each screen arm carries only its current page data: existing `AnalysisViewModel` and evidence/retry callbacks for Overview; `MatchReviewViewModel` and controlled event selection for Review; and the fields below for Progress. Empty and partial states remain represented by the existing view-model data and coverage.
- `ProgressScreenModel` contains the selected option/card, active focus, current/previous farm values and valid counts, since-start value/count and eligible-match count, plus the existing start/pause/resume/end/reset callbacks. `CoachApp` remains the single owner of these calculations and lifecycle transitions; design modules must not reimplement them.
- `EventList` accepts optional controlled selection props `{ selectedEventId?: string; onSelectedEventChange?: (eventId?: string) => void }`; its existing internal state remains the fallback when uncontrolled.
- Each `DesignPageModel` carries the shared identity/scope/source state and the existing callbacks needed by its screen. Each design component owns the page composition—including its own header/navigation/search placement—and uses shared controls/data components where they fit. No design module owns routing, analytics, persistence, or API behavior.

- [x] **Step 1: Add failing state-preservation tests.** Open a finding and an event detail, switch design, and assert the same finding/event remains open. Verify focus start/pause/reset behavior remains unchanged while the design selector is present.
- [x] **Step 2: Define the page-model contract.** Include only values and actions needed to present current screens; do not move analysis rules into UI code or add new metrics.
- [x] **Step 3: Lift the selected event ID to `CoachApp`.** Pass it through the review model to `EventList`; retain filter behavior and keep existing standalone/uncontrolled use valid.
- [x] **Step 4: Separate progress state preparation from markup.** Keep one progress controller in `CoachApp`; have it build the `ProgressScreenModel` once and pass the model to the selected renderer. Do not add a second focus store or duplicate calculations. Preserve the exact current active-interval and immutable-baseline logic.
- [x] **Step 5: Run existing UI journeys.** Run `npx playwright test tests/ui/overview.spec.ts tests/ui/match-review.spec.ts tests/ui/progress.spec.ts`; all pre-redesign actions and the new state-preservation cases must pass.

## Task 4: Build the shared shell and CSS foundation

**Files:**
- Modify: `src/components/CoachApp.tsx`, `app/globals.css`

**Interface:**

The rendering contract is the `DesignPageModel` from Task 3 plus the validated `DesignVariant`; Task 8 adds the small renderer that maps those values to the three completed full-page design components.

- [x] **Step 1: Read the installed Next.js CSS and CSS Modules guide** under `node_modules/next/dist/docs/` before adding imports or selector patterns.
- [x] **Step 2: Consolidate global styles.** Remove superseded theme declarations and duplicate media rules from `app/globals.css`. Keep typography reset, focus visibility, reduced-motion behavior, form defaults, and genuinely shared state banners there.
- [x] **Step 3: Keep global CSS intentionally small.** Each design component renders the shared `DesignSwitcher` and the appropriate shared controls in its own header/navigation composition, including landing, loading, and error states. Each component exposes `data-design="linear|revolut|hybrid"` on its root; its CSS Module may scope existing shared component classes beneath that root.
- [x] **Step 4: Verify the shared foundation.** Run formatting/lint on touched files and confirm the parallel design modules can consume `DesignPageModel` without depending on one another. The integrated renderer and typecheck are Task 8.

## Tasks 5–7: Implement the three isolated designs in parallel

After Tasks 1–4 stabilize `DesignPageModel` and the shared controls, dispatch three agents. Each agent owns only its named TSX file, CSS Module, and its own design-specific test file. Do not edit `CoachApp.tsx`, `types.ts`, `app/globals.css`, or another agent’s files. Each design must render the full page shell and landing/search, Overview, Match Review, and Progress, including the supplied loading, empty, partial-coverage, unavailable, and error states, while preserving the same data and callback contract.

### Task 5: Çalışma Alanı / Linear-inspired

**Files:** Create `src/components/designs/WorkbenchDesign.tsx`, `src/components/designs/WorkbenchDesign.module.css`, `tests/ui/design-workbench.spec.ts`.

- [x] Implement the compact navigation rail, persistent context/scope, concise findings, interactive evidence access, compact match history, two-team review, event detail, and progress baseline.
- [x] Keep desktop density intentional; switch to a usable compact navigation and single-column content on mobile.
- [x] Add Playwright assertions for its root design ID, unique structural markers, evidence/event visibility, and absence of horizontal overflow at 390px.
- [x] Finish the module against the shared types without editing shared files; the coordinator runs integrated typecheck after all three modules return. Run this Playwright spec after Task 8 integration.

### Task 6: Kişisel Panel / Revolut-inspired

**Files:** Create `src/components/designs/PersonalPanelDesign.tsx`, `src/components/designs/PersonalPanelDesign.module.css`, `tests/ui/design-personal-panel.spec.ts`.

- [x] Implement the cool-light personal overview, prominent player/champion identity, one lead insight, direct evidence/focus actions, a readable match recap, and a clear progress focus.
- [x] Use a limited number of meaningful content blocks; do not add configurable widgets, accounts, or new product features.
- [x] Add Playwright assertions for its root design ID, featured insight and actions, team/event details, and 390px overflow.
- [x] Finish the module against the shared types without editing shared files; the coordinator runs integrated typecheck after all three modules return. Run this Playwright spec after Task 8 integration.

### Task 7: Rift Hibrit / League Coach original

**Files:** Create `src/components/designs/RiftHybridDesign.tsx`, `src/components/designs/RiftHybridDesign.module.css`, `tests/ui/design-rift-hybrid.spec.ts`.

- [x] Implement the original game-specific identity, evidence-led Overview, professional match summary with both teams and map-aware timeline, and the distinct focus/progress view.
- [x] Use only existing game-asset sources in the codebase, preserve labels/alt text, and keep the composition distinct from Riot’s own products.
- [x] Add Playwright assertions for its root design ID, match/map details, progress state, and 390px overflow.
- [x] Finish the module against the shared types without editing shared files; the coordinator runs integrated typecheck after all three modules return. Run this Playwright spec after Task 8 integration.

## Task 8: Integrate all designs and verify cross-screen parity

**Files:**
- Create: `src/components/designs/DesignRenderer.tsx`
- Modify: `src/components/CoachApp.tsx`
- Test: `tests/ui/design-switch.spec.ts`, all existing `tests/ui/*.spec.ts`

- [x] **Step 1: Add and wire the renderer.** Import the three modules and route the same `DesignPageModel` to the selected one. Ensure design switching changes only the presentation component and root attribute.
- [x] **Step 2: Add a 3-by-4 route matrix.** For each design, verify landing/search, Overview, Match Review, and Progress render with the same seeded demo scope and expected headings.
- [x] **Step 3: Verify live query preservation without exposing credentials.** Use a safe malformed/unavailable live request fixture or URL-only assertion; do not print, capture, or put a real Riot key in test output. Assert `design` is present only in browser navigation URLs, never API URLs.
- [x] **Step 4: Verify parity.** For one fixed demo scope and match, assert the same champion, result, team rosters, event count, metric values, coverage, and focus state in all three designs.
- [x] **Step 5: Verify switching with open state.** Open evidence and a timeline note, switch to another design, and assert each remains selected; confirm there are no extra analysis requests.
- [x] **Step 6: Check responsive and keyboard behavior.** Run each design at 390px, 768px, and 1440px; verify the selector is reachable and operable by keyboard, no horizontal overflow occurs, focus remains visible, and reduced-motion preference disables nonessential animation.

## Task 9: Full verification and handoff

**Files:**
- Modify: `docs/implementation/STATUS.md`

- [x] Run `npm run test:unit` and confirm all existing and new Vitest tests pass.
- [x] Run `npm run typecheck`, `npm run lint`, and `npm run build`; record exact outcomes.
- [x] Run `npx playwright test`; if the configured Chromium binary is absent, follow the project’s documented browser setup only after confirming the installed Next/Playwright instructions, otherwise record the exact limitation and perform a manual browser pass.
- [x] Manually inspect the same demo player in all three designs and the same reviewed match; correct any obvious hierarchy, clipping, contrast, or mobile defects.
- [x] Update `docs/implementation/STATUS.md` with implemented views, test results, browser limitations, and remaining Riot/source-policy gates. Do not claim live coaching or new analytics were enabled.

## Parallel execution plan

Tasks 1–4 are sequential and owned by the coordinator so all agents use one stable route and screen-model contract. Then Tasks 5, 6, and 7 run in parallel, with exclusive ownership of their component, CSS Module, and test files. Agents verify their owned files locally; the coordinator runs integrated typecheck after all three return, then starts Task 8. Task 9 is the final integrated review. This avoids merge conflicts in the shared controller and global stylesheet while allowing the three visual systems to progress concurrently.
