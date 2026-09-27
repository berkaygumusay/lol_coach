# Mimari ve veri haritası

Son kod incelemesi: 2026-09-27. Temel: `32a7088`; ana checkout'taki commit edilmemiş hız sınırı farkı ayrıca belirtilmiştir. Bu belge Riot API kataloğunun tamamı değil, uygulamanın gerçekten tükettiği sözleşmelerin haritasıdır.

## Ürün ve ekranlar

- Türkçe, deterministik LoL inceleme uygulaması. Tek sunum: Kişisel Panel (`revolut`). İstatistikler oyuncunun kendi geçmişine dayanır; canlı kişiselleştirilmiş öneriler kapalıdır.
- `/`: arama girişi ve açıkça işaretlenen sentetik demo seçeneği.
- `/overview`: seçili oyuncu/kuyruk/rol/isteğe bağlı şampiyonun yakın geçmişi, profil ve karşılaştırma.
- `/match-review/[matchId]`: maç özeti, iki takım, oyuncuların ayrıntıları, hedefler, tıklanabilir zaman çizelgesi ve konum.
- `/progress`: yerel odak, sabit başlangıç değeri, yakın form ve başlangıç sonrası maçlar.
- Sayfa parametreleri: `queue=solo|flex`, `role=top|jungle|mid|bot|support`, isteğe bağlı `champion`, canlıda `mode=live&riotId=...&server=...`. Riot ID'yi `URLSearchParams` ile kodla; `#`, boşluk ve Türkçe karakterleri elle URL'ye birleştirme.
- `design` yalnız sunum parametresidir; analitik kapsam veya API isteğine girmez. Geçersiz/eski tasarım değerleri de `revolut` sunumuna döner.

## Veri akışı

1. `app/*/page.tsx` sayfa parametrelerini alır, `src/components/CoachApp.tsx` arama/kapsam/yükleme/odak etkileşimlerini yönetir.
2. İstemci `/api/demo/analysis`, `/api/demo/match/[matchId]` veya canlı karşılıklarını çağırır. Match Review istemcisi ayrıca overview isteği yapmaz.
3. `src/server/adapters/source.ts` kaynak sınırıdır. Demo adapter sabit fixture; Riot adapter sunucuda kimlik çözümleme, normalizasyon, cache ve kaynak hata durumlarını üretir.
4. `src/domain/eligibility.ts`, `metrics.ts`, `events.ts`, `registry.ts`, `analysis.ts` kapsam, pencereler, ölçümler, olaylar ve görünüm modellerini hesaplar.
5. `src/server/view-model.ts` JSON-serileştirme yapar. Bir alan allowlist'i veya secret temizleyicisi değildir: güvenlik kaynak normalizasyonu ve route sözleşmesinde sağlanmalıdır.
6. `DesignRenderer.tsx` → `PersonalPanelDesign.tsx` hazır görünüm modellerini render eder. Yeni analitik hesaplamayı UI bileşenine koyma.

Önemli mevcut bağımlılık: canlı maç route'u önce `getSnapshot`, sonra `getMatchDetail` çağırır; `getMatchDetail` de snapshot'a ihtiyaç duyar. Cache genellikle ikinci keşfi önler fakat tek maç ekranı hâlâ geçmiş keşfine bağımlıdır. Ayrı detay payload'u, bağımsız veri alma hattı anlamına gelmez.

## Kod ve test sahipliği

