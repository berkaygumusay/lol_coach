# Proje hafızası düzenleme planı

Durum: uygulandı; sonraki kullanıcı talebiyle `codex/docs-second-brain` dalı pushlandı ve [PR #1](https://github.com/berkaygumusay/lol_coach/pull/1) açıldı, main'e merge edilmedi. Tarih: 2026-09-27. Temel: `32a7088`. Entegrasyon ve kontroller için [günlük](../../journal/2026-09-27.md). Bu plan tekrar uygulanacak aktif geliştirme listesi değildir; sonraki işler [ROADMAP](../../implementation/ROADMAP.md) içindedir.

## Amaç ve sınırlar

Bir agentın sohbet geçmişi olmadan projeyi ve en son checkpoint'i devralabilmesi. Mevcut docs'u yeniden kullan; uygulama kodunu, secret'ları ve ana checkout'u değiştirme. Tarihsel plan ile güncel state'i, öneri ile onaylı işi ve önceki test ile bugünkü kontrolü ayır.

## İş sırası

- [x] Native izole worktree oluştur; mevcut dirty değişiklikleri ve kullanıcı silmelerini kaydet.
- [x] V1 raporunu, eldeki spec/plan/status/decisions/traceability kayıtlarını ve ilgili gerçek kod/config/test akışını incele; çelişkileri günlükte listele.
- [x] `docs/README.md`, `implementation/ARCHITECTURE.md`, `ROADMAP.md`, `WORKFLOW.md` ve tarihli günlük oluştur.
- [x] STATUS/DECISIONS/TRACEABILITY ve kök AGENTS girişini güncelle; tarihsel belgeleri açık işaretle; önceden silinmiş dört belgeyi worktree'de de kaldır.
- [x] Göreli belge bağlantılarını ve kod/test yollarını doğrula; whitespace kontrolü temiz. Son secret/kapsam kontrolü ve sonuçlar günlükte kayıtlıdır.

## Kabul ölçütleri

Yeni agent giriş sırasını, gerçek kod sürümünü, yerel fix farkını, bilinen sorunları, sonraki somut işi, dış kapıları ve belge güncelleme protokolünü bulabilir. Silinmiş belgeye link kalmaz. Yalnız docs/AGENTS farkı vardır; önceki uygulama testleri yeni bir doğrulama gibi gösterilmez. İlk docs görevi commit/merge/push içermiyordu; sonraki kullanıcı talebi commit/push/PR'a izin verdi, merge yapılmadı.
