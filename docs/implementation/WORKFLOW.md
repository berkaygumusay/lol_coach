# Agent çalışma ve devir rehberi

## Başlarken

1. [Belge girişini](../README.md), kök [AGENTS.md](../../AGENTS.md), [STATUS](STATUS.md) ve [ROADMAP](ROADMAP.md) oku. Analitik işte V1 raporunu da oku.
2. Checkout/worktree yolunu, HEAD/branch ve `git status --short` çıktısını doğrula. Docs'taki “son test” ile çalışacağın kod aynı mı? Commit edilmemiş farkları ve silinmiş dosyaları kullanıcı çalışması kabul et.
3. İstenen kapsamı ve dosya sahipliğini belirle. Hata düzeltmesinde ortak fonksiyonun bütün çağıranlarını bul; yalnız görünen ekranı yamalama. Mevcut helper/test/component'i kullan.
4. İzolasyon talep edildiyse worktree oluştur. Worktree HEAD'den başlar; ana klasörün dirty değişiklikleri, `node_modules`, `.next`, `.env.local` otomatik taşınmaz. Özellikle secret dosyasını kopyalama/çıktıya basma.
5. Eski bir planın talimatlarını kendiliğinden yeniden uygulama. Güncel görev bir sonraki işi yetkilendirir; geçmişteki merge/push talebi yeni görev için yetki değildir.

## Yerelde çalıştırma

Kurulum: `npm install`. Demo denemek için Riot anahtarı gerekmez. Bağımlılık sürümlerini `package.json`/lockfile'dan doğrula; `DECISIONS` içindeki ilk kurulum sürümleri tarihsel kayıttır.

```text
npm run dev -- --port 3100
```

`npm run dev` tek başına 3100'ü sabitlemez. Ana checkout 3100'de çalışıyorsa izole worktree için başka boş port kullan (ör. `npm run dev -- --port 3101`). Kendi sunucunu başlattığını ve doğru checkout'u gösterdiğini teyit et. Next kodu değiştirmeden önce kurulu `node_modules/next/dist/docs/` ilgili rehberini oku.

Canlı erişim için `.env.example` değişken adlarını kullan; gerçek `RIOT_API_KEY` yalnız ignore edilen yerel ortamda veya yetkili sunucu secret ortamında tutulur. Anahtarı chat, test fixture, URL, belge veya Git'e koyma. Ortam değiştiğinde kendi sunucunu yeniden başlat. `APP_MODE` bugün tüketilmiyor; UI/URL'deki source mode seçimi geçerli.

## Doğrulama

Önce değişikliği yakalayan en küçük mevcut testi çalıştır. Kod değişikliğinde riske göre şu kontrolleri kullan:

```text
npm run test:unit
npm run typecheck
npm run lint
npm run build
npx playwright test --workers=1
```

- Test sayılarını ezberleme; gerçek çıktıyı tarih ve sürümüyle kaydet.
- Playwright varsayılan olarak 3100'deki mevcut sunucuyu yeniden kullanabilir. İzole sürümü test etmek için kendi sunucunu başlatıp `PLAYWRIGHT_BASE_URL=http://localhost:3101 npx playwright test --workers=1` kullan. Yanlışlıkla ana checkout'u test edip worktree'yi geçti sayma.
- Canlı smoke deterministik unit testin yerine geçmez ve geçerli anahtar/network/quota gerektirir. Kuyruk, rol, completeness, HTTP sonucu ve erişilebilen veri ailelerini kaydet; kişisel/raw yanıtları veya key'i saklama.
- Yalnız belge değişikliği için build/browser/bağımlılık kurulumu gerekmez. Göreli bağlantıları, kod yollarını, karar/durum tutarlılığını, secret sızıntısını ve `git diff --check` sonucunu doğrula. Eski uygulama testlerini bugün tekrar çalışmış gibi yazma.

## Sık karşılaşılan sorunlar

| Belirti | İlk kontrol / davranış |
|---|---|
| “Riot hız sınırı” / 503 | Adapter çağrı zinciri, host cooldown ve keşif bütçesi. Tekrarlı refresh quota'yı artırabilir; bildirilen süreye uy, sonra tek kontrollü deneme. Restart gerçek Riot kotasını sıfırlamaz. 60 sınırı yalnız yerel düzeltmede; HEAD'de 100. |
| Anahtar reddedildi | Key'in sunucu ortamında bulunması, güncelliği ve own server restart. Secret'ın kendisini loglama. |
| 7/10 veya eksik maç | Kuyruk, rol, champion, eligibility ve discovery completeness. İncelenen maç için referans yalnız önceki maçlar; 7 eski referans meşru olabilir. 10'a tamamlamak için yanlış kapsam ekleme. |
| Görsel/konum yok | Asset ID/yama/adres/fallback ve Riot alan availability. Koordinat yoksa merkezde sahte marker koyma. |
| Test yanlış ekranı gösteriyor | URL/source mode, port, server checkout, fixture ve kullanılan scope. Demo sonucu canlı doğrulama sayılmaz. |
| Focus eski/uyumsuz | Metric/content/scope sürümü ve review-needed; baseline'ı sessizce yeniden hesaplama. |

## Her işi bitirirken belge güncelleme sözleşmesi

1. `STATUS`: güncel sonuç, commit/dirty/worktree ayrımı, gerçekten çalıştırılan testler ve açık sorunlar.
2. `ROADMAP`: biten/bekleyen işi ve sıradaki somut adımı güncelle. Öneri ile onaylı iş ayrı kalsın.
3. `journal/YYYY-MM-DD.md`: tarihli bölüm ekle; yeni gün dosyasını `docs/README.md` listesinden bağla. Önceki kanıtı silme.
4. Davranış/mimari değiştiyse `ARCHITECTURE`; karar değiştiyse `DECISIONS`; gereksinim/test değiştiyse `TRACEABILITY`.
5. Çok adımlı yeni işte tarihli plan/spec eklemek gerekiyorsa başlığında `proposed`, `approved`, `in-progress`, `implemented` veya `superseded` durumunu ve geçerli sürümü belirt. Checkbox'lar tek başına doğrulama kanıtı değildir.
6. Worktree ve değişen dosyaları devret; commit/merge/push yapılmadıysa açıkça söyle. Kullanıcı izin vermeden dirty ana checkout'a değişiklik aktarma.

Günlükte kullanılacak kısa bölüm biçimi (şablon için ayrı sistem gerekmez):

```text
## İş başlığı
- Talep / kapsam:
- Sürüm / checkout / yerel fark:
- Yapılanlar ve dosyalar:
- Karar ve gerekçe (varsa DECISIONS bağlantısı):
- Doğrulama: komut, sonuç, tarih; yapılmayan kontroller:
- Açık sorun / engel:
- Sonraki somut adım:
- Entegrasyon: worktree / commit / merge / push durumu:
```

“Planlandı”, “uygulandı”, “otomatik doğrulandı”, “manuel gözlendi”, “dış onay bekliyor” farklı şeylerdir. Kullanıcı comprehension'ı, Riot onayı ve kişisel yorum kalibrasyonu kod testinden çıkarılamaz. Geniş “her şey tamam” yerine kapsamı ve kanıtını yaz.