| Sorumluluk | Kod | Kontrol |
|---|---|---|
| Türler/kapsam/uygunluk | `src/domain/types.ts`, `scope.ts`, `eligibility.ts` | `tests/domain/contracts.test.ts`, `eligibility.test.ts` |
| Medyan/MAD, 600 sn, paydalar | `src/domain/metrics.ts` | `tests/domain/metrics.test.ts` |
| Pencereler, geçmiş referans, görünüm modeli | `src/domain/analysis.ts` | `tests/domain/analysis.test.ts` |
| Olay isimleri, filtre, koordinat | `src/domain/events.ts` | `tests/domain/events.test.ts` |
| Kural/içerik ve canlı kapıları | `src/domain/registry.ts` | `tests/domain/registry.test.ts` |
| Odak kronolojisi ve yerel kayıt | `src/domain/focus.ts`, `src/client/focus-store.ts` | `tests/domain/focus*.test.ts` |
| Riot HTTP/normalizasyon/cache | `src/server/adapters/riot.ts` | `tests/server/riot.test.ts` |
| HTTP sözleşmesi ve güvenli hata | `app/api/live/`, `app/api/demo/`, `app/api/feedback/` | `tests/api/` |
| Ekranlar, takım ve olay ayrıntısı | `src/components/`, `src/components/designs/` | `tests/ui/` |
| Sentetik veri | `src/demo/fixtures.ts`, `demo-adapter.ts` | `tests/domain/fixtures.test.ts` |

## Riot'tan uygulamaya gelen veri

`solo` → queue 420; `flex` → queue 440. TR1 platformu `tr1`, bölgesi `europe`. Kod 16 sunucu kodunu kabul eder; bu, tüm sunucuların canlı doğrulandığı anlamına gelmez. Kesin yönlendirme listesi `SERVER_ROUTES`, seçim listesi `SERVERS` içindedir.

| Kaynak ailesi | Uygulamada kullanılan veri | Sınır |
|---|---|---|
| Account-V1 | PUUID, oyun adı, etiket | Arama sahiplik doğrulaması değildir |
| Summoner-V4 | Platform hesabı, profil simgesi ve seviye | Kimlik/platform çözümlemesi zorunlu |
| League-V4 | Solo/Flex tier, division, LP, galibiyet/mağlubiyet | Opsiyonel; peer benchmark/hidden MMR değil |
| Champion-Mastery-V4 | İlk 5 şampiyonun ID/seviye/puanı | Tam mastery listesi alınmıyor |
| Challenges-V1 summary | Genel seviye/puan ve availability | Tüm challenge ayrıntıları alınmıyor; canlı örnekte unavailable |
| Match-V5 IDs/details | Kuyruk/rol/şampiyon, zaman, yama, sonuç, harita; 10 oyuncu, K/D/A, CS bileşenleri, altın, hasar, görüş, eşyalar, büyüler, ana rün; takımlar, banlar ve hedefler | Ham DTO'nun tamamı saklanmıyor/istemciye gönderilmiyor |
| Match-V5 timeline | Desteklenen olaylar, konum, aynı veya önceki karede CS/altın/XP/seviye | Her olayda her alan yok; anlık hareket/replay simülasyonu değil |
| Match-V5 replays | Erişilebilir `.rofl` URL'si veya unavailable gerekçesi | Oynatıcı/video/analiz yok; bir örnek maçta başarı garantisi yok |

Desteklenen olay aileleri: champion/special kill, elite monster, building, turret plate, dragon soul, item purchase/sale/destruction/undo, ward, level-up, skill-up ve game end. Üst düzey filtreler `all`, `deaths`, `objectives`; tüm kaynak aileleri için ayrı filtre düğmesi mevcut değil. Bilinmeyen veya eksik alanlara anlam uydurulmaz.

`ParticipantStats`, `TimelineEvent`, `TimelineValues`, `TeamRecord`, `AvailableData` kesin uygulama alanlarını tanımlar. Tam Riot alan envanteri ve normalize edilmeyen alanların değerlendirmesi henüz ayrı bir doğrulama işi; bu tablo “Riot'tan alınabilecek her alan” iddiası değildir.

### Ölçüm anlamı ve değişmezler

