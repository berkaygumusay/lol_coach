# Switchable League Coach Design Systems

## Status

Approved for planning on 2026-09-23. Implementation remains gated on review of the companion implementation plan.

## Goal

Provide three complete, distinct League Coach interfaces that the user can switch between while keeping the selected player, queue, role, champion filter, data source, and reviewed match unchanged.

## User intent and success criteria

- Compare three design directions on the same live or demo analysis instead of comparing screenshots with different data.
- Switch designs from every main destination and preserve the selection across navigation and refresh.
- Keep analysis calculations, source boundaries, evidence, event details, and focus lifecycle identical in all designs.
- Make every direction distinct through information hierarchy and layout, not only color changes.
- Keep the experience responsive, accessible, and Turkish.

## Proposed architecture

One Next.js application will render three presentation systems over the existing shared analysis and match-review view models. The designs will be separate page compositions that reuse validated data and interaction components where appropriate. They will not be three application forks, and selecting a design will never call an analysis endpoint or mutate focus history.

The validated design identifier is `linear`, `revolut`, or `hybrid`. It is carried in the page URL as `design=<id>` and defaults to `hybrid` when absent or invalid. The visible switcher uses product-neutral labels: “Çalışma Alanı”, “Kişisel Panel”, and “Rift Hibrit”.

The design parameter is presentation state only. It must not be added to Riot/demo API requests or analytical scope keys. API query construction and in-app navigation URL construction must remain separate so that visual state does not leak into data contracts.

## Design systems

### 1. Çalışma Alanı (`linear`)

- Purpose: fast, precise review of findings and their supporting evidence.
- Layout: compact desktop navigation rail; persistent player/scope header; restrained main canvas; contextual evidence inspector. On narrow screens, navigation becomes a compact top or bottom control rather than a squeezed rail.
- Overview: one lead finding, concise metric comparison, filterable recent-match list, and click-through evidence.
- Match Review: compact match header, clear team lineups, chronological event list, and selected-event detail alongside the list when space permits.
- Progress: focus baseline and since-start observations shown as separate, clearly labeled series.
- Starting palette: graphite `#171A21`, surface `#20242D`, primary text `#EEF0F4`, secondary text `#9BA4B3`, cold blue `#83B7FF`.
- Typography: compact, highly legible sans-serif; tabular numerals for metrics; disciplined type scale and spacing.

### 2. Kişisel Panel (`revolut`)

- Purpose: make the player’s current state and useful next action immediately legible.
- Layout: cool light canvas, generous spacing, a clear player/champion identity area, and a limited set of modular content regions. Avoid a customizable-widget subsystem.
- Overview: a prominent but factual personal summary, one featured finding, direct actions to inspect evidence or choose a focus, then recent matches.
- Match Review: a visually strong result area, both team compositions, and a readable event-story sequence with details opened on demand.
- Progress: active focus and its frozen starting baseline are immediately visible, with subsequent measurements kept distinct.
- Starting palette: cool canvas `#F4F6FA`, white surface `#FFFFFF`, primary text `#151A24`, secondary text `#687387`, blue-violet `#6558E8`, success green `#258A68`.
- Typography: approachable sans-serif with more generous heading and body spacing than Çalışma Alanı; metrics remain highly legible.

### 3. Rift Hibrit (`hybrid`)

- Purpose: combine an original League Coach visual identity with clear evidence-led coaching and professional match storytelling.
- Layout: purposeful shared navigation and scope controls; a prominent personal insight; game artwork and map details used only where they explain the selected information. The match page uses a broadcast-like summary and event narrative without imitating the League client.
- Overview: one lead observation, evidence access, concise current/previous context, and recent matches.
- Match Review: result summary, ten-player composition, event timeline, map position, and detailed event panel.
- Progress: clear focus lifecycle, immutable baseline, and since-start data with coverage and limitations.
- Starting palette: deep pine `#101B19`, raised surface `#192824`, primary text `#EAF1E8`, rift green `#54C7A1`, objective gold `#D8B66E`, event coral `#EA7C7A`.
- Typography: a single highly legible sans-serif family with distinct display and data scales; use game art as the signature visual, not decorative gradients or repeated card chrome.

The palettes above are initial tokens. Contrast, real game-art crops, and responsive behavior must be checked before they are treated as final.

## Shared flows and content

The design selector is available on the landing/search page and every application destination. It is a single-choice control with a visible label and keyboard support; it is not presented as tabs because it changes the whole presentation system.

Changing the selector updates only the `design` query parameter on the current page using client-side navigation. It preserves all other query parameters and the path, including the reviewed match ID. It does not clear loaded data, selected evidence, event expansion, or browser-local focus records. The selected design is included in generated in-app links, including match rows, return links, study-card links, and navigation between Overview, Match Review, and Progress.

The root landing/search screen, Overview, Match Review, Progress, loading, empty, partial-coverage, and error states are all in scope. Shared Turkish copy and semantics remain consistent while layout and visual hierarchy vary by design.

## Data and safety invariants

- Scope remains resolved player identity plus routing context, queue, and normalized role.
- Current and previous windows remain disjoint newest-up-to-10 and immediately preceding-up-to-10 eligible matches.
- Missing metrics never backfill a window or become an unqualified zero.
- Exactly 600 seconds is not before ten minutes.
- Historical match references contain only matches before the reviewed match.
- Focus baselines remain immutable; Since-start continues to use game-start time and active intervals.
- Live personalized rules remain disabled until their validation gates are closed.
- Riot credentials remain server-side; no design selector or presentation state changes API contracts.
- Existing source provenance, demo/live separation, coverage limitations, and Riot attribution/policy requirements remain visible and truthful.

## Implementation boundaries

- Presentation and URL-state changes are in scope.
- Analytics rules, API response shapes, Riot ingestion, local focus persistence, new user accounts, new dependencies, custom dashboard editing, and new coaching features are out of scope.
- Existing components such as `MatchList`, `TeamComparison`, `EventList`, and evidence/focus controls may be reused, but their composition can differ by design.
- Consolidate the existing layered global CSS while introducing the three scoped design systems; do not append a fourth override layer.
- Use existing League art sources already in the project unless asset licensing/source validation is required; do not imitate Riot’s product UI.

## Verification criteria

1. Each design renders all four destinations and their principal loading/empty/error states.
2. Switching the design preserves URL scope, reviewed match, displayed data, event details, and focus state; it does not issue an extra analysis request.
3. The same deterministic demo fixture produces semantically identical metrics, findings, roster, events, coverage, and focus values in all three designs.
4. Invalid design values fall back to `hybrid`; refresh and internal navigation preserve a valid selection.
5. At mobile, tablet, and desktop widths, the selector and page content remain usable without horizontal overflow.
6. Keyboard navigation, visible focus, reduced-motion preference, and accessible names are verified.
7. Run unit tests, typecheck, lint, production build, and Playwright flow checks where the local browser runtime is available; document any environment limitation.

## Relevant existing project surfaces

- `src/components/CoachApp.tsx` owns shared navigation, scope, lookup, loading state, and page composition.
- `app/page.tsx`, `app/overview/page.tsx`, `app/match-review/[matchId]/page.tsx`, and `app/progress/page.tsx` parse initial route state.
- `src/components/MatchList.tsx`, `TeamComparison.tsx`, `EventList.tsx`, `EvidencePanel.tsx`, and `FocusPanel.tsx` contain reusable data interactions.
- `app/globals.css` currently contains layered theme rules and is the target for consolidation during implementation.
- Existing tests cover domain, API safety, Overview, Match Review, and Progress; add visual-switching and parity coverage without replacing those checks.
