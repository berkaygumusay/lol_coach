import type { StudyCard as StudyCardData } from "@/src/domain/registry";

export function StudyCard({ card, generic }: { card: StudyCardData; generic: boolean }) {
  return (
    <article className="study-card">
      <div className="study-card-heading"><p className="card-kicker">Hazırlanmış çalışma kartı</p><span>{generic ? "Genel seçenek" : "Demo kural önerisi"}</span></div>
      <h2>{card.title}</h2>
      <p>{card.explanation}</p>
      <dl className="study-card-facts">
        <div><dt>İnceleme etkinliği</dt><dd>{card.activity}</dd></div>
        <div><dt>Uygulamanın izlediği</dt><dd>{card.tracks}</dd></div>
        <div><dt>Doğrulayamadığı</dt><dd>{card.cannotInfer}</dd></div>
      </dl>
    </article>
  );
}