- Kapsam = çözülmüş oyuncu + routing + kuyruk + normalleştirilmiş rol + varsa şampiyon. Şampiyon filtrelemesi cache ve focus kimliğine de girer.
- Son en fazla 10 uygun maç / hemen önceki en fazla 10; örtüşme yok. Kaynak keşfi eksikse “kesin son 10” iddiası yok. Ölçüm eksik diye daha eski maç eklenmez.
- İncelenen maçın referansı yalnız daha önceki maçlardır. Sonraki maçlar veya kendisi referansa girmez.
- `t < 600` erken ölümdür; `t = 600` değildir. Timeline örneği aynı veya önceki karedendir; son değer/interpolasyonla tamamlanmaz.
- Mevcut erken CS ölçümü koridor rollerinde `laneCs`, ormanda `jungleCs` kullanır; final toplam CS ile aynı alan değildir. Timeline `totalGold` toplam altındır; eldeki altın veya garanti kazanılmış altın değildir.
- Eksik sayı sıfır değildir. Sıfır payda uygulanamazdır. Özet medyandır; aritmetik ortalama diye etiketlenmez.
- `metrics-v2` anlam değişikliklerini temsil eder; eski focus baseline'ları yeniden yorumlanmaz, uyumsuzluk review-needed olur.
- Odak baseline'ı sabittir; başlangıç sonrası maçlar game-start ve aktif aralıklarla sayılır. Demo kuralı canlıya uygulanmaz.

## Görseller ve harita

`GameArt.tsx` şampiyon, profil, eşya ve büyü için maç yamasından `major.minor.1` Data Dragon adresi türetir; bu adres her yama için doğrulanmış değildir. Ana rünler ID → asset eşlemesi kullanır. Görsel yoksa metin fallback vardır.

Hedef simgeleri CommunityDragon `latest` üzerinden; olay haritası `EventList.tsx` içinde sabit `11.19` mountain Sihirdar Vadisi minimap'i üzerinden gelir. CommunityDragon Riot oyunu assetlerini sunan topluluk kaynağıdır; resmi Riot API/onay hizmeti değildir. Harita görseli maçın yaması/arazi çeşidinin birebir kaydı değil, kaydedilen koordinatı gösteren statik referanstır. Bazı özet simgeleri hâlâ SVG'dir; her görsel resmi oyun asseti değildir.

## Cache, veri saklama ve güvenlik

- Snapshot/detail cache 60 saniye, process-local. Aynı snapshot kapsamının eşzamanlı istekleri birleştirilir; farklı kapsamlar ortak veri cache'i paylaşmaz. Detail istekleri için ayrı pending birleştirmesi yoktur.
- 429 `Retry-After` ile host bazlı cooldown üretir; bu rate-budget scheduler veya otomatik devam eden iş değildir. HTTP isteğinde açık timeout/abort süresi yoktur.
- `32a7088` keşifte en fazla 100 ID inceler, hedef 20 uygun maçtır. Ana checkout'taki yerel düzeltme sınırı 60 yapar ve dolmayan kapsamı partial işaretler; bu worktree'nin koduna taşınmamıştır. 60 ID, gelecekte hiç 429 olmayacağı garantisi değildir.
- `RIOT_API_KEY` yalnız sunucu adapterında okunur; tarayıcıya/URL'ye/loga/belgeye girmez. Kaynak istisnaları canlı route'ta genel 503 olur; canlı hata demo ile örtülmez.
- Focus: `lol-coach:focus:v1`; learner: `lol-coach:learner:v1`; feedback: `lol-coach:feedback:v1`. Browser-local, hesap/cihazlar arası senkronizasyon yok. Feedback sunucuda doğrulanır, tarayıcıda saklanır; uzak inceleme kuyruğu değildir.
- `.env.example` mevcut isimleri belgeler. `APP_MODE=demo` örnekte var ancak uygulama bunu okumuyor; demo/live seçimi UI ve URL ile yapılır.

Güncel sorunlar ve sonraki adımlar: [STATUS](STATUS.md), [ROADMAP](ROADMAP.md). Çalışma biçimi: [WORKFLOW](WORKFLOW.md).
