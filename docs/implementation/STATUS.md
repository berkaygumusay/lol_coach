# Güncel uygulama durumu

Son belge incelemesi: **2026-09-27**. Başlangıç: [proje hafızası](../README.md). Ayrıntılı geçmiş: [günlük](../journal/2026-09-27.md).

## Sürüm ve checkout ayrımı

| Yer | Durum |
|---|---|
| Entegre kod | Private repository `main`, `32a7088` (`32a708868a1c7a36b077bbe40d1214eb8dcd24d8`); Riot veri genişletmesi ve tek Revolut tasarımı entegre |
| Ana checkout'taki yerel fark | `src/server/adapters/riot.ts` keşif 100→60 + partial işareti; `tests/server/riot.test.ts` regresyonu; önceki `STATUS` güncellemesi. Commit edilmemiş; bu docs worktree'sinin koduna taşınmadı |
| Bu belge görevi | `docs-second-brain` izole worktree'si, `32a7088` temeli. Kullanıcının sonraki talebiyle `codex/docs-second-brain` dalı pushlandı, [PR #1](https://github.com/berkaygumusay/lol_coach/pull/1) açıldı. Yalnız docs/AGENTS; main'e merge yapılmadı |
| Kullanıcı belge silmeleri | Ana checkout'ta dört eski plan/spec zaten silinmişti. Bu worktree aynı silmeleri korur; ana checkout'a dokunulmadı. Eski içerik Git geçmişinde bulunabilir |

Bu ayrım 85 testlik entegre sürüm ile 86 testlik yerel düzeltmeyi karıştırmayı önler. İşe başlayan agent mevcut HEAD/dirty farkını yeniden kontrol etmelidir; bu kayıt gelecekte otomatik güncellenmez.

## Uygulanmış olanlar

- Türkçe arama/sonuç yüzeyi; Solo/Duo ve Flex, beş rol, isteğe bağlı şampiyon filtresi ve URL'de korunan kapsam. Tek Kişisel Panel (`revolut`) tasarımı.
- Deterministik FX01–FX15 demo fixture'ları; uygunluk/deduplication, son 10/önceki 10 ayrımı, yalnız eski maç referansları, medyan/MAD, açık missingness ve 600 saniye sınırı.
- Overview, Match Review, kanıt açılımı, zaman notları, statik olay konum haritası, Progress, yerel focus lifecycle ve yerel feedback.
- Sunucu tarafı Riot kimlik/maç/timeline adapterı, snapshot/detail cache, host cooldown, güvenli kaynak hataları; canlı hatada demo fallback yok.
- Profil simgesi/seviye, Solo/Flex rank, ilk 5 mastery ve challenges availability; maçta iki takım/10 oyuncu, loadout, hedef/banlar, desteklenen timeline aileleri, en yakın önceki kare bağlamı ve `.rofl` availability.
- `metrics-v2`; toplam altın ve CS bileşenlerinin açık anlamları, eski/uyumsuz baseline için review-needed.
- Canlı kişiselleştirilmiş kurallar kapalı. Hazır/demo içerik canlı oyuncuya kalibre öneri gibi sunulmaz. Focus/feedback browser-local; hesap veya cihazlar arası kayıt yok.

## Doğrulama kaydı — 2026-12-22

Ana sayfadan geçiş düzeltmesiyle 85 unit ve 21 Chromium testi, typecheck, lint ve build geçti; canlı Riot denemesi yapılmadı. Ayrıntı: [günlük](../journal/2026-12-22.md).

## Doğrulama kaydı — önceki işler

Aşağıdaki uygulama sonuçları 2026-09-27 önceki geliştirme oturumlarından devralınmıştır; **bu docs görevinde tekrar çalıştırılmamıştır**. Eski kanıtların ham çıktıları burada depolanmıyor. Yeni değişiklik için uygun checkout'ta tekrar doğrulama gerekir.

| Sürüm / kontrol | Kaydedilmiş sonuç | Kapsam / sınır |
|---|---|---|
| Entegre Riot genişletmesi, `npm run test:unit` | 15 dosya / 85 test geçti | `32a7088` öncesi entegre feature doğrulaması |
| Entegre route testleri | 12 test geçti | Compact overview, rich detail, unavailable, güvenli istisna ve secret/raw payload sınırı |
| Entegre typecheck / lint / build | Geçti | Next 16.3.5 build; bugün yeniden çalışmadı |
| Entegre `npx playwright test --workers=1` | 20 Chromium testi geçti | Yerel hız sınırı düzeltmesinden önce; erişilebilirlik sertifikası değil |
| Entegre TR1 Flex/mid overview | HTTP 200, partial; 10 current / 11 eligible, 2 rank / 5 mastery | Challenges unavailable; ardından detail 503/cooldown oldu |
| Yerel 60 ID düzeltmesi, unit | 15 dosya / 86 test geçti | Bir kota regresyonu eklendi; henüz entegre değil |
| Yerel düzeltme typecheck / lint / build | Geçti | Ana checkout; tam Playwright tekrar koşulmadı |
| Yerel düzeltme TR1 Solo/Duo mid detail | HTTP 200, 12.8 sn; 10 oyuncu, 2 takım, 1.460 olay, 7 eski referans | Tek örnek smoke; tüm server/role/patch/replay doğrulaması değil |
| Önceki credential / excluded-copy taraması | Eşleşme yok kaydedildi | Tracked/build ve UI kapsamı; yeni dosyalar için yeni tarama gerekir |

Belge görevinin kendi kontrolleri [günlükte](../journal/2026-09-27.md) tutulur. Önceki 15 browser testi kaydı daha eski bir checkpoint'tir; son entegre browser kaydı 20'dir.

## Bilinen sorunlar ve açık kapılar

- 100 ID keşfi seyrek role/şampiyonda Riot kotasını tüketebilir. Yerel 60 ID düzeltmesi yükü sınırlar ama detay hâlâ snapshot'a bağlıdır; tekrarlı/farklı kapsamlar yeniden 429 yapabilir. Cache 60 sn/process-local; budget scheduler, paylaşımlı cache ve HTTP timeout yok.
- Canlı kaynak alan envanteri/rol-remake/omission/kare uyumluluğu ve geniş coverage matrisi tamamlanmadı. Challenges/replay gibi opsiyonel aileler unavailable olabilir.
- Harita sabit eski yama/arazi referansıdır; asset yaması/adresi her durumda doğrulanmış değil. Konum ve resim eksikliği metinle açıklanır.
- V01–V10 ve G01–G10 nihai kapanışları, AT63 kullanıcı comprehension kanıtı, editoryal/erişilebilirlik/Riot politika ve yayın onayları açık.
- Public persistence, ownership/auth, deployment veya üretim güvenilirliği taahhüdü yok. Runtime AI, MMR, grade, blame, build tavsiyesi ve replay/video oynatımı yok.

## Devralacak agentın sonraki adımı

[ROADMAP NEXT-01](ROADMAP.md): ana checkout'taki hız sınırı düzeltmesini kaybetmeden incele, mevcut görev yetkisi varsa doğru sürüme entegre et ve doğrula. Sonra NEXT-02 kaynak çağrı bütçesi/timeout/retry incelemesi. Canlı kuralları açmak için dış kapılar ayrıca kapanmalıdır.

Çalıştırma/port, secret ve doğrulama ayrıntıları için [WORKFLOW](WORKFLOW.md); gerçek dosya/veri akışı için [ARCHITECTURE](ARCHITECTURE.md).
