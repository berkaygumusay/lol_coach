import Link from "next/link";
import { queueLabel, roleLabel } from "@/src/domain/scope";
import type { MatchSummary } from "@/src/domain/analysis";
import type { Queue, Role } from "@/src/domain/types";
import { ChampionPortrait } from "@/src/components/GameArt";
import { pageQuery, type DesignVariant } from "@/src/presentation/design";

export function MatchList({ matches, queue, role, mode = "demo", riotId, server, championId, design, title = "Son maçlar" }: { matches: MatchSummary[]; queue: Queue; role: Role; mode?: "demo" | "live"; riotId?: string; server?: string; championId?: string; design: DesignVariant; title?: string }) {
  const reviewParams = new URLSearchParams({ queue, role });
  if (mode === "live" && riotId && server) {
    reviewParams.set("mode", "live");
    reviewParams.set("riotId", riotId);
    reviewParams.set("server", server);
  }
  if (championId) reviewParams.set("champion", championId);
  const headingId = `${title.toLowerCase().replaceAll(" ", "-")}-title`;
  return (
    <section aria-labelledby={headingId}>
      <div className="section-heading"><div><p className="card-kicker">Geçmiş</p><h2 id={headingId}>{title}</h2></div><span className="state-label">{queueLabel(queue)} · {roleLabel(role)}{championId ? ` · ${championId}` : ""}</span></div>
      <div className="match-list">
        {matches.length === 0 ? <p role="status" className="empty-copy">{title === "Son maçlar" ? "Bu kapsamda uygun maç bulunamadı. Kuyruk, rol veya şampiyon seçimini değiştirebilirsiniz." : "Bu listede gösterilecek maç yok."}</p> : matches.map((match) => (
            <Link className="match-card" aria-label={`Maçı incele: ${match.championId}`} key={match.matchId} href={`/match-review/${encodeURIComponent(match.matchId)}?${pageQuery(reviewParams.toString(), design)}`}>
            <ChampionPortrait championId={match.championId} version={match.version} />
            <span className="match-card-main"><span className={`result-label result-${match.result}`}>{match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</span><strong>{match.championId}</strong><small>{new Date(match.gameStartMs).toLocaleDateString("tr-TR", { month: "short", day: "numeric" })} · {Math.floor(match.durationSec / 60)} dk</small></span>
            <span className="match-card-meta"><span className="match-action">İncele <span aria-hidden="true">→</span></span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
