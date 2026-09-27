# League of Legends — Complete V1 Planning Report

Planning baseline v1.0 | September 19, 2026 | English report suite

> Historical planning baseline, not current implementation status. Start at [docs index](README.md), [STATUS](implementation/STATUS.md) and [DECISIONS](implementation/DECISIONS.md) for subsequent owner-requested changes (Turkish UI, optional champion scope, rich match detail, static map and replay availability). Analytical invariants and requirement identifiers remain the baseline; the planning-time “implementation not started” statements describe September 19 only.

Product planning is complete. This is a specification, not implemented software or a report of validated player outcomes.


---

> Report 01 of 04 | V1 planning baseline | September 19, 2026
> Status: product planning complete; implementation and validation not started.

# Product Requirements & Scope

## 1. Executive definition

The V1 product is an English-language web application for League of Legends players who are beginning ranked play or seeking to improve at a low-to-mid competitive level. It helps a player understand recent ranked matches, identify measurable changes in personal performance, select a practical area to work on, and revisit that area as new matches become available.

The central promise is **“Understand your matches. Know what to work on next.”** This is a working positioning statement, not a selected brand name or a claim that improvement has been experimentally demonstrated.

The product is not an AI coach. At runtime, its analysis consists of normalized match data, explicitly defined calculations, versioned decision rules, and prewritten English content. The same complete input, rule configuration, reference selection, and content version must produce the same analytical result. No language model, generative narrative, machine-learning recommendation service, or chat interface is required for V1.

The core loop is **review a match → understand a recurring observation → choose a focus → use a short study card → review subsequent matches.** Match Review and Progress are therefore two views of the same development experience, not unrelated feature collections.

This report suite completes the agreed product-planning scope. It does not represent completed software, a validated coaching methodology, successful live API tests, or Riot approval. Implementation is not being started in this deliverable.

## 2. Reading guide and authority

This suite contains four complementary reports. Report 1 defines the product and its functional boundaries. Report 2 owns analytical definitions, data semantics, and deterministic rule behavior. Report 3 owns screen behavior, English content, and interaction states. Report 4 owns verification scenarios, release gates, risks, and the planning handoff.

Use the following status vocabulary throughout the suite. **Confirmed** means the owner explicitly selected the direction during planning or accepted it in the consolidated V1 plan. **Specification default** means a concrete elaboration that makes the accepted direction coherent; it is not a claim of independent owner approval. **Validation required** means the feature direction is accepted but its data mapping, threshold, or interpretation must be tested before release. **Deferred** means intentionally outside this planning scope. **Excluded** means not part of V1.

Where a report specifies a new detail, such as exact pause semantics or ordering ties, treat it as a specification default. Where it gives a numerical example, treat it as synthetic unless explicitly identified as a confirmed product constant. Ten matches per rolling group, two separately analyzed queues, five roles, a maximum of three highlighted findings, and a maximum of three focus options are product limits. They are not scientific confidence thresholds.

