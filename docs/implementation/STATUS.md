# Implementation status

## Current checkpoint

- Tasks 1–9 plus the server-side Riot ingestion path are implemented as a local, demo-first V1 surface, including three switchable presentation designs.
- The workspace is not a Git repository; no commit, push, branch, or deployment is claimed.
- Demo entry: `/`; scope controls cover Ranked Solo/Duo and Ranked Flex across all five roles.
- Live ingestion is configured locally and a real TR1 smoke test passed; live personalized rules remain disabled until the remaining V01–V10 source and validation gates are closed.

## Delivered

- Deterministic FX01–FX15 fixtures, scope isolation, stable deduplication, rolling windows, historical references, explicit metric states, event filters, and focus chronology.
- Versioned demo-only rules/content registry; live rules are disabled and never fall back to demo data.
- Overview, Match Review, evidence inspection, keyboard focus return, Progress, local focus lifecycle, and local feedback review form.
- Server-only Riot adapter covering Riot ID, Account-V1, Summoner-V4, Match-V5, timeline normalization, rate-limit cooldowns, a 60-second process-local cache, and truthful unavailable responses without credential serialization.
- Live analysis and match-review routes plus a UI switch between demo and live source modes; demo data is never used as a live fallback.
- Browser-local focus/feedback storage is namespaced and does not claim accounts, authentication, or cross-device continuity.
- Three complete designs—Çalışma Alanı, Kişisel Panel, and Rift Hibrit—share the same analysis, match, focus, and navigation state. Switching changes only the presentation and preserves the current page/query context.

## Verification log

| Check | Result | Evidence |
|---|---|---|
| `npm install` | passed | Dependencies installed without reported vulnerabilities |
| `npm run test:unit` | passed | 15 files, 71 tests |
| `npm run typecheck` | passed | No TypeScript errors |
| `npm run lint` | passed | ESLint clean |
| `npm run build` | passed | Next 16.3.5 production build; all app/API routes generated |
| HTTP smoke on port 3100 | passed | Home/analysis/progress 200; invalid feedback 400; live route 503 without a key |
| Real-key live smoke | passed | TR1 Account-V1, Summoner-V4, and Match-V5 loaded 10 role-scoped ranked solo matches in the browser; personalized live rules remain suppressed |
| Manual browser journey | passed | Overview/evidence/feedback, Match Review filters, Progress lifecycle, Flex/Support scope, cross-scope focus isolation |
| Playwright UI suite | passed | 29 browser tests with Chromium, including design parity, route/query retention, keyboard interaction, open evidence/event state, focus lifecycle, live-request boundaries, empty-match messaging, and responsive widths |
| Manual visual review | passed | Compared the same demo profile and reviewed match in all three designs; automated responsive checks cover 390px, 768px, and 1440px |
| Independent design review | passed | Three findings addressed: consistent empty-match messaging, minute-based farm sample time, and current-page navigation semantics; regression tests added |

## Open gates

- V01–V10: Role/remake semantics, compatibility, thresholds, content approval, and operational validation remain open; basic TR1 real-key source access is verified. The adapter contract is covered by deterministic response fixtures.
- G01–G10: scope fidelity, accessibility audit, source access/policy review, persistence approval, and release readiness.
- External accessibility audit, Riot source/policy review, persistence approval, and release readiness remain open.

## Local run

```text
npm install
npm run dev
```

Open `http://localhost:3100` for the current local run. Focus history can be cleared with “Reset local focus history”; feedback is saved only in the browser under its local namespace.

## Next concrete task

Complete the remaining external Riot/content/accessibility/release gates before enabling live personalized rules.
