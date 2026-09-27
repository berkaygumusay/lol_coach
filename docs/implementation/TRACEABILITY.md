# Implementation traceability

Status values: `planned`, `implemented`, `automated`, `manual-pending`, `external-pending`, `suppressed`.

Son değerlendirme: 2026-09-27. Aşağıdaki toplu satırlar önceki V1 eşlemeleridir; `AT01–AT62` gibi bir aralık her senaryonun ayrı kabul/onay gördüğü anlamına gelmez. Test kapsamını ilgili testten teyit et. Sürüm/tarih/test sayısı için [STATUS](STATUS.md); onaylı kapsam farkları için [DECISIONS](DECISIONS.md). Otomasyon, kullanıcı comprehension'ı veya dış onay yerine geçmez.

## Product requirements

| IDs | Status | Evidence | Location |
|---|---|---|---|
| FR01–FR04 | automated | Scope/identity contracts plus manual queue/role scope check | `src/domain/scope.ts`, `tests/domain/contracts.test.ts`, `tests/ui` |
| FR05–FR08 | automated | Eligibility, missingness, deduplication, route/source-state checks | `src/domain/eligibility.ts`, `tests/domain/eligibility.test.ts`, `tests/api/routes.test.ts` |
| FR09–FR12 | automated | Window/analysis tests and manual Overview journey | `src/domain/analysis.ts`, `tests/domain/analysis.test.ts`, `tests/ui/overview.spec.ts` |
| FR13–FR17 | automated | Match Review, historical reference, event and filter checks | `src/domain/events.ts`, `tests/domain/events.test.ts`, `tests/ui/match-review.spec.ts` |
| FR18–FR21 | automated | Demo/live registry gates, prepared cards, typed adapters/routes | `src/domain/registry.ts`, `tests/domain/registry.test.ts`, `tests/api/routes.test.ts` |
| FR22–FR26 | automated | Focus lifecycle/store tests and manual Progress lifecycle/scope isolation | `src/domain/focus.ts`, `src/client/focus-store.ts`, `tests/domain/focus*.test.ts`, `tests/ui/progress.spec.ts` |
| FR27–FR30 | implemented | Feedback route/form, explicit limitations, safety scan; full accessibility audit remains open | `app/api/feedback/route.ts`, `src/components/FeedbackForm.tsx`, `src/components/EvidencePanel.tsx` |

## Analytical, content, and acceptance IDs

| IDs | Status | Evidence | Location |
|---|---|---|---|
| M01–M02, M04, M07–M08, M10 | automated | Median/MAD, anchor, missingness, boundary, ratio, and denominator tests | `src/domain/metrics.ts`, `tests/domain/metrics.test.ts` |
| M03, M05–M06, M09, M11 | implemented | Role-aware prepared cards, context fields, and supported event presentation; source validation remains open | `src/domain/registry.ts`, `src/components/StudyCard.tsx`, `src/components/EventList.tsx` |
| AR01–AR10 | automated | Versioned registry, demo-only status, suppression, family deduplication, and cap checks | `src/domain/registry.ts`, `tests/domain/registry.test.ts` |
| SC01–SC08 | automated | Eight prepared cards, demo-only status, generic labeling, and manual card journey | `src/domain/registry.ts`, `src/components/StudyCard.tsx`, `tests/domain/registry.test.ts` |
| FX01–FX15 | automated | Complete deterministic fixture catalog and targeted expectations | `src/demo/fixtures.ts`, `tests/domain/fixtures.test.ts` |
| AT01–AT62 | automated | Domain/API suites plus manual Overview, Match Review, Progress, and scope journeys | `tests/domain`, `tests/api`, `tests/ui` |
| AT63 | manual-pending | Requires uncoached participant evidence of queue, role, current-group, and reference-group comprehension | `docs/LoL_V1_Complete_Planning_Report.md`, `tests/ui/overview.spec.ts` |
| AT64–AT71 | manual-pending | Keyboard, content, and release/accessibility review is not a substitute for external approval | `docs/implementation/STATUS.md` |
| AT72 | automated | Local focus store tests and manual local-only disclosure/reset journey | `src/client/focus-store.ts`, `tests/domain/focus-store.test.ts` |
| AT73–AT76 | automated | Responsive browser coverage, feedback route tests, no-runtime-AI and excluded-feature UI checks; formal accessibility review remains open | `tests/ui/design-personal-panel.spec.ts`, `tests/api/feedback.test.ts`, `tests/ui/safety.spec.ts` |
| G01–G10 | external-pending | Release-gate record | `docs/implementation/STATUS.md` |
| V01–V10 | external-pending | Source/content/operational validation record | `docs/implementation/DECISIONS.md` |
| DF01–DF04, DF07–DF08 | planned | Deferred; no new account, ownership, commercial, launch-coverage or service-target decision | `docs/LoL_V1_Complete_Planning_Report.md`, `docs/implementation/ROADMAP.md` |
| DF05–DF06 | implemented | Presentation/stack selected for local development; final brand and hosting remain undecided | `src/components/designs/PersonalPanelDesign.tsx`, `package.json`, `docs/implementation/DECISIONS.md` |

