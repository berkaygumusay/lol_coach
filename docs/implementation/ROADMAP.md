# Geliştirme yolu

Son değerlendirme: 2026-09-27. Bu liste kod/belge incelemesinden çıkan önerilen sıradır; yeni ürün kapsamı, dış servis, dağıtım veya kullanıcı onayı sayılmaz. Bir işi devralırken [STATUS](STATUS.md) ve yerel Git farkını tekrar kontrol et.

## Öncelikli işler

| ID / öncelik | Durum | İş ve gerekçe | Tamamlanma kanıtı |
|---|---|---|---|
| NEXT-01 / P0 | Yerel düzeltme var; entegrasyon bekliyor | Ana checkout'taki 100→60 keşif sınırı ve partial regresyonunu mevcut değişikliklerle birlikte incele. Bu belge worktree'si düzeltmeyi içermiyor. | `riot.test.ts` kota senaryosu, partial keşif, route ve kapsam testleri; doğru checkout'ta tam kontroller. Commit/merge/push yalnız talep kapsamında. |
| NEXT-02 / P1 | Önerilen; uygulanmadı | Tek maç detayının tarih keşfine bağımlılığı, tekrarlanan match/timeline çağrıları, HTTP timeout ve retry UX'i. Önce çağrı sayısı/429 davranışını ölç; ortak adapterda en küçük çözümü seç. | İlk açılış, cache hit/miss, seyrek rol/şampiyon, eşzamanlı/farklı kapsam, 429/cooldown sonrası tekrar, yavaş kaynak senaryoları; sonsuz bekleme yok, eksik veri açık, sonraki maçlar referansa sızmıyor. |
| NEXT-03 / P1 | Doğrulama gerekli | Dereceli Flex'i esas alarak kaynak alanları → normalize edilen alanlar → UI → kullanılmayan alanlar envanteri. Mevcut sözleşme haritası tüm Riot DTO alanlarının listesi değildir. | Maskelenmiş temsilî Match-V5 detail/timeline örnekleri ve resmi kaynak referansları; alan/birim/missingness/yorum sınırı tablosu. Ham kişisel payload veya key repo'ya girmez. V01–V03'e kanıt bağlanır. |
| NEXT-04 / P1 | Açık | Erişilebilirlik ve anlama testi: kapsam, iki pencere, baseline ile Since-start farkı; 390px, klavye, durum mesajları ve fallback. | Otomasyon + gerçek, yönlendirilmemiş kullanıcı gözlemi; AT63 ve V09/G06 ayrı değerlendirilir. Playwright geçmesi WCAG sertifikası değildir. |
| NEXT-05 / P2 | Önerilen; uygulanmadı | Haritanın 11.19/sabit arazi sınırını açıklamak; görsel yama/ID eşlemesi ve fallback'leri doğrulamak; gerektiğinde desteklenen olay filtrelerini ayrıştırmak. | Eski/yeni yama, eksik konum/asset, bilinmeyen rün/şampiyon, mobil detay kontrolleri. Resmi asset bulunmayan yerde dürüst metin alternatifi. |
| NEXT-06 / Release blocker | Dış kanıt/onay bekliyor | Kişiselleştirilmiş canlı kurallar, içerik, Riot erişimi/politikası ve yayına hazırlık. Kaynak smoke'u öneri kalibrasyonu değildir. | Aşağıdaki V/G kanıtları ve sürümlü yayın kararı. O zamana kadar canlı kurallar kapalı. |

P0, mevcut canlı sorununun yerel düzeltmesini kaybetmeme önceliğidir; bu docs görevi herhangi bir kod entegrasyonu yapmaz. Yeni cache servisi/veritabanı eklemek varsayılan çözüm değildir; process-local sınır gerçekten yetersizse ayrıca değerlendirilir.

## Doğrulama kapıları

Tüm V01–V10 ve G01–G10 için nihai onay hâlâ açıktır. Mevcut testler destekleyici kanıttır, kapıları otomatik kapatmaz. Tam tanımlar [V1 raporu, Report 4](../LoL_V1_Complete_Planning_Report.md) içindedir.

| V ID | Geliştirme/inceleme yolu | Kapanış için gerekli |
|---|---|---|
| V01 | Kaynak alanı/birim/omission eşlemesi | Temsilî örneklerle onaylı alan sözleşmesi |
| V02 | Rol/remake normalizasyonu | Öncelik kuralları, belirsiz/boundary durumları incelemesi |
| V03 | Timeline/kare ve event completeness | Çapa toleransı, final total uzlaştırması, eksik kaynak vakaları |
| V04 | Ölçüm örnek/change/recurrence eşikleri | Kalibre, sürümlü parametreler ve holdout incelemesi |
| V05 | Şampiyon/yama uyumluluğu | Yazılı uyumluluk ve suppression vakaları |
| V06 | Beş rol × iki kuyruk | Anlamlı rapor/içerik ve ilan edilen kapsam onayı |
| V07 | Sunucu/sürüm/tarihçe erişimi | Canlı coverage/failure matrisi; tek TR1 örneğinden genelleme yok |
| V08 | Türkçe içerik incelemesi | Kart/şablon/sınır metinleri ve sürümlü editoryal onay |
| V09 | Kullanılabilirlik/erişilebilirlik | Gözlenen kullanıcı görevleri + uygun erişilebilirlik denetimi |
| V10 | Kamu erişimi/operasyon | Riot erişimi, notices, güvenlik/failure ve operasyon kanıtı |

G kapıları: G01 kapsam sadakati; G02 kaynak sözleşmesi; G03 analitik doğruluk; G04 kural/içerik; G05 rol kapsamı; G06 UX/erişilebilirlik; G07 saved-state/izolasyon; G08 operasyon; G09 dış erişim/notices; G10 sürümlü yayın kaydı. G03'ün güçlü fixture kanıtı olması bile tüm yayın kapılarının kapandığı anlamına gelmez.

## Bilinçli olarak yapılmayanlar

Hesap/giriş/ownership linking, uzak persistence, ödeme ve abonelik, herkese açık dağıtım, nihai marka ve servis hedefleri için yeni bir karar yok. Runtime AI, gizli MMR, peer benchmark, grade, blame, live coaching, build tavsiyesi, replay/video oynatımı kapsam dışıdır. Statik olay haritası, kayıtlı loadout ve `.rofl` availability bu özelliklerin var olduğu anlamına gelmez.

## İş devralma kaydı

İşi başlatan agent ilgili satıra kapsam ve tarih ekler; bağımsız paralel işler yalnız çakışmayan dosya sahipliğiyle ayrılır. Subagent kullanılacaksa kullanıcı tercihi gereği LoL şampiyonu adı verilir. Biten iş `STATUS` ve tarihli [günlüğe](../journal/2026-09-27.md) kanıtıyla aktarılır; başarısız veya eksik kontrol “tamamlandı” yazılmaz.
