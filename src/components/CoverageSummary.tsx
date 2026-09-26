import type { AnalysisViewModel } from "@/src/domain/analysis";

export function CoverageSummary({ coverage, championId }: { coverage: AnalysisViewModel["coverage"]; championId?: string }) {
  return (
    <section className="coverage-grid" aria-label="Pencere kapsamı">
      <div className="coverage-item">
        <span>Güncel pencere</span>
        <strong>{coverage.currentCount} uygun maç</strong>
        <small>{championId ? `${championId} ile oynanan uygun maçlar` : "Bu kuyruk ve roldeki en yeni maçlar"}</small>
      </div>
      <div className="coverage-item">
        <span>Karşılaştırma penceresi</span>
        <strong>{coverage.previousCount} önceki maç</strong>
        <small>Güncel pencereden hemen önceki maçlar</small>
      </div>
      <div className="coverage-item">
        <span>Anlık görüntü</span>
        <strong>{coverage.discovery === "complete" ? "Tamam" : "İnceleme gerekli"}</strong>
        <small>{new Date(coverage.lastCheckedAtMs).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}</small>
      </div>
    </section>
  );
}
