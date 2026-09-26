type SourceStateProps = {
  mode: "demo" | "live";
  state: "loading" | "ready" | "partial" | "stale" | "unresolved" | "unavailable" | "review-needed";
};

const labels: Record<SourceStateProps["state"], string> = {
  loading: "Anlık görüntü hazırlanıyor",
  ready: "Anlık görüntü hazır",
  partial: "Kısmi zaman çizelgesi",
  stale: "Anlık görüntü eski olabilir",
  unresolved: "Geçmiş keşfi incelenmeli",
  unavailable: "Kaynak kullanılamıyor",
  "review-needed": "İnceleme gerekli",
};

export function SourceState({ mode, state }: SourceStateProps) {
  return <span className={`source-state source-${state}`} aria-label={`Kaynak durumu: ${labels[state]}`}>
    {mode === "demo" ? "Demo / sentetik veri" : "Canlı kaynak"} · {labels[state]}
  </span>;
}
