import type { FindingViewModel } from "@/src/domain/analysis";

type FindingCardProps = {
  finding: FindingViewModel;
  onEvidence: (button: HTMLButtonElement) => void;
};

export function FindingCard({ finding, onEvidence }: FindingCardProps) {
  return (
    <article className="finding-card">
      <div className="signal-stripe" aria-hidden="true" />
      <div>
        <p className="card-kicker">Gözlemlenen karşılaştırma</p>
        <h3>{finding.title}</h3>
        <p>{finding.observation}</p>
        <p className="limitation">{finding.limitation}</p>
        <button type="button" className="text-button" onClick={(event) => onEvidence(event.currentTarget)}>Kanıtı göster</button>
      </div>
    </article>
  );
}