The conversation is the authority for owner decisions. External citations establish only the facts specifically attributed to those sources. Source identifiers [R01](https://developer.riotgames.com/docs/lol)–[R09](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) are defined in the source register in Report 4. The sources were checked on September 19, 2026. No competitor benchmark, usage study, market-size estimate, or user interview has been conducted for this report.

## 3. Decision register

| ID | Status | V1 decision |
|---|---|---|
| D01 | Confirmed | Target ranked beginners and low-to-mid-level players seeking improvement. |
| D02 | Confirmed | Deliver an English-language web application. |
| D03 | Confirmed | Use deterministic statistics, rules, and prepared content; no runtime AI. |
| D04 | Confirmed | Combine individual match reviews with personal improvement tracking. |
| D05 | Confirmed | Show a simple first view with expandable evidence and detail. |
| D06 | Confirmed | Support Top, Jungle, Mid, Bot, and Support. |
| D07 | Confirmed | Analyze Ranked Solo/Duo and Ranked Flex separately. |
| D08 | Confirmed | Select the last 10 eligible matches for the selected queue and role. |
| D09 | Confirmed | Use the immediately preceding 10 eligible matches as personal reference. |
| D10 | Confirmed | Compare only with the player's own history; no peer-rank benchmark. |
| D11 | Confirmed | Offer focus choices; the player decides which area to follow. |
| D12 | Accepted V1 default | Maintain one active focus at a time, with a fixed starting baseline. |
| D13 | Confirmed | Include a simple timestamped event list in Match Review. |
| D14 | Confirmed | Include short, prewritten study cards associated with focus areas. |
| D15 | Confirmed | Do not end a focus automatically after ten matches. |
| D16 | Deferred | Decide accounts, authentication, account linking, subscriptions, and pricing later. |
| D17 | Deferred | Decide brand, visual identity, technology stack, and implementation arrangements later. |
| D18 | Confirmed | Complete planning only in this engagement; do not start development. |

“Solo/Duo” is the user-facing name in this plan; it is not restricted to players queuing alone. The official queue constants distinguish queue 420 from queue 440. [R03](https://static.developer.riotgames.com/docs/lol/queues.json) English is a language decision, not an automatic promise to support every server at launch. A verified server-coverage matrix remains a release dependency, not a reason to reopen the core product direction.

## 4. Audience and problem definition

### 4.1 Ranked beginners

These players may have ranked history but limited confidence interpreting farm, economy, deaths, and vision statistics. They need terminology explained at the point of use, a small number of observations, and a clear separation between a recorded fact and an interpretation. They should not need to understand a complex dashboard before receiving any value.

V1 does not solve the full onboarding experience for someone with no ranked matches. A person in that situation can see sample reports and generic learning explanations, clearly labeled as examples. The product must not pretend that a sample is a personalized assessment or redirect the player toward unsupported queues to manufacture data.

### 4.2 Players seeking progress at low-to-mid levels

These players may already know basic terminology but need to distinguish a bad game from a repeating pattern. They need evidence, comparable history, and continuity between visits. Their main frustration is represented here as a product hypothesis: statistics alone may not explain what deserves attention next. This hypothesis requires later user validation; it is not presented as a measured market finding.

### 4.3 Common jobs to be done

When a player finishes a ranked match, the application should help them answer what was observable in that match, how it compares with their own earlier matches, and what is worth reviewing without assigning unsupported blame.

When a player returns after additional games, the application should make clear what changed in the rolling window, whether the selected focus has new eligible matches, and whether a comparison remains suitable. When data is sparse, it should make the limitation understandable rather than punish the player with a locked dashboard.

### 4.4 Explicit non-promises

The product does not promise a rank increase, estimate hidden MMR, infer a “true rank,” decide who caused a loss, reconstruct unobserved decision-making, diagnose player mentality, or provide a universal assessment of mechanical skill. It does not know that a player followed a study card merely because a metric changed. It does not treat more damage, fewer deaths, or more wards as universally better in every game context.

## 5. Product principles and scope discipline

**Evidence before interpretation.** A finding must identify its metric, supporting matches, comparison basis, and limitations. A sentence that cannot be traced to a rule and data is not a valid personalized finding.

**Action without coercion.** Focus suggestions are options. The player may keep the current focus, change it, pause it, or decline to select one. No forced daily task, competitive streak, or score penalty is needed to make the experience work.

**Role-aware, not score-obsessed.** Five-role support means appropriate measurement and interpretation for each role. It does not mean identical metrics, equal card counts, or one composite grade.

**Simple first, inspectable underneath.** The initial view is concise. Evidence remains accessible through a direct, clearly labeled action rather than a complex navigation route or a request for the player to trust a hidden model. Commercial gating has not been decided; these reports do not design it.

**Missing is not failure.** Unavailable or inapplicable data cannot become an accusation, a zero-valued performance metric, or a reason to replace a bad match with an older favorable one.

**Stable focus, moving recent form.** A rolling window updates with new matches. A selected focus is anchored to its selection time and baseline. These mechanisms must not overwrite one another.

## 6. Functional requirements

The following requirements describe product behavior, not a selected software architecture. “Must” identifies a V1 requirement or safety constraint. A data-dependent requirement can ship only after its mapping is validated; if a core requirement proves infeasible, the scope must be revisited explicitly rather than silently misrepresented.

### 6.1 Player and scope selection

**FR01 — Player lookup.** The entry flow must accept Riot ID and server selection, resolve the intended player, and show enough profile context to allow the visitor to notice a wrong selection. Riot ID consists of game name and tag line in Riot's documented player-facing model. [R01](https://developer.riotgames.com/docs/lol) Lookup is not proof of account ownership.

**FR02 — Independent scope controls.** Queue and role must remain visible on every analytical screen. Switching either changes the match window, findings, coverage counts, and reference group. It must not relabel cached results from the previous scope.

**FR03 — Five-role availability.** All five roles must have a selectable view. Roles with no eligible history must show a useful empty state, not disappear in a way that suggests the product does not support them.

**FR04 — Stable identity.** Analytical history must be associated with a resolved player identifier and routing context rather than the currently displayed name alone. Renaming a player must not create a fabricated new performance history. The exact identity persistence implementation is deferred.

### 6.2 Data loading and freshness

**FR05 — Explicit loading states.** The product must distinguish locating a player, locating matches, obtaining match details, and preparing available analysis. It must not show fake findings while these operations are pending.

**FR06 — Partial results.** Match-end statistics can remain usable if timeline data is temporarily unavailable. Affected cards and events must be labeled unavailable or pending. A retrieval gap must not be interpreted as no deaths or no events.

**FR07 — Freshness disclosure.** A view must show when its underlying data was last checked and whether it is complete, partial, or stale. A refresh action requests an update; it does not promise instant availability after a game ends.

**FR08 — Deterministic ordering.** Matches must have a stable chronological order. Duplicate retrievals, network completion order, and browser sorting must not alter group membership or create duplicate observations.

### 6.3 Overview

**FR09 — Rolling summary.** Overview must describe the selected queue and role using the most recent ten eligible matches, or the actual smaller number available. The reference group is the preceding ten eligible matches without overlap.

**FR10 — Limited highlights.** Overview must prioritize a small set of distinct findings, with a maximum of three primary highlights. It may show fewer or none. Related economy signals should not occupy all three positions as separate alleged problems.

**FR11 — Focus visibility.** The active focus, if any, must be visible with its scope and progress eligibility. If the user is browsing another scope, the product must say that the focus belongs elsewhere rather than applying it to the new scope.

**FR12 — Recent match access.** Users must be able to open the individual matches underlying the current view. Reference matches must also be accessible from evidence where available. The current analysis window remains ten matches even if supporting history is inspectable.

### 6.4 Match Review

**FR13 — Match context.** A report must identify the selected match, queue, role, champion, duration, result, and relevant data limitations. Match result is context, not the player's grade.

**FR14 — Historical reference.** A comparative individual report must use up to ten eligible matches preceding the reviewed match. Later matches and the reviewed match itself must never enter its reference group.

**FR15 — Finding cards.** Each highlighted card must carry an observation, a concise explanation, a visible evidence action, and an appropriate limitation. A focus action appears only when a valid focus option exists or a safe generic starting card is explicitly labeled.

**FR16 — Event list.** Match Review must include an available-data-driven list of the player's deaths and supported major objective events, ordered by game time. It must permit simple event-type filtering and navigation from related evidence.

**FR17 — No reconstructed replay.** An event list is not a live overlay, map simulation, video player, or reconstruction of all game decisions. No feature may imply that these excluded capabilities exist.

### 6.5 Recommendations and study cards

**FR18 — Bounded suggestions.** The system must offer at most three distinct focus candidates. Candidates require validated rules and reviewed study content; otherwise the information remains descriptive.

**FR19 — User choice.** Selecting a focus must be an explicit user action after viewing the scope, explanation, and baseline status. The system must not automatically substitute a different focus after a loss or after a new finding appears.

**FR20 — Prepared content.** A study card must include a plain-language explanation, why the area was suggested, one bounded review or practice activity, the tracked measurement, and what cannot be inferred from that measurement.

**FR21 — Separate generic content.** Generic study options may be available when personalization is not justified. They must not be labeled as weaknesses detected from the player's matches.

### 6.6 Progress and focus lifecycle

**FR22 — Baseline snapshot.** Selecting a focus must preserve the current baseline values, participating match identifiers, eligibility details, selection time, and relevant rule versions. Normal rolling updates must not change this snapshot.

**FR23 — Post-selection attribution.** Since-start tracking must count only completed eligible matches that began after focus selection and within active tracking intervals. Delayed ingestion does not make an earlier match a practice match.

**FR24 — Lifecycle control.** The focus must support active, paused, and ended states, plus a visible review-needed state when validity changes. Changing focus closes the previous active period rather than deleting its record.

**FR25 — Separate progress views.** Recent form and since-start progress must be independently labeled, with their own counts and reference descriptions. Ten recent matches must not be shown as ten practiced matches when only two occurred after selection.

**FR26 — No automatic success claim.** A numeric change must not be described as proof of improved overall skill, successful habit adoption, or an effect caused by the app. No automatic rank or “mastery” label is required.

### 6.7 Trust, correction, and access

**FR27 — Evidence inspection.** The user must be able to inspect included matches, omitted metric values and reasons, summary methods, and rule identifiers without needing to understand raw API payloads.

**FR28 — Feedback.** Findings should provide a simple way to report a wrong role, incorrect value, unsuitable comparison, or unclear suggestion. Feedback is a review signal; it must not secretly change analytical results or auto-retrain anything.

**FR29 — Accessibility.** The essential journey must work with keyboard navigation, clear focus states, non-color-only status cues, and readable textual alternatives to charts. WCAG 2.2 AA is a proposed acceptance target, not a certified status. [R07](https://www.w3.org/TR/WCAG22/)

**FR30 — Graceful suppression.** A disabled or unvalidated rule must yield a transparent unavailable or descriptive state. A framework must not fill the gap with generative text, league benchmarks, or unsupported heuristics.

## 7. Feature acceptance boundaries

### 7.1 Early Farming

Early Farming is intended for Top, Mid, and Bot. It starts with clearly defined ten-minute farm values and their distribution across the selected windows. Supporting gold and experience values may explain the statistical context, but not the cause of missed farm. “Your ten-minute farm was lower than your previous window” is permissible when the comparison is valid. “You missed last hits because your mechanics are weak” is not supported by that statistic.

### 7.2 Jungle Economy

Jungle uses its own economy family rather than being graded as a lane farmer. The family can include suitable early farm, gold, and experience measurements with their components labeled. It must not claim route efficiency, clear quality, or missed gank opportunities from coarse snapshots alone. Objective events are context and do not transfer responsibility for every objective to the jungler.

### 7.3 Death Review

The product can report death times and changes in the frequency of early-death matches. Its natural action is review, not a simplistic demand for zero deaths. A match without complete death-event coverage cannot count as an observed zero in an early-death frequency. A death next to an objective event in a chronological list is not a causal explanation of that objective's outcome.

### 7.4 Vision Activity

Vision measurements remain activity indicators with role, duration, and champion context. A support report must not substitute farm or damage for appropriate support analysis. Conversely, support should not receive inflated certainty just to equal another role's number of cards. “Review vision activity” is more defensible than “Your ward placement is bad” when location usefulness cannot be established.

### 7.5 Combat Contribution and Consistency

Kill participation and suitable contribution statistics belong primarily in descriptive detail. V1 does not prescribe raw damage or kill-participation targets. Consistency is a property of a named metric's distribution, not a universal player personality or “consistency rating.” A lower spread is not necessarily desirable if the entire distribution moved to a lower level.

## 8. Non-functional requirements at product level

The reports do not select hosting, programming languages, frameworks, databases, or service vendors. Nevertheless, several system properties are prerequisites for honest product behavior.

A report must be reproducible from a data snapshot and analytical versions. Scope switching must not leak one player's private focus choices into another player's view. Third-party API credentials must not be exposed to browsers or downloadable files. Saved analysis and focus state require a durable, appropriately isolated logical owner, even though the authentication and storage mechanism is deferred.

Refreshing must not corrupt an already displayed report. A safe product behavior is to keep the last complete snapshot visible while a newer one is prepared, then replace the analytical view atomically. Partial source updates must not combine new current values with an old reference and new text without recording that composition.

All content must be readable in English, including empty states and limitations. Changing a visible name, translating a label in the future, or adding a champion icon must not change the numerical calculation. Where static assets are unavailable, text fallbacks are preferable to broken layouts or blocked analysis.

Performance budgets are validation items, not invented service-level claims. The product should be usable progressively, but this report does not guarantee a first report within a fixed number of seconds, universal historical availability, or an exact update delay after a match.

## 9. Explicit exclusions and deferred decisions

| Category | Not included in V1 |
|---|---|
| Match modes | Normal games, ARAM, special modes, customs, and team-tournament modes outside the two accepted queues. |
| Comparative claims | Peer-rank averages, population percentiles, hidden MMR, true-rank estimates, composite skill grading. |
| Live interaction | In-game advice, overlays, live voice, client automation, scripts that play the game. |
| Media analysis | Uploaded video, replay rendering, interactive map playback, inferred continuous movement. |
| Expanded content | Build and rune recommendations, champion discovery, a large standalone course library. |
| Social products | Duo matching, team coaching, a human-coach marketplace, public focus feeds. |
| Runtime AI | Chatbots, generated coaching narratives, learned recommendation models. |

Accounts, sign-in, Riot account linking, pricing, subscriptions, payment, brand identity, and technical implementation remain deferred. They are not missing requirements to be solved by silently adding common SaaS defaults. The product nevertheless needs a later persistence and access design before a public saved-progress experience can be claimed complete.

An implementation can use modern development tools without placing AI inside the application. The owner's development-tool choice does not authorize runtime AI or additional product scope.

## 10. Success framework and research hypotheses

The primary success concept is a **completed learning loop**, not a high number of opened dashboards. A loop means the player saw an understandable observation, inspected or understood its basis, chose a focus, obtained a study card, and later reviewed new eligible matches for that focus.

Early measures should distinguish product utility from game performance. Examples include report comprehension, evidence discovery, focus selection after an eligible recommendation, return after an additional eligible match, and whether users correctly understand the two comparison windows. A metric improvement can be measured descriptively but cannot be attributed to the app without an appropriate study design.

Important guardrails include incorrect-finding reports, rule suppression by role, stale-data exposure, erroneous denominator displays, and focus loss after a refresh. An app that produces more recommendations by lowering evidence standards has not necessarily improved.

The initial hypotheses are that small evidence-backed reports are easier to use than large unprioritized tables; player-selected focus areas create continuity; and beginner-friendly content increases understanding without annoying more experienced readers. These hypotheses are unvalidated. No numerical adoption, retention, or conversion target is asserted at planning completion.

## 11. Planning completion and handoff definition

The V1 plan is complete at the level of product intent, feature boundaries, analytical behavior, screen flows, and validation responsibilities. It is detailed enough to guide a future implementation without asking the owner to reselect A versus B, queues, roles, the rolling-window model, or the inclusion of events and study cards.

The next lifecycle is validation and implementation, but it has not begun here. Before publication, the project must verify field semantics, approve metric-specific rule configurations, resolve persistence and server coverage, pass the acceptance scenarios, and satisfy the applicable Riot access and policy conditions in Report 4.

**A complete plan and an unvalidated system are not contradictory states.** The plan explicitly identifies what would count as evidence, what would block a rule, and what remains a separate commercial or technical decision. Unknowns must be resolved through the documented gates, not disguised as finished product capabilities.


---

> Report 02 of 04 | V1 planning baseline | September 19, 2026
> Status: product planning complete; implementation and validation not started.

# Deterministic Analytics & Data Methodology

## 1. Purpose and analytical contract

This report defines what the V1 analysis means, what data it needs, and when it is permitted to make a statement. It is a methodology and behavior specification, not application code or a claim that coaching rules have been calibrated.

The design has four layers: **recorded observations**, **derived measurements**, **descriptive comparisons**, and **optional focus suggestions**. Each layer depends on the validity of the earlier layers. A broken or incomplete data layer must not be compensated for by stronger language later.

An observation might be a recorded death event. A derived measurement might be whether an early-death event occurred in a match. A descriptive comparison might be six such matches in the current group versus three in the reference group. A focus suggestion might invite the player to review early deaths. None of these steps establishes why a death happened, whether it was a mistake, or whether avoiding it would have changed the match result.

A deterministic result is reproducible only relative to a complete analytical input: selected player and scope, source data snapshot, chronological selection policy, normalization version, metric definition, compatibility configuration, rule parameters, and content version. A label such as “rule-based” does not by itself make a result correct, fair, or reproducible.

## 2. Vocabulary and scope key

The **scope key** consists of resolved player identity, verified routing context, queue, and normalized role. The two queue choices are Solo/Duo and Flex. The five roles are Top, Jungle, Mid, Bot, and Support. Queue constants 420 and 440 are listed separately in Riot's official queue data. [R03](https://static.developer.riotgames.com/docs/lol/queues.json)

An **eligible match** passes match-level scope and structural requirements. A **valid metric observation** additionally passes the requirements of one particular measurement. These concepts must remain separate. A match can belong to the latest-ten window while not providing a valid ten-minute farm measurement.

The **current window C** contains up to ten newest eligible matches. The **previous window P** contains up to ten eligible matches immediately preceding C. A **single-match reference H(m)** contains up to ten eligible matches earlier than the reviewed match m. A **focus baseline B(f)** is frozen at the time focus f is selected. A **post-selection set A(f)** contains eligible matches that began during active focus intervals.

“Comparable” is not a blanket property that makes all fields safe to compare. Queue and role establish the base scope. Champion mix, patch, duration, schema validity, and data completeness determine suitability at metric and interpretation level. A role-compatible match can still be unsuitable for a particular inference.

## 3. Match discovery and window construction

### 3.1 Discovery is not the same as analysis

The system may need to inspect more than twenty match summaries to locate twenty matches for one role within one queue. This does not change the user-facing analysis window. It reflects the need to distinguish relevant matches from other roles and unsupported queues.

A discovery pass should record an as-of boundary so that a new match arriving during retrieval does not move pagination underneath the calculation. The precise retrieval mechanism is an implementation choice. The product requirement is that one report be based on a consistent ordered set, not a mixture of asynchronous fetch results.

If a recent discovered match cannot be classified because its details are missing, it is an unresolved gap. Do not assume it is irrelevant and silently fill a definitive “latest ten” using older matches. Either retain the last complete snapshot or label the newly available view as provisional until the gap is resolved. A permanent inability to retrieve historical data must also be disclosed rather than converted into a claim that the player never played those matches.

### 3.2 Match-level eligibility

A completed match is eligible only when the resolved player can be matched unambiguously to a participant, the queue is one of the two accepted queues and matches the selected scope, the role can be normalized with sufficient evidence, the match is not a confirmed remake or equivalent non-played outcome, and the timestamps and identifiers are coherent.

Do not exclude a completed match merely because it was lost, short, surrendered, unusually poor, or contained an AFK player. A confirmed remake is not the same as every early surrender. Exact source fields and remake classification must be validated before automation. Until a case is resolved, use an explicit uncertain classification rather than a guessed outcome-based filter.

Patch compatibility is not a justification for silently replacing newer scope matches with older ones. Base windows preserve chronology. Patch-dependent metric values may be displayed with caveats or suppressed within those windows. If the entire retrieved period is outside supported analytical history, state that the report cannot support a current comparison.

### 3.3 Chronological definition

Sort eligible matches by game-start time in descending order, with a stable match-identifier tie-break when timestamps are equal. Do not use ingestion time, match-result quality, timeline availability, or the order in which network requests complete.

For ordered matches m1, m2, ... from newest to oldest:

> C = {m1, ..., m10}, or the available shorter prefix.  
> P = {m11, ..., m20}, or the available shorter remainder.

The groups must never overlap. Once C contains ten matches, an eleventh match becomes the first member of P; it does not enlarge C. Switching from Solo/Duo Mid to Flex Mid creates a different pair of windows, not a filter over the same ten matches.

### 3.4 Metric-level availability must not backfill windows

For metric k, let V(k, C) be the valid observations inside C and V(k, P) the valid observations inside P. If two current matches lack valid timeline data, a timeline metric has eight observations, not ten. Do not pull two older matches into that metric and still call it the same last-ten comparison.

An evidence display should therefore distinguish “10 matches in this window” from “8 matches available for this metric.” Different cards may legitimately have different denominators. The denominator must be attached to the specific measurement, not inferred from the page title.

## 4. Historical match reviews and focus sets

### 4.1 Historical reference H(m)

A single-match comparison uses only eligible matches strictly earlier than m in the stable chronological order. It can have fewer than ten historical observations. The reviewed match is excluded from its own reference, and later matches are not eligible even if they are already in the database.

The match report should record the reference membership used. If a later data correction changes an earlier classification, the report may be revised with an explicit revision record. It must not silently use information from games that happened after the reviewed game to explain how unusual that game was at the time.

A focus selected from an old match is still selected now. Its new baseline must come from the current appropriate scope and be shown in the selection dialog. Do not backdate a focus to the old game's date or pretend that subsequent historical games were played under that focus.

### 4.2 Frozen baseline B(f)

At focus selection, preserve the current metric summary, the actual valid-observation count, all participating match identifiers, current date range, scope, and analytical versions. A baseline with no usable observations is pending, not zero.

When the baseline is pending, post-selection observations may accumulate, but no baseline delta is shown. Establishing a baseline later requires an explicit dated snapshot; earlier observations remain identifiable as pre-baseline tracking data. Do not derive a baseline from post-selection matches and compare those same matches against it while retaining the original start label.

The normal default is the current-window value at selection, not the previous-window value. If the focus is a recovery area, the previous window can appear as a reference context, but the start point for tracking what happened after selection remains the current baseline. A target, when offered, is a separate explicitly labeled value.

### 4.3 Post-selection set A(f)

Count a match for focus tracking only if it is complete, belongs to the focus scope, passes its metric eligibility, and began after the focus-selection time inside an active tracking interval. Use game-start time, not fetch time. A match that was already underway at selection is excluded even if it ends afterward.

Specification default: treat each active interval as [activation time, pause or end time). A game that starts within the interval can count when it later finishes, even if the user pauses before the match ends. A game that starts while paused does not count after resumption. This convention should be visible in a help explanation and tested as a boundary rule.

The rolling window continues to include all eligible matches regardless of focus state. Paused-period games can therefore appear in Recent form but not in Since you started. This is intentional, and the two views need separate counts.

## 5. Data acquisition boundaries and normalized contracts

Riot's official API catalog lists ACCOUNT-V1 and MATCH-V5. [R04](https://developer.riotgames.com/apis) The planned data needs are player resolution, match summaries, participant observations, and suitable timeline frames and events. The dynamic API reference did not expose complete field schemas in the text available for this review. Therefore the contracts below are application-owned logical definitions; they are not asserted to be a verbatim or fully verified Riot payload schema. No authenticated live match requests were performed for this planning suite.

### 5.1 Logical records

| Record | Required meaning | Important constraints |
|---|---|---|
| Player reference | Stable resolved identity, current display ID, server/routing context. | Display names are not durable analytical keys; ownership is a separate concern. |
| Match record | Stable match ID, queue, game start/end, duration, version, result status. | Preserve raw values and normalized units; validate ordering and completion. |
| Participant record | Player association, team association, normalized role, champion, final metrics. | Identity must be unambiguous; unknown role is not Support by default. |
| Timeline frame | Game-relative timestamp and player observations at that timestamp. | Record actual timestamp, field availability, and frame completeness. |
| Timeline event | Game-relative time, event type, involved participant/team where available. | Unknown attribution stays unknown; event order does not imply causality. |
| Metric observation | Value, unit, match ID, metric version, eligibility state, provenance. | Missing, zero, not applicable, and invalid are distinct states. |
| Window snapshot | Scope, ordered member IDs, as-of boundary, data completeness, versions. | C and P are fixed for one evaluated snapshot. |
| Finding | Rule ID, type, observations, exact evidence, text template, limitations. | Cannot exist without a traceable data and rule path. |
| Focus record | Scope, state, baseline snapshot, study-card version, active intervals. | Baseline is not mutated by normal refreshes. |

### 5.2 State vocabulary for a metric value

Use explicit states: observed value, validated implicit zero, not applicable, source pending, source unavailable, schema invalid, compatibility restricted, and insufficient evidence for interpretation. These states need not all be displayed as jargon; they must exist conceptually so that the interface can communicate the correct reason.

Riot's portal notes that empty values, including zeros, may be omitted in API responses. [R05](https://developer.riotgames.com/docs/portal) The application must therefore map absence according to the validated endpoint and field contract. A documented omitted zero can become a zero. A missing timeline, malformed response, unknown field after a schema change, or failed request cannot become zero. “Never assume zero” and “all absent numeric fields are zero” are both too simplistic as universal application rules.

### 5.3 Temporal and identity normalization

All absolute times should be normalized internally to one time standard. Display time zones must not affect match ordering or focus attribution. Game-relative event time remains distinct from calendar time. Duration fields, timestamps, and frame intervals need unit tests because confusing seconds with milliseconds would invalidate multiple families at once.

Role normalization must use validated participant metadata and a documented precedence rule. Do not infer Support solely from low farm, Jungle solely from a spell choice, or Mid from the champion name. Those circular heuristics would both define and evaluate a player's role using the same performance proxy. Manual correction can be a later reviewed workflow; unverified feedback must not rewrite historical windows automatically.

## 6. Metric catalog and measurement definitions

These metrics are planned capabilities with validation-required source mappings. A metric can remain descriptive even when a stronger focus rule is not approved. The product does not require every metric to produce a highlighted card.

### 6.1 M01 — Lane farm at ten minutes

Applicable roles are Top, Mid, and Bot. The ten-minute anchor is 600 seconds of game time. The application must decide and disclose whether the displayed farm definition is total scoreboard-style CS or a narrower minion component. The recommended definition is a validated total-CS measure with any available lane/jungle components available in detail. Do not mix final total-CS fields with a different timeline component and call them identical.

Use an observation at the exact anchor where available. Otherwise, the conservative proposed rule is the nearest valid frame at or before the anchor within a validated maximum age. Show the actual sample time when it differs materially. Never use a later frame and label it an exact ten-minute observation. Never interpolate cumulative CS across missing frames or reconstruct the value from final-match totals.

A game that ends before ten minutes is inapplicable to this anchor, not a zero. A match that reaches ten minutes but lacks a valid nearby frame is unavailable. Aggregate valid per-match values using the median and show the count. A focus may invite early-farm review if a validated change or variability rule passes, but it must not claim to have seen missed last hits.

### 6.2 M02 — Early gold and experience

These are supporting economy observations at the same validated anchor. Prefer an explicitly defined total-earned-gold measure, not current unspent gold; spending gold should not look like losing economic progress. Experience points and level are related but different. Level 7 to level 8 is not interpreted as a percentage skill improvement, and integer level should not be silently substituted for missing experience points.

Gold and experience can accompany a farming finding inside one economy family. They should not automatically generate three separate negatives. Champion and patch compatibility must be assessed independently for each measurement. These fields cannot establish whether the player should have recalled, roamed, fought, or taken a different wave.

### 6.3 M03 — Jungle economy at ten minutes

Applicable role is Jungle. Show a clearly named early economy set: validated farm measure, total-earned gold, and experience. If jungle-specific and lane-specific farm components are available and validated, distinguish them. Do not assume a camp equals one unit of displayed farm, or estimate clear efficiency from a total without route and timing evidence.

V1 does not compute a jungle path grade, gank success grade, stolen-camp attribution, or objective-responsibility score. A supported focus is review of early economy or its observed variation. Any suggested activity must preserve the distinction between gathering resources and making decisions that help the team.

### 6.4 M04 — Early-death match indicator

For each eligible match, define E(m) = 1 if at least one verified player-death event has a timestamp t satisfying 0 <= t < 600 seconds, and E(m) = 0 only when the relevant event coverage is complete and no such death occurred. A death at exactly 600 seconds is not “before ten minutes.” The threshold is a product definition, not a claim that every earlier death is a mistake.

For a standard comparison, require the game to reach the full observation anchor; otherwise its shorter exposure is not comparable. Short completed matches can still show their actual events in Match Review. The detailed UI should not hide them simply because this particular statistic is inapplicable.

Aggregate E as a count over a valid denominator, for example 6/10 matches. For windows with different valid denominators, show both fractions. Avoid comparing six events against three events without explaining six of what and three of what. Report percentage-point changes when presenting rates; do not confuse percentage points with percentage change.

### 6.5 M05 — Death events by phase

Display verified death timestamps with an optional descriptive grouping into early, middle, and later periods. Any phase boundaries must be explicitly configured, versioned, and shown in detail. The first ten minutes is the only fixed phase boundary used in the core example; additional phase boundaries are not silently treated as approved constants.

Final death count is a separate match-end statistic. A complete event stream can be reconciled with final totals as a validation check. A mismatch should create a quality flag; it should not be “fixed” by inventing timestamps. Deaths per minute may be available in detail, but it is not a universal survival grade and is not a required focus target.

### 6.6 M06 — Vision activity

Planned inputs include available vision score, wards placed, and wards cleared. These are separate measurements, not interchangeable definitions of vision quality. For whole-match counts, show game duration and, where appropriate, a per-minute rate. A per-minute rate mitigates one duration difference; it does not remove champion, role, game-state, or opportunity differences.

Do not sum unlike measures into an invented support score. Do not assume that purchasing, placing, and benefiting from a ward are the same event. A validated activity shift can suggest a vision review card, but the product must not infer coverage quality, unsafe face-checking, or exact strategic usefulness without supporting observations.

### 6.7 M07 — Kill participation

Define match-level kill participation as (player kills + player assists) / team kills, only when the numerator and team denominator use compatible validated definitions. When the denominator is zero, the ratio is undefined; show not applicable rather than 0% or 100%. Preserve the original counts in evidence.

Across matches, use the median of valid per-match ratios as the default descriptive summary. A ratio of summed numerators to summed denominators answers a different, kill-weighted question and must not be substituted without a different label. V1 does not issue a raw kill-participation target or infer roaming behavior from this statistic alone.

### 6.8 M08 — Champion damage contribution

Where validated, define damage share using a consistent damage-to-champions numerator and the sum of the same measure for the team. Zero team damage makes the share undefined. Display absolute values and duration context when useful. Do not combine all damage types or damage to minions with champion damage under one ambiguous “damage” label.

Champion composition and team behavior make interpretation sensitive. This family stays descriptive in V1. No rule should tell a tank, enchanter, or any other player to maximize this share at the expense of the game's objective. Changes must not be labeled evidence of improved mechanics.

### 6.9 M09 — Match outcome and basic context

Wins, losses, duration, champion, final kills/deaths/assists, and match date provide context. They are not components of a hidden composite skill score. A window win rate may be displayed as count and percentage, but it does not determine whether a focus is successful and is not used to estimate hidden MMR or rank potential.

### 6.10 M10 — Consistency of a named metric

Consistency is measured for a specific suitable numerical metric, not as a player-wide grade. The proposed spread statistic is median absolute deviation (MAD), shown with raw match values or a simple distribution. With only a small sample, the system describes observed spread rather than estimating a stable long-term trait.

A smaller spread is not automatically improvement. If early farm becomes consistently lower, a “more consistent” congratulation would be misleading. A consistency suggestion must consider level change, champion/patch composition, and whether the measurement itself supports a useful study activity.

### 6.11 M11 — Major objective event context

Supported major objective events appear with game-relative time and verified team attribution when available. The validated catalog should be maintained by game version rather than assuming a permanent list of monsters or objectives. Unknown objective types may be shown in a neutral generic form or withheld with a data-compatibility notice.

An objective event does not prove who was nearby, who intended to contest, whether a steal was possible, or who was responsible for the result. No objective-blame score or prescribed live action is produced.

## 7. Summary calculations and numerical presentation

For a valid numerical set X sorted in ascending order, use the central value for an odd count and the mean of the two central values for an even count to calculate the median. Record the definition with the metric version. Do not round each input before calculating the aggregate.

> Absolute change = median(C) - median(P).  
> Relative change = 100 × (median(C) - median(P)) / median(P), only when the reference is meaningful and nonzero.  
> MAD(X) = median of |x - median(X)| for each x in X.  
> Event rate = observed event-positive matches / valid observed matches.

A zero or near-zero reference must not produce an exaggerated or infinite percentage. Prefer raw change and counts when the relative value is undefined or not informative. Percentage-point changes apply to proportions: a move from 30% to 60% is +30 percentage points. Display rounding is separate from rule evaluation, so a value rounded to “0.0” does not erase an actual stored difference.

Statistical significance tests, confidence percentages, win-probability predictions, and population percentiles are not required in V1. The window size is a user-experience choice. It is not a guarantee of representative sampling or independent observations.

## 8. Comparability and confounding controls

### 8.1 Hard scope boundaries

Never merge different players, queues, or roles into a personal baseline. Region transfer or identity resolution problems must be handled through explicit identity continuity rules. Historical routing coverage is a validation issue, not an excuse to use a similarly named player as a replacement.

### 8.2 Champion composition

Within the fixed windows, show champion composition as evidence. Some observations can remain descriptive despite mixed champions, while personalized “recovery” interpretations may require stricter compatibility. The compatibility policy belongs to each metric and rule.

A permitted detail view can show values by champion within the existing twenty-match selection. It must display the reduced counts and must not fetch a new best-looking champion-only sample while presenting it as the original last ten. If V1 later adds a separate champion-history product view, that is a scope change rather than a hidden implementation detail.

A changed champion distribution can move a metric without any change in the player's underlying capability. The default response to an unreviewed mix is explanation or suppression of directional coaching, not statistical adjustment by an unvalidated model.

### 8.3 Patch compatibility

Preserve the game version of every match. Define compatibility groups per metric. A field whose scoring changed across patches cannot be treated as a homogeneous measurement just because its property name stayed the same. Champion or system changes may also invalidate some study content.

Static assets and game-version labels are not interchangeable analytical evidence. Riot documents that Data Dragon updates can lag patches and that regional client versions do not always equal its versions. [R01](https://developer.riotgames.com/docs/lol) The proposed product response is a version-aware fallback and rule compatibility check, not an assumption that the newest asset bundle makes old data comparable.

### 8.4 Duration, game state, and selection bias

Use fixed-time observations for early-game metrics and expose their eligibility. For end-of-match metrics, show duration and avoid pretending that normalization per minute removes all differences. Queue and role matching do not control opponent skill, champion matchup, premade coordination, game plan, side, or other unobserved conditions.

A decline against a personal baseline can occur even while a player's competition changes. An increase can reflect context rather than practice. The app should describe the selected matches honestly without claiming that it has isolated a causal effect. The self-selected active-focus group is not a randomized experiment.

## 9. Rule engine behavior

### 9.1 Rule classes

**Descriptive rules** state a supported observation or comparison. **Review rules** identify a suitable area to inspect. **Practice rules** offer a bounded prewritten activity where measurement and content are validated. These are increasing interpretation levels, not confidence labels.

Each rule must declare its ID and version, metric family, eligible roles, data requirements, sample gates, compatibility gates, exact condition, evidence construction, display template, limitation, and optional study-card link. It must also define when to suppress itself and which related rules it conflicts with.

### 9.2 Evaluation order

Validate source completeness and scope first. Calculate metrics second. Evaluate compatibility and sample gates third. Evaluate conditions against the unrounded values fourth. Construct evidence fifth. Group overlapping candidates sixth. Order remaining findings deterministically seventh. Render approved templates last.

A failed early gate cannot be bypassed because a later template sounds plausible. If no rule passes, return a limited or descriptive state rather than selecting the most negative raw number.

### 9.3 Candidate families

A **recovery candidate** describes a measurement that has moved below the player's relevant recent level, where directionality and compatibility have been reviewed. A **consistency candidate** describes wider observed variation without treating low variance as universally good. An **improvement exploration** is a user-facing choice to work on a suitable measurable area even when no weakness was detected; label it accordingly.

Deaths and vision generally lead to review-oriented cards rather than blind numeric maximization. Combat contribution remains descriptive. Jungle economy has a distinct family and content. These restrictions reduce the risk that the system rewards optimizing a proxy at the expense of play.

### 9.4 Prioritization and deduplication

The first gate is eligibility, not a severity score. For eligible candidates, use a published deterministic ordering such as active-focus relevance, supported recurrence across distinct matches, validated magnitude category, and stable rule ID as a final tie-break. The exact approved ordering configuration must be versioned and should not depend on random variation or engagement optimization.

Related early farm, gold, and experience findings should form one economy family when they concern the same evidence. One family normally occupies at most one primary highlight. The display may expand to show supporting measurements. Do not label correlation between these measurements as proof that one caused another.

Return at most three highlighted findings and at most three focus options. These are separate bounded collections; a descriptive highlight need not produce a focus candidate. There is no requirement to show three negative findings or to balance positives and negatives artificially.

### 9.5 Stability and refresh behavior

Re-evaluate once a coherent new data snapshot is ready. Repeated requests for the same snapshot must not manufacture new supporting observations. Ten overlapping rolling windows are not ten independent confirmations of a pattern.

The selected focus never changes automatically. New suggestions may change as data changes, but the interface should preserve the selected focus and explain why another option is now available. Eligibility suppression can remove a suggested rule; it should place an already active focus in a review-needed state rather than silently replacing it.

## 10. Rule catalog and calibration parameters

### 10.1 Planned rule families

**AR01 — Early farm recovery.** Compare valid current and previous early-farm summaries in Top, Mid, or Bot. Require compatible context, approved minimum observations, a validated absolute change condition, and a recurrence condition across distinct current matches. Output a review/practice option for early farming, never a diagnosis of missed-last-hit mechanics.

**AR02 — Early farm variation.** Compare the observed spread of early farm, with level change and champion mix considered. Output a consistency-oriented review option only when approved conditions pass. If the median fell while spread narrowed, the rule cannot produce a celebratory stability finding.

**AR03 — Jungle economy review.** Evaluate the reviewed jungle economy measurements as one family. Select one primary observation and supporting facts. Never use a lane-farming threshold or infer a specific jungle route from totals.

**AR04 — Early-death review.** Compare the number and proportion of full-exposure matches with at least one death before the ten-minute anchor. Output a neutral review invitation. The positive direction of the count is an observed increase, not a proven deterioration in decision quality.

**AR05 — Death timing description.** Summarize the reviewed match's verified death events and link them to the event list. Without an approved recurrence rule, this remains a single-match description, not a long-term weakness.

**AR06 — Vision activity review.** Compare compatible role-aware activity measures with duration context. A reduced activity measure can lead to a study-card invitation, but not to a claim of poor ward placement. Metrics with unreviewed champion dependence remain descriptive.

**AR07 — Observed increase.** Describe an increase in a valid measurement with exact magnitude and counts. Do not imply increased overall skill. A farm increase can be shown without assuming every associated economy or combat measure also improved.

**AR08 — Contribution description.** Render valid kill-participation and damage-share summaries with denominators and context. These rules have no automatic target or rank recommendation.

**AR09 — Focus update.** Compare post-selection observations with the frozen baseline under compatible definitions. State the number of eligible matches since selection and do not attribute change to the study activity.

**AR10 — Insufficient or restricted comparison.** Return the appropriate coverage/compatibility state rather than a personalized finding. This is a first-class rule outcome, not an error to be hidden.

### 10.2 Parameter register

| Parameter | Planning value or status | Meaning |
|---|---|---|
| Current window size | 10; confirmed | Maximum number of scope-eligible current matches. |
| Previous window size | 10; confirmed | Maximum number of preceding scope-eligible matches. |
| Individual reference size | Up to 10; specification default | Prior matches for a historical Match Review. |
| Maximum primary findings | 3; accepted V1 default | Not a minimum and not three required negatives. |
| Maximum focus options | 3; accepted V1 default | Distinct eligible areas only. |
| Active focus count | 1; accepted V1 default | One active focus in the learner context. |
| Early anchor | 600 seconds; specified measurement | Separates “before ten minutes” from later events. |
| Frame age tolerance | Validation required | Maximum acceptable age of an anchor sample. |
| Minimum observations | Metric/rule-specific; validation required | Required current/reference counts for interpretation. |
| Change threshold | Metric/rule-specific; validation required | Avoids using one arbitrary percent for all metrics. |
| Recurrence threshold | Rule-specific; validation required | Count distinct matches, not repeat refreshes. |
| Compatibility groups | Metric/version-specific; validation required | Approved champion, patch, and exposure conditions. |
| Supported history horizon | Validation required | Avoids silently using obsolete or unavailable history. |
| Source retry and freshness | Operational validation required | Must reflect approved access and source behavior. |

No developer or coding agent should fill unresolved parameters with plausible numbers and call them approved. An unconfigured interpretation rule stays disabled; basic valid statistics can still be displayed. This is an explicit release gate, not a request to finish the core product design again.

### 10.3 Calibration procedure

Build a permission-appropriate, versioned sample that covers all roles, both queues, different champion mixes, sparse histories, short games, incomplete timelines, and patch changes. Include ordinary losses and unusually good games; do not choose only cases that make the intended rule look successful.

For each rule, manually review examples of correct activation, correct suppression, false activation, and missed but plausible activation. Verify calculations separately from gameplay interpretation. A technically correct difference can still be an unhelpful coaching suggestion.

Select parameters against a written rubric, then evaluate on a separate review set. Avoid using the same examples to invent the condition and declare it valid. Do not infer population-wide performance from a small convenience sample. Record which queue/role/champion contexts were actually represented, disagreements between reviewers, and untested contexts.

Approve rules individually. A failed vision rule should not require disabling all valid farm statistics, but the product must still satisfy meaningful support coverage before claiming a five-role launch. Calibration outcomes and dates belong to the rule registry; they are not invented in this planning document.

## 11. Worked synthetic examples

All values in this section are constructed examples. They demonstrate arithmetic and product behavior, not real players, observed Riot match payloads, or calibrated thresholds.

### 11.1 Median increase does not imply improved consistency

Previous valid ten-minute farm values, sorted: 48, 50, 51, 52, 52, 52, 54, 55, 56, 58.

Current valid values, sorted: 50, 54, 56, 57, 58, 58, 60, 61, 62, 64.

The previous median is 52; the current median is 58. The absolute change is +6 CS and the relative change is approximately +11.5%. Previous MAD is 2; current MAD is 2.5. Therefore the values increased at the center, but this spread measure did not become smaller.

A permissible descriptive card reads: “Your median CS at ten minutes was 58, compared with 52 in the previous ten comparable matches.” A claim that farm became more consistent would not be supported by this MAD example. Whether a highlight or focus suggestion should appear still depends on compatibility and approved rule thresholds.

### 11.2 Fractions and denominators

Suppose six of ten current matches have a verified death before ten minutes and three of ten prior matches do. The rates are 60% and 30%, a difference of 30 percentage points. The user-facing fractions are usually clearer than saying “100% more,” even though that relative calculation is mathematically possible.

Now suppose only eight current matches have valid full-period death coverage and six of those are positive. The correct result is 6/8, or 75%, not 6/10. The two unavailable matches are not observed negatives. The rule may need to suppress interpretation because of its sample gate; the product can still explain the available observation.

### 11.3 Rolling-window movement

Consider 21 eligible matches labeled A01 through A21 from oldest to newest. Before A21 arrives, P contains A01–A10 and C contains A11–A20. After A21 is complete, P contains A02–A11 and C contains A12–A21. Each group still has ten matches and they remain disjoint.

Both the current and reference groups changed. A new delta can therefore change because of the added game, the game moving between groups, and the oldest reference leaving. The app must not attribute the entire delta movement to A21 alone. The evidence view should make the member lists inspectable.

### 11.4 Missing metric without changing membership

Using the same C = A12–A21, suppose A14 lacks a usable ten-minute frame. Farm uses the nine valid observations in that exact group. A11 is not brought back to obtain ten farm values. Final match-result statistics can still use A14 if their data is valid. Consequently two cards on the same page can correctly say “10 matches” and “9 valid farm observations.”

### 11.5 Focus start with only two new matches

A player selects Early Farming after A20 with a current baseline of 52 CS. A21 and A22 begin after selection and provide values 56 and 60. Since-start median is 58 across two eligible matches; change from the baseline is +6 CS. The interface should say “2 eligible matches since you selected this focus” and treat interpretation as limited until the relevant gate is met.

Recent form contains A13–A22, including eight pre-focus matches. Those eight must not be counted as practice under this focus. The rolling metric and since-start metric can have different values without either being wrong.

### 11.6 Delayed ingestion and pause

A game starts at 18:55. The player selects a focus at 19:00. The game ends at 19:30 and becomes available at 19:40. It does not count toward Since you started because it began before selection.

For a focus active from 20:00 until a pause at 21:00, a game starting at 20:50 can count when it finishes. A game starting at 21:10 cannot count unless the focus had been resumed before that start. Both games may still appear in Recent form when eligible.

### 11.7 Unobserved sample time

A match has valid frames at 09:00 and 11:00 but no valid ten-minute frame. An 11:00 farm value cannot be relabeled “at 10 minutes.” If the approved maximum frame age rejects 09:00, the metric is unavailable. Neither the final CS nor a straight-line interpolation is substituted.

### 11.8 Mixed champions and zero denominators

A player switches from one champion to a different champion across the two windows. The data can show the role-level values and composition, but a rule with unapproved champion comparability must suppress its recovery suggestion. It must not fetch twenty older matches of the first champion to preserve a preferred narrative.

Separately, a team with zero kills produces undefined kill participation under the specified ratio. The correct display is not applicable with an explanation, not a fabricated percentage. Undefined values do not enter the median as zero.

## 12. Event-list construction and reconciliation

Build the list from supported recorded events only. Convert game-relative times into readable minute:second notation. Preserve source ordering or another stable sequence for equal timestamps. If two events share the same time and their internal order is unknown, do not imply a precise sequence in the prose.

Match the player's death events to the resolved participant identifier. Show objective attribution only when supported by the source. Neutral deaths or missing killer attribution should not be reassigned to the enemy team by assumption. A generic “You died” is sufficient when details are incomplete.

Deduplicate by a stable event identity or a validated compound key. Retrying a timeline request must not duplicate events. Event count reconciliation can detect inconsistencies, but it is a diagnostic, not permission to invent missing events. A partial list must be identified as partial rather than labeled a complete timeline.

The first-release filters are “All supported events,” “Your deaths,” and “Major objectives,” subject to verified source coverage. Events outside the supported catalog are not required to be displayed. The list is not a complete action log, and absence from the list does not mean an action never happened.

## 13. Revisions, provenance, and auditability

A published analytical snapshot should preserve the scope, member IDs, raw-source revision references, normalizer version, metric/rule/content versions, evaluation time, and completeness state. Store enough derived evidence to explain a finding without requiring a raw API dump in the browser. Storage duration and access controls remain separate later decisions.

If source data is corrected, create a revised result and disclose relevant changes. If a correction affects a frozen baseline, mark the focus as requiring review and offer an explicitly recorded rebaseline or a new focus. Normal refreshes do not rewrite the historical start value. A data-deletion obligation may override retention; the UI must then state that the baseline can no longer be reproduced rather than retaining impermissible data.

A rule disabled because of a patch or correctness issue should no longer create new recommendations. Existing focus records retain their historical identity but indicate that automatic comparison is temporarily restricted. Re-enabling requires versioned validation, not a hidden textual tweak.

The feedback mechanism should attach the finding ID, version, scope, and reported issue category. A user's disagreement is not automatically evidence that a formula is wrong, but it is actionable input for review. Conversely, deterministic output is not a defense against a documented data or design error.

## 14. Analytical limitations and final handoff

The methodology intentionally stops short of deciding why a player won or lost. It cannot reliably infer attention, intent, strategic correctness, fine mechanical execution, wave-management quality, route optimization, team communication, or the causal effectiveness of the study card from the proposed data alone.

The personal-history comparison also lacks peer-rank benchmarks and controlled opponent context by design. A metric can rise while competition becomes easier or fall while competition becomes harder. The rolling observations are not independent experiments. The since-start group is self-selected, and players can improve for reasons unrelated to the app.

The validated system must therefore remain useful through exact observations, transparent summaries, bounded review invitations, and continuity of focus. More certainty is not the route to a better V1. Better-supported, easier-to-understand evidence is.

**Completion condition for this specification:** every shipped metric has a validated source contract; every interpretation rule has approved parameters and suppression behavior; every finding is reproducible; and every example of unavailable data yields an honest state rather than a stronger unsupported conclusion. Report 4 turns these conditions into verification cases.


---

> Report 03 of 04 | V1 planning baseline | September 19, 2026
> Status: product planning complete; implementation and validation not started.

# User Experience & Editorial Content Specification

## 1. Experience objective

The user should finish a visit with a clearer understanding of their own recent matches and one optional area to review. The interface must not create the impression that it has watched a replay, identified the exact cause of a loss, or calculated a hidden skill score.

The experience is an English-language web application with three primary analytical destinations: **Overview**, **Match Review**, and **Progress**. Player lookup is the entry flow. Evidence drawers, event filters, focus selection, and study cards are components inside that experience rather than separate major products.

This report specifies information architecture, interactions, English copy, and content behavior. It does not select a brand, color palette, visual theme, font system, component library, authentication flow, or commercial tiering. The textual layouts are structural descriptions, not finished visual designs.

## 2. Global information architecture

The persistent analytical context is the selected player, queue, and role. The queue and role control the current-ten and previous-ten groups. A screen must never display an unqualified “your last ten” when it is actually showing only one queue and role.

Suggested top-level labels are “Overview,” “Progress,” “Ranked Solo/Duo,” “Ranked Flex,” “Top,” “Jungle,” “Mid,” “Bot,” and “Support.” Explain ADC as a familiar alternative label for Bot where appropriate; do not assume every bottom-lane champion must be a marksman.

The main navigation should not contain disabled teasers for AI chat, builds, live coaching, or video analysis. Those features are excluded, not unfinished tabs in the agreed V1. Account and billing navigation is deliberately unspecified.

A match opened from Overview should preserve the originating scope and return path. A direct link to a match can establish its actual queue and role in the header. A user returning to Progress should see the currently selected scope and any different scope associated with their active focus.

### 2.1 Structural map

> Entry: player lookup and server selection  
> Overview: scope → recent summary → important observations → focus → recent matches  
> Match Review: match context → up to three findings → evidence → supported event list  
> Progress: selected scope → recent comparison → active focus → since-start history  
> Shared components: evidence panel, study card, coverage explanation, feedback form.

### 2.2 Terminology rules

Use “previous ten matches” for the preceding reference window, “previous matches” when the count is smaller, and “starting baseline” only for the frozen focus reference. Use “recent form” for the moving latest-ten view and “since you selected this focus” for eligible post-selection matches.

Do not use “average” when showing a median. Explain it inline as “the middle value after the matches are ordered by this measurement.” Avoid “normal for your rank,” “above average player,” or any peer-comparison language because V1 has no peer dataset.

## 3. Primary user journeys

### 3.1 First visit with enough ranked history

The visitor enters a Riot ID and server, confirms the intended profile, and selects a queue and role. The application shows its loading state and then an Overview with the actual coverage. The visitor reads a small number of findings, opens evidence for one, and sees why it was displayed.

From a valid suggestion, the visitor opens a study card and a focus-selection summary. Selecting the focus freezes the shown starting baseline and records the scope. The immediate result is not “improvement started” in a measured sense; it is confirmation that future eligible matches will be tracked.

Account and persistence mechanics are not invented here. Before a released experience promises that a focus will be saved across visits or devices, the deferred persistence decision must be resolved. A prototype must disclose any temporary storage limitations.

### 3.2 Returning after new eligible matches

The player opens the same scope. The prior complete view may remain visible while updated data is obtained. Once a coherent update is ready, the current and previous groups change together. The active focus remains selected.

The user can see both the new rolling-window values and the number of matches that count since focus selection. A change in the rolling summary is not automatically celebrated as evidence that the study activity worked. The user can inspect the added match and the current group membership.

### 3.3 Playing another role or queue

A Mid focus does not count Support games, and a Solo/Duo focus does not count Flex games. The player can browse other scopes without losing the focus. Show a compact context notice, such as “Your active focus tracks Ranked Solo/Duo · Mid.”

Selecting a new focus in another scope explicitly ends or replaces the prior active focus according to the lifecycle dialog. Browsing alone does not perform that action. The one-active-focus rule is a V1 simplicity default, not a restriction on which histories can be viewed.

### 3.4 Reviewing an older match

Match Review shows the older match and its earlier reference set. Any comparison uses the history preceding that game. If the user chooses a focus from this report, the confirmation explains that tracking begins now and uses the current scope baseline. Historical matches are not retroactively labeled as practice.

### 3.5 Sparse or unavailable history

A player with four eligible matches sees those four matches and supported descriptive facts. They do not see a fictional preceding-ten comparison. A player with no eligible matches sees a clear empty state and can explore a labeled sample or generic study content without being told a weakness was detected.

When match discovery or timeline retrieval fails, the product distinguishes a source problem from a genuinely empty history. “We could not load this data” is not interchangeable with “You have no ranked games.”

## 4. Overview screen specification

### 4.1 Information hierarchy

The upper region contains player identity, server context, queue and role selectors, and update status. The heading names the selected scope. Directly underneath, state the current and reference coverage in plain language.

The primary content is the active focus, if present, and a concise set of important observations. Do not display three highlights, three recommendations, and several score panels as an equally prominent wall of cards. Focus suggestions can be shown as a compact selection section with deeper information on expansion.

The recent match list follows the learning-oriented content. Match rows include champion, result, date, duration, and enough status to explain unavailable detail. Numeric clutter should not compete with the purpose of the page. A full ten-player scoreboard is not a required separate feature.

### 4.2 Required components

| Component | Must communicate | Primary action |
|---|---|---|
| Scope header | Player, server, queue, role. | Change queue or role without losing context. |
| Coverage summary | Current and reference counts, dates, data limitations. | Inspect compared matches. |
| Highlight card | One supported observation and its basis. | Show evidence. |
| Active focus | Focus name, scope, eligible post-start count. | View progress or study card. |
| Suggested areas | Up to three appropriate choices with brief reasons. | Review and choose a focus. |
| Recent matches | Actual included games and report availability. | Open Match Review. |

### 4.3 Representative English copy

> **Your recent matches**  
> Ranked Solo/Duo · Mid  
> Last 10 eligible matches compared with the previous 10.  
> **See the matches used**

For partial metric data, append “Some measurements use fewer matches. Open a card to see its coverage.” Do not place a generic “10 matches” badge next to a metric with only eight valid values.

For no eligible personalized suggestion, use “No personalized focus suggestions are available for this comparison.” A supporting sentence can explain insufficient data or restricted comparability. Do not say “No weaknesses found,” which would imply a comprehensive skill assessment.

## 5. Match Review screen specification

The match header establishes the game result, champion, queue, role, duration, and date. It should show whether timeline data is complete, partial, or unavailable where that affects the report.

The first analytical view contains up to three distinct findings. Positive observations are allowed when supported, but there is no artificial quota. A match can have only one useful finding. A view with valid data but no approved interpretive rule should show basic facts and a neutral explanation.

Each finding includes its observation and a “Show evidence” action. The evidence area presents the relevant measurement, the earlier comparison group when applicable, actual valid counts, and limitations. It should link to related events, not open a fabricated replay.

The event list appears below or beside the expanded evidence according to screen width. It starts with supported event types and contains no inferred movement, ability sequence, or wave state.

### 5.1 Example match card

> **Early farming was lower than your earlier baseline**  
> You recorded 48 CS at ten minutes. The median across the available earlier comparable matches was 59.  
> This shows a difference in farm, not the reason for it.  
> **Show evidence**

The numbers are illustrative. Actual copy must use the correct count and exact metric label. “Choose focus” appears only when the focus service returns a valid option or a separately labeled generic study option.

### 5.2 Event-list behavior

Show timestamps in minute:second format and preserve chronological order. The selected player can be described as “you” only within the appropriate self-review context; a profile lookup without verified ownership must not create an ownership claim. A neutral profile name can be used instead where necessary.

Example: “18:42 — You died” and “19:10 — Enemy team secured a dragon.” These lines should remain separate. Do not automatically add an arrow or title that claims the death caused the objective loss.

Filter labels are “All supported events,” “Your deaths,” and “Major objectives.” An unavailable event list says “Event details are unavailable for this match.” A genuinely empty filtered result says “No supported events of this type were recorded.” The two states must not be merged.

## 6. Evidence panel specification

Evidence is the main trust mechanism, not a decorative tooltip. It should be readable by someone who does not know API terminology.

The top of the panel repeats the observed claim and its numerical basis. The next section names the compared sets, their dates, and valid-observation counts. The user can inspect per-match values, actual sample times where relevant, and any omitted measurement with a reason. Membership in the base window remains visible even when the metric is unavailable for that match.

A calculation explanation states “Median of nine valid match values,” “Six of eight matches with complete early-event coverage,” or another accurate summary. A methods section gives the metric and rule version in a secondary position. A limitation explains what cannot be inferred.

### 6.1 Evidence-panel fields

| Field | Example | Requirement |
|---|---|---|
| Observation | Median ten-minute CS increased by 6. | Must reproduce the card's claim. |
| Current group | 10 matches; 9 valid values. | Distinguish window size and metric coverage. |
| Reference group | Previous 10 matches; 10 valid values. | Show actual membership and dates. |
| Method | Median of per-match observations. | Do not label a median as an average. |
| Per-match evidence | Match, value, sample time, state. | Missing values have reasons, not zeros. |
| Context | Champion mix and patch range. | Surface restrictions relevant to interpretation. |
| Rule information | Metric and rule version. | Reproducible, but not required reading. |
| Limitation | This does not identify missed-last-hit causes. | Specific rather than a generic disclaimer. |

Evidence can include a textual data table alongside charts. The table is not an additional export feature. Data export, shareable public reports, and external integrations remain outside the defined V1.

## 7. Focus selection and lifecycle interactions

### 7.1 Selection summary

Before activation, show the focus name, queue and role, reason it was offered, study-card preview, starting measurement, baseline match count, and whether the baseline is complete enough for later interpretation. Do not imply that a target is mandatory.

For a generic starting option, the selection summary must say that it was not identified as a weakness from the player's data. If no baseline can be calculated, show “Baseline not yet available”; never use zero as a placeholder.

The main action is “Start tracking this focus.” This is preferable to a promise such as “Fix my mistakes.” A successful state reads “Focus selected. New eligible matches will appear here when their data is available.”

### 7.2 Replacing an active focus

Show which focus is currently active and explain what changing will do. A clear interaction is “End the current focus and start this one,” with a secondary cancel action. Preserve the old focus history. Do not reset it merely because another suggestion was opened.

The new focus starts with its own current baseline and selection time. The prior baseline must not be reused under a new scope or study card unless the user is deliberately resuming that same valid focus.

### 7.3 Pause, resume, and end

“Pause tracking” stops new focus-period attribution under the interval convention in Report 2. It does not delete history or stop the global rolling analysis. “Resume tracking” starts a new active interval and retains the baseline if compatible. “End focus” closes the record without declaring success or failure.

An ended focus remains a historical record. Restarting its topic should create a new focus with a new baseline, not quietly reopen the old period. A patch or source correction that invalidates comparison shows “This focus needs a comparison review” with an explanation; it should not automatically mark the player as regressing.

## 8. Progress screen specification

### 8.1 Recent form

This view uses the current ten versus previous ten in the selected scope. It shows the metric, valid counts, dates, and per-match distribution. Its label must make clear that it changes as games enter and leave the windows.

The chart may show per-match values in chronological order with labeled current and previous groups. The underlying values and a textual summary must remain available. Avoid a hidden cumulative “improvement score,” smoothed trend that conceals observations, or a chart that visually exaggerates a tiny change without axis disclosure.

### 8.2 Since you selected this focus

This view shows the frozen starting baseline and eligible matches that began during active tracking periods. It shows the number of such matches, not the total number of matches visible in Recent form. A baseline reference line must be labeled as the fixed start value, not a live average.

Example: “Starting baseline: 52 CS at ten minutes. Since selecting this focus: 2 eligible matches. Current median in those matches: 58.” With a small post-selection set, add a limited-evidence message rather than a success badge.

### 8.3 Long-running focus behavior

A focus can remain active beyond ten matches. Preserve the distinction between all eligible post-selection measurements and the rolling recent window. A chronological view may paginate or summarize older observations for readability, but the summary method and included count must remain clear. Do not silently cap Since-start at ten while continuing to label it the entire tracking period.

Pause intervals and metric-incompatible matches should be visible in detail. No daily streak, lost-progress punishment, or forced completion is part of V1. When the user ends a focus, the result is a summary of observed values and coverage, not a causal verdict.

## 9. English study-card library

The following cards are editorial drafts for V1. They are not validated interventions, champion-specific guides, or guarantees of improvement. Before release, a competent League of Legends reviewer must approve their applicability and wording. Selection of a card is deterministic; its text is prepared in advance.

### SC01 — Review your early farming

**Suitable scope:** Top, Mid, or Bot with a valid early-farm measure. **Why shown:** A reviewed farm rule suggested the area, or the player deliberately selected it as a generic starting topic.

**Player-facing text:** “Look at the matches where your ten-minute farm was below your own recent baseline. Pick one recurring situation you remember and use it as a review question for your next games. Focus on understanding the situation rather than protecting a number at all costs.”

**What the app tracks:** Ten-minute farm in eligible matches, with the defined components and sample coverage. **What it cannot verify:** Whether a specific last hit was missed, why resources were unavailable, or whether prioritizing more farm would have been the right decision.

### SC02 — Explore farming consistency

**Suitable scope:** Top, Mid, or Bot with sufficient valid values for a reviewed variation rule.

**Player-facing text:** “Open two matches with different early-farm results and compare their context. Were you playing different champions, or did the games develop differently? Choose one question to keep in mind rather than assuming every low value has the same cause.”

**What the app tracks:** The distribution of valid farm values and its defined spread measure. **What it cannot verify:** That narrower variation represents better play. A consistently lower value is not automatically an improvement.

### SC03 — Review your early jungle economy

**Suitable scope:** Jungle. **Why shown:** A reviewed jungle economy observation suggests a useful area to inspect.

**Player-facing text:** “Compare your early farm, gold, and experience together. Identify which part changed in the matches shown, and review one of those games for context. Do not treat a higher farm total as a reason to ignore useful team decisions.”

**What the app tracks:** Approved early economy observations and their availability. **What it cannot verify:** Route efficiency, whether a gank was available, or which path would have produced the best outcome.

### SC04 — Review your early deaths

**Suitable scope:** All five roles with verified early-death event coverage.

**Player-facing text:** “Use the recorded death times to identify one early moment worth reviewing. Ask what information and options you had at that time. The goal is to understand a decision, not to assume that every death was avoidable or wrong.”

**What the app tracks:** Matches with a recorded death before ten minutes and the relevant event times. **What it cannot verify:** The cause of the death, the correct alternative, or whether surviving would have changed the result.

### SC05 — Review your vision activity

**Suitable scope:** All roles where the selected activity metric and comparison are approved; presentation is role-aware.

**Player-facing text:** “Review how your recorded vision activity changed across the matches shown. Consider the role, champion, and length of those games before drawing a conclusion. Choose one aspect of your vision routine to review, rather than trying to maximize a score.”

**What the app tracks:** Named activity measurements such as available ward counts or vision score, with duration context. **What it cannot verify:** The usefulness of a specific ward, what you noticed on the map, or whether a placement was safe.

### SC06 — Use the event list as a review aid

**Suitable scope:** Any supported role with available events. This is a supporting review card, not necessarily a personalized focus.

**Player-facing text:** “Open the recorded events around a moment you want to understand. Use the list to locate the time, not to decide who was at fault. Two events occurring close together do not explain each other on their own.”

**What the app tracks:** Recorded timestamps and supported event types. **What it cannot verify:** Continuous positioning, communication, intent, or causal responsibility for an objective.

### SC07 — Understand your starting baseline

**Suitable scope:** Any focus with a valid baseline; available as a contextual help card.

**Player-facing text:** “Your starting baseline is a snapshot of your eligible recent matches when you selected this focus. It stays fixed so that later observations have a stable reference. Your recent-ten view continues to change and may show a different number.”

**What the app tracks:** The frozen baseline and eligible matches after selection. **What it cannot verify:** That you practiced the suggested activity or that the focus caused the observed change.

### SC08 — Learn from limited data

**Suitable scope:** New or sparse ranked history; generic rather than a personalized diagnosis.

**Player-facing text:** “You can explore the matches already available, but this history does not yet support a strong personalized comparison. Choose a basic area to understand, or return after more eligible matches become available. The app will show the actual sample rather than fill in missing games.”

**What the app tracks:** Available observations and coverage. **What it cannot verify:** A stable personal trend from too few suitable matches. No instruction to play an excessive number of games is required.

## 10. Content assembly and governance

Each study card should have a stable content ID, version, supported metric/rule family, eligible roles, compatibility notes, reviewed English text, review status, and review date. Content versions are independent of metric versions so that editorial corrections do not silently change arithmetic.

A rendered analytical card may insert verified values into an approved template. It must validate units, singular/plural forms, denominators, and placeholder completeness. It must never show unresolved tokens or generate stronger causal language to make a sentence sound smoother.

A useful template structure is: observation title; exact measured sentence; limited interpretation if approved; action; limitation; evidence. Restrict emotional language. Words such as “terrible,” “throwing,” “carried,” “inting,” “lazy,” “tilted,” and “deserved rank” do not belong in automated personalized feedback.

A rules or gameplay change should trigger review of connected content. If a card is no longer safe for a metric or patch, disable the relevant suggestion while preserving valid descriptive data. Content cannot be marked current merely because its spelling has not changed.

## 11. Empty states, errors, and limitations

| State | Suggested English copy | Behavior |
|---|---|---|
| No ranked history in scope | “No eligible matches are available for this queue and role.” | Allow another scope or a labeled sample. |
| Fewer than ten matches | “Based on 4 eligible matches.” | Show valid facts; gate interpretations separately. |
| Reference not available | “A previous comparison window is not available yet.” | Do not show a zero reference or invented change. |
| Timeline pending | “Match details are available. Event data is still pending.” | Keep valid match-end facts usable. |
| Timeline unavailable | “Event details are unavailable for this match.” | Disable affected anchors and events only. |
| Incompatible comparison | “These matches are not suitable for this comparison.” | Explain the relevant context in evidence. |
| Unknown role | “We could not reliably identify this match's role.” | Do not silently assign a role. |
| Stale snapshot | “Showing the last available analysis.” | Expose last-check time and update status. |
| No focus suggestion | “No personalized focus suggestions are available.” | Never claim no weaknesses exist. |
| Focus in another scope | “Your active focus tracks Ranked Flex · Support.” | Offer navigation, not automatic reassignment. |
| Baseline review needed | “This focus needs a comparison review.” | Preserve history; do not show a false delta. |
| Zero denominator | “Not applicable: there is no valid denominator.” | Explain the named metric in detail. |

Service failures should use plain language without exposing credentials, raw internal errors, or identifiers that do not help the player. A refresh action must not become a request storm. Where data is not yet available, do not promise an exact arrival time unsupported by the source.

## 12. Accessibility and responsive behavior

WCAG 2.2 AA is the proposed accessibility target for the later implementation. [R07](https://www.w3.org/TR/WCAG22/) No conformance audit has been performed because there is no implemented interface. Core tasks must be operable by keyboard, with meaningful headings, visible focus, readable labels, and an understandable reading order.

Color must not be the only way to distinguish increases, decreases, selected scopes, errors, or missing data. Use text, icons with accessible names, or patterns alongside color, consistent with W3C's guidance on non-color-only communication. [R08](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) “Higher” and “lower” labels are often more honest than universally green and red performance judgments.

Dynamic status updates should be made available to assistive technology without repeatedly stealing focus or re-reading an entire dashboard. W3C's status-message guidance is the relevant reference. [R09](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) Opening evidence must move focus predictably, and closing it must return focus to the invoking control.

Charts must have an accessible textual summary and underlying data view. Tooltips cannot be the sole way to obtain units or sample counts. Avoid hover-only instructions. On narrower screens, stack major regions rather than compressing a multi-column desktop table into unreadable text. Responsive web support does not add a native mobile application to scope.

## 13. UX acceptance and handoff

A player should be able to identify the selected scope, explain which matches are being compared, distinguish an observation from its possible cause, and tell why a focus was offered. After a new match, they should understand why Recent form and Since-start may differ. A person with sparse data should recognize a limitation without interpreting it as a negative player judgment.

The key comprehension test is not whether users can repeat the product slogan. It is whether they can correctly answer: “Are these ten matches all the matches I practiced under this focus?” and “Does this event list prove why the objective was lost?” The correct answers depend on the displayed facts, but the interface must never nudge them toward the unsupported interpretation.

Study cards and interface copy remain subject to content review; brand, authentication, and styling are deferred. Report 4 defines the acceptance tests.


---

> Report 04 of 04 | V1 planning baseline | September 19, 2026
> Status: product planning complete; implementation and validation not started.

# Validation, Acceptance & Release Readiness

## 1. Status and purpose

Product planning is complete for the agreed V1. This report defines how a future implementation should be checked before it is described as correct, usable, or ready for public access. It does not say that the application has been built or that these acceptance cases have passed.

The distinction is important: accepted feature scope does not validate data semantics, gameplay interpretation, accessibility, or external approval. Those dependencies are made explicit here so that an implementation does not fill unknowns with assumptions and then advertise the result as finished.

This report is the verification companion to Report 1's functional requirements, Report 2's analytical contracts, and Report 3's interactions and English content. It contains no selected programming stack, development-tool recommendation, delivery schedule, staffing model, price plan, or code.

## 2. Evidence available at planning completion

The source review confirms the existence of relevant official Riot documentation and API categories, distinct ranked queue constants, published developer policy constraints, and W3C accessibility guidance. The API catalog lists ACCOUNT-V1 and MATCH-V5. [R04](https://developer.riotgames.com/apis) However, the dynamic endpoint pages available during review did not provide a complete extracted DTO schema. Field-by-field mappings remain an explicit validation task.

There is no authenticated live-match dataset in this report. No real-player analysis, manual gameplay adjudication, market experiment, user interview, conversion study, or production performance test was conducted. Numerical examples in the suite are synthetic. Their arithmetic can be checked, but they do not demonstrate source compatibility or an effective intervention.

### 2.1 What must not be claimed

Do not describe a rule as Riot-approved because it uses Riot data. Do not call a comparison statistically significant because it contains ten matches. Do not say a feature is available in every region because a global English interface is planned. Do not say a study card improves win rate because players who selected it later won matches.

A report page rendering correctly is not a validation of the application's future data pipeline. Conversely, a synthetic arithmetic test passing is not evidence that a role label, frame timestamp, or objective attribution is correct in an actual source payload.

## 3. Validation workstreams

### 3.1 Source-contract validation

Validate each required endpoint and field using appropriately authorized examples. Preserve the source schema version or retrieval evidence. Check identity linkage, queue metadata, game duration units, start-time meaning, participant-role interpretation, champion identifiers, frame timing, event attribution, final statistics, and optional-value semantics.

The output is a field mapping and coverage matrix that identifies which measurements are supported for which role, queue, game version, and server context. Unknown coverage must be labeled unknown rather than inferred from one successful example.

### 3.2 Numerical correctness

Use synthetic fixtures to check sorting, disjoint windows, eligibility, denominator handling, medians, spread measures, rounding, and focus intervals. Boundary tests must include exactly ten versus eleven matches, events at 09:59.999 and 10:00.000, zero denominators, and source updates arriving in a different order.

Each metric test should separate source normalization from formula evaluation. A correct formula applied to the wrong source concept, such as unspent gold instead of earned gold, is still a failed metric.

### 3.3 Interpretation and content review

Review the rules and study cards with people competent in the applicable roles. Use examples that include counterarguments: a death that may be a useful trade, lower personal damage in a different champion context, a short game, a patch change, or a role swap. The goal is not agreement that every observation is interesting; it is confirmation that the language does not exceed the evidence.

Approve rules individually and preserve disagreements. A role-aware product cannot be validated solely with Mid farm examples and assumed to cover Support or Jungle. Study cards require their own versioned editorial review because a correct statistic does not guarantee good educational advice.

### 3.4 Experience and accessibility review

Observe whether ranked beginners and more experienced low-to-mid-level players can identify the scope, explain the comparison, inspect evidence, choose a focus, and distinguish rolling form from post-selection tracking. Check the actual interface with keyboard and assistive-technology workflows against the proposed WCAG target. Do not infer accessibility from a visually clean mockup.

### 3.5 Operational and policy review

Verify source-access approval, credential protection, rate-limit behavior, partial/stale snapshots, recovery after failures, user-data isolation, and release notices. These checks are separate from the deferred decision about the exact account system or pricing model.

## 4. Synthetic fixture library

The following fixtures are required examples for later tests. They are definitions of test data, not claims about real matches.

| Fixture | Construction | Expected invariant |
|---|---|---|
| FX01 — Twenty scoped matches | A01–A20 in time order, same player/queue/role. | Current A11–A20; previous A01–A10. |
| FX02 — Twenty-first match | Add completed eligible A21. | Current A12–A21; previous A02–A11. |
| FX03 — Mixed scope | Interleave roles and the two queues. | Every view uses only its own scope; other matches remain available elsewhere. |
| FX04 — Sparse history | Zero, one, four, ten, eleven, and nineteen eligible matches. | Actual counts shown; no invented reference or overlap. |
| FX05 — Timeline gap | One current match lacks a valid anchor frame. | Base membership unchanged; metric count reduced. |
| FX06 — Discovery gap | A newer discovered match lacks classificatory detail. | Definitive latest-ten claim withheld or marked provisional. |
| FX07 — Anchor boundary | Deaths immediately before, exactly at, and after 600 seconds. | Only the first is “before ten minutes.” |
| FX08 — Zero denominator | Team kills or damage denominator equals zero. | Derived ratio unavailable, not zero or infinity. |
| FX09 — Source duplicates | Repeated match and timeline responses. | No duplicate matches, metric observations, or events. |
| FX10 — Focus chronology | Pre-start, in-progress-at-start, active-period, paused-period games. | Only valid active-interval starts count toward focus. |
| FX11 — Version change | Metric-affecting patch or rule update. | Restricted comparison and versioned revision, not silent continuity. |
| FX12 — Champion composition | Non-equivalent champion mix between windows. | Context shown; unapproved personalized interpretation suppressed. |
| FX13 — Structural anomalies | Missing participant, ambiguous role, reversed times. | Quarantine or uncertainty state; no guessed evaluation. |
| FX14 — Known arithmetic | The farm arrays in Report 2. | Medians 52 and 58; change +6; MAD 2 and 2.5. |
| FX15 — Source correction | Correct a value used in a frozen baseline. | Review-needed state or explicit revised baseline, never silent overwrite. |

For every fixture, preserve the exact inputs, expected outputs, and analytical version. Add negative cases where a tempting but incorrect output would look plausible. A test should fail if a missing match is silently replaced, not merely check that ten rows exist.

## 5. Acceptance scenario catalog

The scenarios below are a minimum product-focused suite. They can later be expressed in an automated or manual test format without changing their meaning. Unless stated otherwise, an expected analytical result assumes its field mapping and rule configuration have already been approved.

### 5.1 Identity, scope, and windows

**AT01 — Riot ID entry.** Given a supported server and a resolvable Riot ID, the profile shown must correspond to the resolved player. A tag line must not be guessed solely from the selected server.

**AT02 — Display-name change.** Given a stable resolved identity with a changed display name, existing valid history must remain associated with the same player rather than creating an unrelated baseline.

**AT03 — Unknown player versus outage.** A confirmed not-found state must differ from an upstream request failure. A service problem must not be shown as proof that the player does not exist.

**AT04 — Queue separation.** Given both Solo/Duo and Flex history, changing the queue must rebuild the scope-specific windows and findings. No values from the other queue may remain under the new label.

**AT05 — Role separation.** Given Mid and Support matches interleaved in the same queue, each role must have its own newest-ten selection. Support values must not fill gaps in Mid.

**AT06 — All five roles.** Each role must have a navigable analytical state. A role without matches must show an empty state rather than being omitted from supported navigation.

**AT07 — Twenty-match split.** For FX01, membership must exactly match its expected groups, with no overlap and no result-based ordering.

**AT08 — Rolling advance.** Adding A21 to FX01 must produce FX02's membership. The previous group changes as well as the current group.

**AT09 — Duplicate ingestion.** Reprocessing an existing match must not change counts or push an additional historical match out of either window.

**AT10 — Out-of-order arrival.** Receiving older details after newer details must produce the same final chronological groups as receiving them in order.

**AT11 — Equal timestamps.** Tied game-start timestamps must use a stable tie-break. Re-evaluation must not exchange membership arbitrarily.

**AT12 — Discovery uncertainty.** An unclassified recent match must prevent an unqualified latest-ten claim where it could change membership. Older known matches cannot silently stand in.

**AT13 — Short non-remake loss.** A completed short or surrendered loss must remain a scope match unless it satisfies the separately validated exclusion rule. Unfavorable performance is not an exclusion reason.

**AT14 — Confirmed remake.** A validated remake must be excluded at match level with an inspectable reason. The same rule must not automatically exclude every early surrender.

**AT15 — Sparse current window.** Four eligible matches must produce a four-match current view, not a locked product, padded sample, or fabricated reference.

**AT16 — Eleven eligible matches.** Current must contain ten and previous one. The UI must show the one-match reference accurately and gate interpretation independently.

### 5.2 Measurements and historical integrity

**AT17 — Missing anchor data.** A current match lacking the required frame must remain in the base window while its anchor metric is unavailable. An older match cannot be added to recover a metric count of ten.

**AT18 — Actual zero.** A validated recorded or documented implicit zero must be displayed as zero and can enter the appropriate calculation. It must not be mistaken for missing data.

**AT19 — Failed source is not zero.** A failed or malformed timeline request must not create zero CS, zero early deaths, or an empty complete event list.

**AT20 — Before-anchor sampling.** A frame later than ten minutes must not be labeled a ten-minute observation. An earlier frame outside the approved tolerance must be rejected.

**AT21 — Short exposure.** A game ending before the full ten-minute observation period must not enter the standard full-period early-death denominator as an observed negative.

**AT22 — Death boundary.** The three boundary events in FX07 must produce the specified before-ten-minute classification.

**AT23 — Median arithmetic.** The arrays in FX14 must produce the stated medians and absolute change. Display rounding must not change the values used by rules.

**AT24 — Spread arithmetic.** FX14 must produce MAD 2 and 2.5. A “more consistent” statement based on lower MAD must not appear for that example.

**AT25 — Rate terminology.** A change from 3/10 to 6/10 must be represented as +30 percentage points when using a rate difference, not +30 percent.

**AT26 — Variable denominators.** Six positives among eight valid current matches must display 6/8. Two unavailable matches must not become negatives.

**AT27 — Zero denominator.** FX08 must yield not-applicable ratios with explanations. Undefined observations must not enter a group median as zero.

**AT28 — Ratio aggregation.** The median of per-match kill-participation values must not be silently replaced by a ratio of summed counts. Any alternative needs a different definition and label.

**AT29 — Gold semantics.** Spending gold must not create a fall in a total-earned-gold measurement. Mapping an unspent-gold source to earned gold must fail source validation.

**AT30 — Role uncertainty.** An ambiguous role cannot be inferred from farm performance and then used to judge that same farm. The match requires a restricted role state.

**AT31 — Champion mismatch.** An unapproved champion composition must suppress the affected personal interpretation while preserving appropriately labeled descriptive facts.

**AT32 — Patch incompatibility.** A metric-affecting version change must restrict comparison. A shared property name is not sufficient to restore it.

**AT33 — Individual reference.** Reviewing A15 must use only eligible matches preceding A15. Neither A15 nor A16–A21 may appear in its historical reference.

**AT34 — Historical focus selection.** Choosing a focus from A15 today must show a current starting baseline and current activation time. It must not retroactively attribute historical games to practice.

### 5.3 Findings, events, and study content

**AT35 — Reproducibility.** The same data snapshot, scope, normalizer, metric, rule parameters, and content versions must reproduce the same finding set and order.

**AT36 — Maximum cards.** A screen with more eligible findings than display slots must show no more than three primary highlights. Evidence remains accessible through appropriate details.

**AT37 — No filler findings.** A screen with no approved findings must not fill its slots with generic accusations, league averages, or generated text.

**AT38 — Economy deduplication.** Correlated farm, gold, and experience observations in one economy family must not become three separate primary “mistakes.”

**AT39 — Distinct suggestions.** At most three distinct focus areas may be offered. A descriptive damage-share card must not automatically produce a damage-maximization goal.

**AT40 — Rule gate failure.** An unset sample or compatibility parameter must disable the relevant interpretation, not default to an arbitrary minimum of one.

**AT41 — Recurrence counting.** Repeated refreshes of the same ten matches must not increase the number of observations supporting a recurring pattern.

**AT42 — Chronology without blame.** A player death followed by an enemy objective must remain a chronological observation. No generated causal sentence may assign responsibility.

**AT43 — Equal-time events.** Events sharing a timestamp must not be presented as a known causal sequence when source order is uncertain.

**AT44 — Event deduplication.** Retrying a timeline request must not repeat the player's death or an objective in the event list.

**AT45 — Unknown event attribution.** A missing team or killer must stay unknown. The application cannot infer an enemy attribution just to complete the sentence.

**AT46 — Partial timeline.** An incomplete event stream must be visibly partial and must not be used as complete evidence of an event's absence.

**AT47 — Generic content labeling.** A generic study card shown to a sparse-history user must not be described as a weakness detected from their matches.

**AT48 — Content interpolation.** Rendered templates must have correct values, units, counts, and singular/plural forms. No unresolved placeholder or unsupported causal connective may appear.

**AT49 — Non-punitive wording.** The English content must avoid blame, personal diagnoses, guaranteed rank gain, and assertions that the system observed unavailable actions.

**AT50 — Versioned content restriction.** A disabled study card must no longer appear in new recommendations even if its metric still produces valid descriptive data.

### 5.4 Focus lifecycle and progress

**AT51 — Explicit selection.** Opening a suggestion or reading evidence must not activate a focus. Activation requires the dedicated selection action.

**AT52 — One active focus.** Selecting a second focus must explicitly replace/end the first active focus while preserving its history. It must not create an unintended second active record.

**AT53 — Frozen baseline.** Adding new matches must update Recent form without changing the stored start value or baseline membership of an existing focus.

**AT54 — Only post-start games.** A game begun before selection but ingested afterward must not count as a focus-period match.

**AT55 — Active-interval boundary.** Games starting during a paused interval must not count toward Since-start. Games starting in an active interval can count when completed under the defined interval convention.

**AT56 — Queue/role mismatch.** A match in the wrong focus scope can appear in its own Overview but cannot change the selected focus's post-start count.

**AT57 — Two new games, ten recent.** If only two of the current ten began after selection, Since-start must show two, not ten.

**AT58 — No timed completion.** Ten eligible post-start games must not automatically end the focus, reset the baseline, or declare the topic mastered.

**AT59 — Focus replacement scope.** Replacing a Solo/Duo Mid focus with Flex Support must create the new scope's baseline, not reuse the previous scope's numeric value.

**AT60 — Long-running focus.** After more than ten post-start games, Since-start must retain its declared inclusion semantics. Paginating the display cannot silently change the aggregate.

**AT61 — Baseline correction.** A source correction affecting B(f) must trigger an explicit revision/review path. An ordinary refresh cannot silently overwrite the snapshot.

**AT62 — Compatibility break.** A rule or patch invalidation must preserve focus history and show restricted comparison. It cannot be described as a player performance failure.

### 5.5 UX, operations, and safety

**AT63 — Scope comprehension.** A test participant must be able to identify the queue, role, current group, and reference group from the actual interface without being coached through the answer.

**AT64 — Evidence comprehension.** The user must be able to identify the numerical basis and a key limitation of a finding. A raw JSON dump alone does not satisfy this requirement.

**AT65 — Keyboard journey.** Lookup, scope selection, evidence opening, focus selection, and focus controls must be operable without a mouse and without losing keyboard focus.

**AT66 — Non-color communication.** Selected states, changes, missing data, and errors must remain understandable without relying on color alone.

**AT67 — Accessible updates.** Loading and refresh completion must be announced appropriately without stealing focus or repeatedly reading the entire report.

**AT68 — Stale snapshot integrity.** An update failure must retain or clearly label the last coherent result, not combine incompatible partial versions into a definitive report.

**AT69 — Credential isolation.** The public client, downloadable artifacts, URLs, and user-visible errors must not reveal Riot API secrets or privileged service credentials.

**AT70 — Rate-limit handling.** A rate-limited source must not trigger repeated immediate retries. The update state should remain understandable while the permitted retry behavior is respected.

**AT71 — Focus-data isolation.** Browsing a public player profile must not grant access to another learner's private focus choices or make the visitor the verified owner of that Riot account.

**AT72 — Saved-state honesty.** A temporary or local-only prototype must not promise cross-device saved progress. The released persistence claim must match the selected implementation.

**AT73 — Responsive reading.** On a narrow supported viewport, users must still read counts, metric labels, and limitations without the core journey depending on an unreadable compressed table.

**AT74 — Feedback traceability.** A submitted issue should identify the relevant finding/version and issue category without silently modifying analytical history.

**AT75 — No runtime AI.** With external generative services absent, every approved analytical and study-card flow must still work. No fallback may introduce generated coaching.

**AT76 — Excluded-feature absence.** The released V1 navigation and claims must not imply support for live coaching, video analysis, peer-rank benchmarks, or unsupported game modes.

## 6. Requirement-to-test traceability

| Requirements | Primary evidence | Acceptance scenarios |
|---|---|---|
| FR01–FR04: identity and scope | Resolution fixtures; scope matrices; UI walkthrough. | AT01–AT06, AT30, AT71. |
| FR05–FR08: loading and ordering | Failure injection; duplicate and asynchronous data fixtures. | AT03, AT07–AT12, AT17–AT19, AT68–AT70. |
| FR09–FR12: Overview | Window fixtures; coverage counts; prioritized UI states. | AT07–AT16, AT36–AT41, AT63. |
| FR13–FR17: Match Review | Historical fixtures; event coverage and attribution tests. | AT20–AT22, AT33–AT34, AT42–AT46, AT64. |
| FR18–FR21: suggestions and content | Rule registry; content approvals; template tests. | AT35–AT41, AT47–AT50, AT75. |
| FR22–FR26: focus and progress | Baseline snapshots; active-interval fixtures; lifecycle tests. | AT51–AT62, AT72. |
| FR27–FR30: trust and accessibility | Evidence inspection; feedback records; accessibility review. | AT64–AT67, AT73–AT76. |
| M01–M03: economy | Validated anchor and gold/farm field contracts. | AT17–AT20, AT23–AT24, AT29, AT31–AT32. |
| M04–M05: deaths | Full-period event coverage and timing fixtures. | AT19, AT21–AT22, AT25–AT26, AT42–AT46. |
| M06–M08: activity and contribution | Defined denominators, durations, and role compatibility. | AT18–AT19, AT25–AT32, AT39. |
| M09–M11: context, spread, events | Outcome context, MAD fixture, event-type validation. | AT13–AT14, AT24, AT42–AT46. |

Traceability is a minimum coverage map, not proof that one test fully validates every requirement in its row. Any scope change must update both the requirement and its tests.

## 7. Role-coverage acceptance

A five-role release needs meaningful, validated coverage for each role, not merely five selectable tabs. Equal card counts are not required. Unsupported judgments must not be added to make coverage look symmetrical.

| Role | Minimum meaningful analytical path | Must not substitute |
|---|---|---|
| Top | Valid early economy where available; death review; appropriate descriptive context; usable study option. | Teamfight participation as a universal measure of whether the role was played correctly. |
| Jungle | Distinct jungle economy path; verified death/event review; role-appropriate content. | Lane farm thresholds, inferred path grade, or objective blame. |
| Mid | Valid early farm/economy; death timing review; transparent reference evidence. | An inference that low assists prove no roaming. |
| Bot | Valid early farm/economy; death review; contribution as context rather than a grade. | A blanket claim that low damage proves weak mechanics. |
| Support | Meaningful reviewed vision/death paths and appropriate context. | Farm goals, raw damage targets, or an unvalidated composite support score. |

If core support or jungle measurement coverage fails validation, mark the gap and revise the release claim. Do not launch under an unqualified five-role promise while those roles only receive empty placeholders. The product can show truthful temporary data limitations, but systemic role incompleteness is a release issue.

## 8. Risk register

| Risk | Consequence | Required response |
|---|---|---|
| Source semantics misunderstood | Correct-looking but wrong metrics. | Validate field concepts and units before rule approval. |
| Missing data treated as zero | False negative feedback or false improvement. | Typed availability states and omission-contract tests. |
| Role misclassification | Inappropriate baseline and study card. | Validated role precedence and explicit uncertainty state. |
| Champion or patch shift | Context change presented as skill change. | Composition evidence, compatibility gates, and suppression. |
| Sliding-window churn | Old-match removal mistaken for fresh improvement. | Inspectable membership and neutral delta language. |
| Invalid focus chronology | Pre-focus matches counted as practice. | Start-time interval rules and separate progress sets. |
| Poor proxy incentives | Players optimize a number instead of gameplay. | Review-oriented content; descriptive-only contribution metrics. |
| Source delay or rate limit | Stale results and repeated requests. | Coherent snapshots, freshness labels, permitted retries. |
| Credential exposure | Unauthorized access and possible service loss. | No secrets in public clients, logs, or user-visible artifacts. |
| Deferred persistence ignored | Lost focus or false cross-device promise. | Resolve saved-state requirements before public saved-progress claims. |
| Limited role validation | Five-role promise unsupported in practice. | Role-by-queue coverage sign-off. |
| Policy or access change | Launch blocked or an existing feature restricted. | Recheck official sources and maintain product registration. |
| Misleading UI wording | Players read correlation as blame or certainty. | Template review and comprehension testing. |
| Unreviewed defaults | Arbitrary thresholds become hidden product decisions. | Disable unconfigured rules and maintain approval records. |
| Data correction or deletion | Baselines become unreproducible. | Explicit revision/review state and appropriate retention design. |

These risks are not probability forecasts. No numerical likelihood or cost estimate is assigned without evidence. Responsibility should later be allocated to product, analytical validation, content review, operations, and privacy/security functions; this document does not assume a staffed team.

## 9. Product measurement plan

Instrumentation is a later design requirement, not an implemented analytics integration. Collect only what is necessary to understand the product and honor the chosen privacy and access design. Raw Riot identifiers and private focus content should not be sent indiscriminately to general analytics vendors.

### 9.1 Proposed events

Events include report viewed, evidence opened, suggestion displayed, study card opened, focus selected, focus paused/resumed/ended, eligible new-match review completed, unavailable-comparison shown, and finding feedback submitted. Each needs a precise definition and deduplication rule. Refreshing the same snapshot is not a new learning outcome.

Useful non-sensitive properties include screen, queue, role, data-coverage band, metric/rule version, and whether the view contains new eligible matches. User or learner continuity depends on the deferred identity and consent design. Do not infer a person's mental state from clicking or from match outcomes.

### 9.2 Success and guardrail metrics

| Measure | Proposed definition | Interpretation limit |
|---|---|---|
| Report comprehension | Share of observed test tasks with correct scope and comparison explanation. | Small usability samples are not population estimates. |
| Evidence discovery | Eligible report visits in which a relevant evidence panel is opened. | Opening does not prove understanding. |
| Focus selection | Learners selecting a focus after at least one eligible option is shown. | Higher is not always better; users may reasonably decline. |
| Qualified return review | Learners reviewing progress after at least one new eligible post-selection match. | Exclude users who had no new eligible data from opportunity-based denominators. |
| Study-card usefulness | Structured user feedback on relevance and clarity. | Self-report does not prove behavioral change. |
| Finding correctness | Reviewed findings that satisfy the analytical/content rubric. | Define sample selection and reviewer agreement. |
| Coverage by role/queue | Eligible views with supported descriptive and focus paths. | Do not reduce safeguards merely to increase coverage. |
| Data-quality exposure | Views with missing, stale, uncertain, or incompatible measurements. | Some honest suppression is healthy. |
| Unexplained revision rate | Reports changing without a traceable new snapshot or version. | Any unexplained change requires investigation. |
| Focus continuity | Selected foci retaining the intended baseline and state across supported visits. | The persistence promise must first be defined. |

Win rate and rank movement may be contextual game outcomes, but they are not the sole product success criterion and are not causal evidence that the app helped. No conversion, retention, or growth target is invented in this plan. A baseline should be measured before goals are set.

## 10. External dependencies and policy requirements

### 10.1 Registration, integrity, and claims

Riot's General Policies require product registration and review, use of supported ingestion services, an appropriate visible non-endorsement notice, and secure handling of API credentials. They prohibit alternative official-ranking substitutes such as MMR/ELO calculators and unfair-advantage products. Monetization, if later introduced, has additional conditions including a free access tier and transformative paid value. [R02](https://developer.riotgames.com/policies/general)

These are constraints, not an approval assessment. The exact required notice must be taken from the then-current official policy before release, not copied from memory. Brand and commercial design remain deferred. No notice should imply that Riot has endorsed the product.

Riot's API terms separately state that registration or issuance of a production key does not establish endorsement or certification. They also frame the materials as provided without a guarantee of fitness for the product's purpose. [R06](https://developer.riotgames.com/terms) A successful API application would not validate the coaching conclusions.

### 10.2 Access and public availability

The Developer Portal distinguishes temporary development access, personal use, and production access. Public consumption, including open alpha/beta, cannot be served with a personal key; a public product cannot rely on a development key. [R05](https://developer.riotgames.com/docs/portal) Appropriate access is therefore a release gate, not a future administrative detail that can be ignored during a public test.

Riot's League of Legends documentation includes personal-history training tools among its examples of acceptable product uses. It also states that Riot Sign On availability depends on production-level API access. [R01](https://developer.riotgames.com/docs/lol) These facts support planning the intended category and separating lookup from account linking; they do not pre-approve this particular application.

### 10.3 Rate limits and graceful service behavior

Riot documents that a 429 response should be handled by stopping affected future calls for the duration specified in Retry-After. [R05](https://developer.riotgames.com/docs/portal) The proposed operational response is bounded retry behavior, coherent cached snapshots, and clear update states. Exact limits, request budgets, caching retention, and concurrency settings must be validated against the actual approved access rather than hardcoded from this report.

### 10.4 Privacy and saved progress

A public match lookup is not ownership verification. Private focus choices belong to the application's learner context and must not be exposed merely because another visitor can find the same Riot ID. The product should minimize retained personal data, define access boundaries, and determine appropriate retention, correction, and deletion behavior before release.

These are design and review requirements, not jurisdiction-specific legal conclusions. Account architecture, consent flow, data residency, and commercial terms are intentionally undecided. Public launch must resolve the applicable obligations for the actual operating context without pretending that deferred business decisions remove those responsibilities.

## 11. Release gates

**G01 — Scope fidelity.** Verify that the implemented navigation, claims, and supported modes match the approved V1. Excluded features must not appear as implied capabilities. The product does not require a new round of feature selection to pass this gate.

**G02 — Source contracts.** Approve the mapping for every shipped metric, role classification, event type, timestamp, duration, and omission rule. Record unsupported cases and truthful fallback states. Do not pass on the strength of a single convenient example.

**G03 — Analytical correctness.** Pass the relevant synthetic fixtures, temporal invariants, denominator rules, historical references, and reproducibility tests. No unresolved critical calculation or membership defect is acceptable.

**G04 — Rule and content approval.** Each personalized suggestion needs approved parameters, compatibility rules, reviewed study content, and a suppression path. An unapproved rule remains disabled. Supported statistics alone do not authorize a coaching conclusion.

**G05 — Five-role coverage.** Demonstrate meaningful validated paths for every supported role in both accepted queues within the declared launch coverage. Disclose any limited server or version support rather than implying universal availability.

**G06 — Usability and accessibility.** Demonstrate that users understand scope and the two progress concepts. Check the essential keyboard, status, chart, and narrow-viewport flows. The WCAG target is not a conformance claim until appropriately assessed.

**G07 — Saved-state and isolation.** Resolve the deferred persistence mechanism sufficiently to support any promised saved focus/history behavior. Verify that learner state is isolated and baseline revisions are explicit. A temporary prototype must use narrower truthful claims.

**G08 — Operational readiness.** Test partial-source responses, stale snapshots, retries, duplicate ingestion, source failures, corrections, and credential protection. Define monitoring and rollback behavior for a faulty rule or compatibility update.

**G09 — External access and notices.** Obtain the required Riot access and product review status for the intended audience, recheck applicable terms/policies, and display the current required notices. Record that approval is not endorsement or methodological validation.

**G10 — Evidence-backed release record.** Assemble a sign-off record containing the versioned scope, validated contracts, approved rule/content registry, acceptance results, known limitations, and declared support coverage. Failed critical conditions block the affected claim or the release; they are not hidden in marketing language.

A gate can identify a feature that must remain descriptive or temporarily restricted. It cannot authorize silently replacing deterministic analysis with AI, adding peer-rank data, or dropping a supported role while retaining the original promise.

## 12. Open validation items and deferred decisions

### 12.1 Validation items that remain mandatory

| ID | Item | Closure evidence |
|---|---|---|
| V01 | Exact source fields and units. | Approved endpoint-to-logical-field mapping with representative samples. |
| V02 | Reliable role and remake classification. | Reviewed precedence rules and boundary fixtures. |
| V03 | Timeline anchors and event completeness. | Coverage tests, tolerated frame age, reconciliation policy. |
| V04 | Metric-specific sample and change conditions. | Calibrated, versioned rule configuration with holdout review. |
| V05 | Champion and patch compatibility. | Written compatibility tables and suppression cases. |
| V06 | Meaningful five-role coverage. | Role/queue sign-off showing useful reports and content. |
| V07 | Source availability and supported history. | Verified server/version/history matrix and failure behavior. |
| V08 | Editorial correctness. | Reviewed cards, templates, limitations, and change process. |
| V09 | Usability and accessibility. | Observed task results and appropriate accessibility checks. |
| V10 | Public access and operational readiness. | Required access status, notice review, security/failure tests. |

### 12.2 Decisions intentionally deferred

| ID | Deferred decision | Boundary that must remain intact |
|---|---|---|
| DF01 | Account creation and sign-in. | Do not invent mandatory registration in the current product flow. |
| DF02 | Riot account linking and ownership. | Lookup is not ownership verification. |
| DF03 | Persistence and device continuity. | Saved-progress claims must match the eventual design. |
| DF04 | Pricing, subscriptions, and payment. | No commercial tier or paywall is selected in this suite. |
| DF05 | Brand and visual identity. | No final product name or art direction has been chosen. |
| DF06 | Frameworks, storage, hosting, and tooling. | Functional and analytical behavior must survive those choices. |
| DF07 | Exact launch-server coverage. | English-language scope is not a verified all-region promise. |
| DF08 | Numerical service targets and monitoring tooling. | Do not present invented latency or availability guarantees. |

The mandatory validation items do not mean product planning is incomplete. They are the evidence needed to transform a completed plan into a credible functioning product. Deferred business and technical decisions should be resolved only when their lifecycle requires them.

## 13. Future handoff instructions

Read Report 1 for scope before making implementation choices. Use Report 2 as the authority for windows, metrics, missingness, and focus attribution. Use Report 3 for interactions and English content. Use this report for test coverage and release conditions.

Do not broaden the accepted scope to simplify an implementation. Do not add authentication, subscriptions, live features, peer benchmarks, AI narratives, or a champion-only replacement window as default “improvements.” Do not silently choose unresolved coaching thresholds. A missing source field should create an unavailable metric state, not a made-up substitute.

If validated evidence conflicts with an assumption, record the discrepancy, identify the affected requirement, and update the smallest appropriate part of the specification with a versioned decision. Owner-confirmed choices should not be reinterpreted as optional simply because another implementation would be easier.

The completion record for this planning engagement is the four-report suite and its explicit registers. No application development, API integration, production deployment, or live user test was performed as part of producing it.

## 14. Source register and citation scope

All sources below were accessed on **September 19, 2026**. They are primary official documentation. Policies and services can change; recheck them before implementation-dependent decisions and before public release. In-line source identifiers attribute specific external facts, not the surrounding original product recommendations.

**[R01] Riot Games — League of Legends developer documentation.** Supports Riot ID guidance, Data Dragon/version caveats, relevant use-case examples, and RSO access context. It does not validate the proposed coaching rules. [Official documentation](https://developer.riotgames.com/docs/lol)

**[R02] Riot Games — General Policies.** Supports registration, integrity, monetization, credential, and non-endorsement requirements. The page displayed a last-updated date of May 29, 2025 at review. [Official policy](https://developer.riotgames.com/policies/general)

**[R03] Riot Games — League of Legends queue constants.** Supports the distinction between queue 420 and queue 440 and their match-mode descriptions. [Official queue data](https://static.developer.riotgames.com/docs/lol/queues.json)

**[R04] Riot Games — API catalog.** Supports the existence of ACCOUNT-V1 and MATCH-V5 in the official API catalog. Dynamic schema details were not fully available in the extracted reference; no complete DTO verification is claimed. [Official API catalog](https://developer.riotgames.com/apis)

**[R05] Riot Games — Developer Portal documentation.** Supports API-access categories, public-use restrictions, omitted-empty-value context, and 429 handling guidance. Exact production quotas and coverage are not promised by this plan. [Official portal documentation](https://developer.riotgames.com/docs/portal)

**[R06] Riot Games — API Terms of Use.** Supports the distinction between access/registration and endorsement, and the need to review applicable API terms. This suite is not legal advice or a determination of compliance. [Official API terms](https://developer.riotgames.com/terms)

**[R07] W3C — Web Content Accessibility Guidelines 2.2.** Source for the proposed accessibility target. No implemented product has been certified or audited for conformance in this engagement. [W3C recommendation](https://www.w3.org/TR/WCAG22/)

**[R08] W3C WAI — Understanding Success Criterion 1.4.1: Use of Color.** Source for non-color-only communication of meaningful states and information. [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

**[R09] W3C WAI — Understanding Success Criterion 4.1.3: Status Messages.** Source for accessible dynamic status feedback. [W3C guidance](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)

## 15. Final planning statement

**V1 product planning is complete.** The accepted product is a deterministic, personal-history-based ranked-match development application with three main screens, separate Solo/Duo and Flex analysis, five-role support, ten-versus-ten rolling comparisons, user-selected focus tracking, a simple event list, and prepared study cards.

The remaining work consists of deliberately deferred commercial/technical decisions and the validation, implementation, and release gates documented above. This statement does not imply that those gates have passed. It means that the product direction, requirements, evidence boundaries, and criteria for later acceptance are now recorded in one coherent planning suite.
