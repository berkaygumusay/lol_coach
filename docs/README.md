# League Coach — proje hafızası

Bu klasör projenin ikinci beynidir: güncel durum, kararların gerekçeleri, sıradaki işler ve tarihli geliştirme kayıtları burada tutulur. Sohbet geçmişini bilmeden çalışmaya başlayabilmek için aşağıdaki sırayı kullan.

## Bir agent için başlangıç sırası

1. Kök [AGENTS.md](../AGENTS.md): güvenlik ve analitik sınırlar.
2. [STATUS](implementation/STATUS.md): hangi sürümde ne var, son doğrulama, yerel değişiklikler ve bilinen problemler.
3. [ROADMAP](implementation/ROADMAP.md): öncelikler, kapanış ölçütleri ve açık dış bağımlılıklar.
4. [ARCHITECTURE](implementation/ARCHITECTURE.md): veri akışı, dosya haritası, Riot verileri ve mevcut teknik sınırlar.
5. [WORKFLOW](implementation/WORKFLOW.md): çalışma, test, hata inceleme ve belge güncelleme yöntemi.
6. [DECISIONS](implementation/DECISIONS.md) ve [son günlük](journal/2026-09-27.md): neyin neden değiştiği.

Analitik davranış değişecekse ayrıca [V1 raporunun](LoL_V1_Complete_Planning_Report.md) ilgili bölümlerini ve [TRACEABILITY](implementation/TRACEABILITY.md) kayıtlarını oku. Bir sonraki iş için otomatik olarak eski bir planı yürütme.

## Belge görevleri ve tek bilgi kaynağı

| Belge | Buraya ne yazılır? | Güncelleme biçimi |
|---|---|---|
| `implementation/STATUS.md` | Şimdiki durum, doğrulamanın sürümü/tarihi, açık sorunlar | Eski durumun yerine güncel özet |
| `implementation/ROADMAP.md` | Sonraki işler, öncelik, tamamlanma ölçütü, onay gerektiren konular | İş bittiğinde durumunu değiştir |
| `implementation/ARCHITECTURE.md` | Gerçek kodun sorumlulukları, sözleşmeleri ve sınırları | Kod değişince ilgili bölüm |
| `implementation/WORKFLOW.md` | Agentın çalışmaya başlama ve işi devretme yöntemi | Süreç değişince |
| `implementation/DECISIONS.md` | Tarihli karar, gerekçe, geçersiz kıldığı eski seçim | Yeni karar ekle; eskiyi silme |
| `implementation/TRACEABILITY.md` | Gereksinim → kod/test/kanıt eşlemesi | Etkilenen gereksinim değişince |
| `journal/YYYY-MM-DD.md` | O gün yapılanlar, sorunlar, kanıt, devralacak agent için not | Tarihli bölüm ekle |
| `superpowers/specs/`, `superpowers/plans/` | Belirli işin tasarımı ve uygulama adımları | Tarihli anlık görüntü; durum başlıkta |
| `LoL_V1_Complete_Planning_Report.md` | İlk ürün/analitik sözleşmesi, FR/M/AR/SC/FX/AT/G/V/DF kimlikleri | Tarihsel temel; güncel farklar karar kaydında |

### Çelişki olduğunda

- Son açık kullanıcı talebi ve güvenlik sınırları önce gelir. Ürün değişiklikleri `DECISIONS` içinde kaydedilir; buradaki öneriler kullanıcı onayı sayılmaz.
- “Uygulandı” iddiasını gerçek kodla, “doğrulandı” iddiasını aynı sürümde çalıştırılmış kontrolle teyit et. Kod ile belge çelişirse farkı kaydet; sessizce varsayım yapma.
- Tarihsel belgelerdeki İngilizce UI, üç tasarım, Git bulunmaması ve harita/rün/replay hakkındaki eski kapsam ifadeleri güncel davranışı anlatmaz. Güncel farklar `DECISIONS` içindedir. Temel analitik değişmezler geçerlidir.
- `STATUS` son özet, günlük ise geçmiş kanıttır. Eski bir başarılı test, daha yeni kodu otomatik olarak doğrulamaz.

## Mevcut kayıtlar

- [2026-12-22](journal/2026-12-22.md): ana sayfadan geçişte kaybolan kanıt penceresinin düzeltilmesi ve kök README.
- [2026-09-27](journal/2026-09-27.md): entegre Riot genişletmesi, commit edilmemiş hız sınırı düzeltmesi, belge denetimi ve bu hafıza düzeninin kurulması.
- [2026-09-20 tasarımı](superpowers/specs/2026-09-20-lol-v1-design.md) ve [ilk plan](superpowers/plans/2026-09-20-lol-v1-implementation.md): tarihsel başlangıç.
- [2026-09-26 Riot genişletme tasarımı](superpowers/specs/2026-09-26-riot-data-expansion-design.md): entegre veri genişletmesinin sözleşmesi.
- [2026-09-27 hafıza düzenleme planı](superpowers/plans/2026-09-27-docs-second-brain.md): bu belge görevinin kapsamı ve kabul ölçütleri.

Yeni günlük dosyalarını bu listeye ekle; bir agentın “en son ne oldu?” sorusu yalnız sohbet geçmişine bağlı kalmasın. Yeni dosyayı ancak mevcut belgeye sığmayan bağımsız bir ihtiyaç olduğunda oluştur. API anahtarı, `.env.local` içeriği, ham kişisel Riot yanıtları ve oturum bilgileri hiçbir belgeye yazılmaz.