## Sonraki ürün farkları

Bu satırlar yeni FR/AT numarası icat etmez; mevcut gereksinime eklenen kullanıcı taleplerini izler.

| Kapsam | Durum | Kod / test kanıtı | Sınır |
|---|---|---|---|
| Türkçe UI, açık rol/kuyruk ve isteğe bağlı şampiyon | automated | `src/domain/scope.ts`, `eligibility.ts`, `tests/domain/locale.test.ts`, `eligibility.test.ts`, `tests/api/routes.test.ts`, `tests/ui/overview.spec.ts` | FR01–FR04 güncel farkı; gerçek kullanıcı kapsam anlama testi açık |
| Tek Revolut sunumu | automated | `src/presentation/design.ts`, `tests/presentation/design.test.ts`, `tests/ui/design-personal-panel.spec.ts` | Eski üç tasarım planı aktif değil |
| Profil rank/mastery/challenges availability | automated | `src/server/adapters/riot.ts`, `tests/server/riot.test.ts`, `tests/ui/design-personal-panel.spec.ts` | Kaynak opsiyonel; canlı challenges unavailable gözlendi |
| İki takım/oyuncular/loadout/ban/hedef | automated | `src/components/TeamComparison.tsx`, `tests/server/riot.test.ts`, `tests/ui/match-review.spec.ts` | Normalize edilen alanlar; tüm Riot DTO alanları değil |
| Geniş olay ayrıntıları ve statik konum haritası | automated | `src/domain/events.ts`, `src/components/EventList.tsx`, `tests/domain/events.test.ts`, `tests/ui/match-review.spec.ts` | FR16–FR17 farkı; simülasyon veya nedensellik değil |
| Opsiyonel `.rofl` availability | automated | `src/server/adapters/riot.ts`, `tests/server/riot.test.ts`, `tests/ui/match-review.spec.ts` | Oynatım/analiz yok; live replay availability ayrıca doğrulanmalı |
| Gold/CS anlamı ve baseline sürüm uyumluluğu | automated | `src/domain/metrics.ts`, `src/domain/focus.ts`, `tests/domain/metrics.test.ts`, `tests/domain/focus.test.ts` | `metrics-v2`; canlı kural onayı yok |
| Güvenli canlı kaynak istisnası | automated | `app/api/live/analysis/route.ts`, `app/api/live/match/[matchId]/route.ts`, `tests/api/routes.test.ts` | Ham hata/key serialize edilmez |
| 60 ID keşif bütçesi / partial | implemented | Ana checkout yerel `riot.ts` + `tests/server/riot.test.ts` kota regresyonu | Önceki 86 test kaydı; bu docs worktree kodunda yok, entegre değil |

## Current checkpoint

Entegre Riot genişletmesi için 85 unit / 20 browser testi kaydedilmişti. İlk Flex/mid canlı overview kısmi başarılı, detail rate-limited oldu; daha sonraki commit edilmemiş 60 ID düzeltmesinde Solo/Duo mid detail başarılı ve 86 unit test kaydedildi. Bu docs görevinde uygulama testleri yeniden koşulmadı. Editoryal onay, public persistence, kullanıcı comprehension'ı, formal accessibility, Riot politika/üretim erişimi ve yayın kapıları açık kalır.
