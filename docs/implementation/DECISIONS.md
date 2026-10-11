# Implementation decisions

Historical entries remain below. Current additions are Turkish and dated. Latest state: [STATUS](STATUS.md); code map: [ARCHITECTURE](ARCHITECTURE.md). Later dated decisions override earlier assumptions only in their stated scope.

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
- Live analysis and match-review routes convert unexpected source exceptions to a generic HTTP 503 response; they do not echo exception text that could contain credentials or source payloads. Route tests cover these failures and normalized detail serialization.
- Match-V5 discovery originally requested up to 100 queue-filtered IDs and inspected source matches until the role-scoped windows could be filled. This remains true at `32a7088`; the 2026-09-27 local change below is not yet committed.
- Live snapshots use a 60-second process-local cache and per-host rate-limit cooldown. This is sufficient for the local build; a shared cache is a production scaling dependency.
- The assigned feature worktree is Git-enabled; task commits are local. No push or merge is implied.

## Open validation dependencies

- On 2026-09-27, the initial live Ranked Flex/mid TR1 smoke returned HTTP 200 with 10 current and 11 eligible matches; ranks (2) and masteries (5) were observed, challenges unavailable, then focused detail HTTP 503 due to rate limiting. A later Solo/Duo detail smoke on the uncommitted fix is recorded separately below. Neither closes V01–V07.
- Metric thresholds, recurrence, compatibility groups, and editorial approval remain unvalidated. Live personalized rules stay suppressed.
- Public persistence, accessibility review, Riot access/policy review, and production release evidence remain open.
- An earlier checkpoint passed 15 Chromium tests; the integrated Riot expansion later recorded 20 serial Chromium tests on 2026-09-27. These are different checkpoints; formal accessibility and user-comprehension review remain open.

## 2026-09-27 — geçerli ürün farkları

Bu bölüm mevcut kullanıcı talepleri ve entegre kodun yeniden incelenmesinden çıkarılmıştır; her değişikliğin ilk yapıldığı tarih iddiası değildir. İlk İngilizce planın dışına çıkan seçimler görünür tutulur.

- **Dil:** Kullanıcı isteğiyle UI Türkçedir; yeni agent hafıza belgeleri de Türkçe yazılır. Tarihsel İngilizce plan/kart kayıtları korunur. Bu, deterministik/prepared-content sınırını değiştirmez.
- **Sunum:** Üç tasarım denemesi sonrası yalnız Kişisel Panel/Revolut kodda kalmıştır. `linear`/`hybrid` yeniden uygulanacak aktif işler değildir. `design` analitik kapsamın parçası değildir.
- **Şampiyon kapsamı:** Kullanıcı isteğiyle isteğe bağlı şampiyon araması eklenmiştir. `scopeId`, uygunluk, cache ve odak kapsamına girer; pencereler hâlâ 10/10 ve kuyruk/rol ayrı kalır. Bu, ilk rapordaki champion-only replacement uyarısına açık bir ürün farkıdır; şampiyon filtrelemesi varsayılan zorunluluk değildir.
- **Zengin maç incelemesi:** İki takım, oyuncu/eşya/büyü/ana rün kayıtları, hedefin türü/koridor/kule seviyesi, aktör/hedef ayrımı, olay bağlamı ve statik konum haritası onaylı veri gösterimidir. Harita hareket simülasyonu veya replay değildir; loadout gösterimi build/rün önerisi değildir.
- **Replay sınırı:** Riot veri genişletme tasarımı `.rofl` erişilebilirliğini opsiyonel kabul eder. İndirme/açma linki olabilir; oynatıcı, video veya replay analizi yoktur. İlk plandaki geniş “replay yok” ifadesi bu sınırlı metadata özelliğini tarif etmez.
- **Veri ve güvenlik:** Profil/rank/mastery/challenges ve detail aileleri opsiyonel availability taşır. Ham Riot DTO'nun tamamını istemciye açmak onaylanmış değildir. Beklenmedik kaynak istisnaları genel 503; demo fallback/secret echo yok.
- **Sürümler:** `metrics-v2` totalGold ve CS anlamlarını korur. Eski baseline sessizce dönüştürülmez; uyumsuzluk review-needed olur. Canlı öneri eşikleri ve içerik onayı hâlâ yoktur.
- **Repo:** Git artık vardır; private `main` temeli `32a7088`dir. İlk planın “Git yok” cümleleri tarihsel durumdur. Commit/merge/push için yeni görev yetkisi gerekir.

## 2026-09-27 — yerel hız sınırı düzeltmesi

- **Durum:** Ana checkout'ta uygulanmış ve önceki oturumda doğrulanmış, commit edilmemiş. Bu docs worktree'sinin uygulama kodunda yok.
- **Gerekçe:** Tek maç açılışı role-scoped history keşfi nedeniyle kota tüketip cooldown'a takılıyordu. Keşif sınırı 100→60 ve 20 uygun maç bulunmadan sınır dolarsa `partial` işareti eklendi.
- **Kanıt:** Önceki oturumda 86 unit test + typecheck/lint/build; TR1 Solo/Duo mid detail HTTP 200, 10 oyuncu, 2 takım, 1.460 olay, 7 önceki referans. Tam browser suite yeniden koşulmadı.
- **Tavan:** Bu bütçe koruması 10/10 history garantisi, request pacing, paylaşımlı cache veya bağımsız detail fetch değildir. Çoklu scope/reload hâlâ 429 yapabilir. Kalıcı kaynak akışı iyileştirmesi [ROADMAP NEXT-02](ROADMAP.md) önerisidir.

## 2026-09-27 — proje hafızası düzeni

- Tek giriş `docs/README.md`; güncel gerçekler STATUS, sıradaki işler ROADMAP, teknik harita ARCHITECTURE, süreç WORKFLOW, geçmiş journal altındadır. Var olan DECISIONS/TRACEABILITY yeniden kullanılır; ikinci bir task sistemi kurulmaz.
- Eski plan/spec'ler tarihsel iş sınırlarıdır, tekrar uygulanacak emir değildir. Ana checkout'taki dört belge silmesi izole worktree'de de korunur; kayıtlar Git geçmişinden alınabilir.
- Ana checkout'un son commit edilmemiş fix'i belgeye ayrı durum olarak taşınır, kodu/secret'ı otomatik kopyalanmaz. Önceki testler bugünkü docs görevinin test sonucu diye yazılmaz.
