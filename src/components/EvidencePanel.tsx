"use client";

import { useEffect, useRef } from "react";
import type { FindingViewModel } from "@/src/domain/analysis";
import { FeedbackForm } from "@/src/components/FeedbackForm";

type EvidencePanelProps = {
  finding: FindingViewModel;
  scopeId: string;
  onClose: () => void;
};

export function EvidencePanel({ finding, scopeId, onClose }: EvidencePanelProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeButton.current?.focus(); }, []);

  return (
    <section className="evidence-panel" role="dialog" aria-modal="true" aria-labelledby="evidence-title">
      <div className="panel-heading">
        <div>
          <p className="card-kicker">Kanıt</p>
          <h2 id="evidence-title">{finding.title}</h2>
        </div>
        <button ref={closeButton} type="button" className="quiet-button" onClick={onClose}>Kanıtı kapat</button>
      </div>
      <p>{finding.observation}</p>
      <dl className="evidence-facts">
        <div><dt>Metrik kapsamı</dt><dd>{finding.evidence.currentCount} güncel değer · {finding.evidence.previousCount} önceki değer</dd></div>
        <div><dt>Yöntem</dt><dd>Maç başına gözlemlerin medyanı</dd></div>
        <div><dt>Kural</dt><dd>{finding.ruleId ?? "Tanımlayıcı metrik"} · {finding.version}</dd></div>
      </dl>
      <div className="evidence-table-wrap">
        <table>
          <caption>Bu karşılaştırmada kullanılan değerler</caption>
          <thead><tr><th scope="col">Güncel</th><th scope="col">Önceki</th></tr></thead>
          <tbody><tr><td>{finding.evidence.currentValues.join(", ") || "Kullanılamıyor"}</td><td>{finding.evidence.previousValues.join(", ") || "Kullanılamıyor"}</td></tr></tbody>
        </table>
      </div>
      <p className="limitation"><strong>Sınırlama:</strong> {finding.limitation}</p>
      <FeedbackForm findingId={finding.id} findingVersion={finding.version} scopeId={scopeId} />
    </section>
  );
}
