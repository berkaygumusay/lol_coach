import { ChampionPortrait } from "@/src/components/GameArt";
import type { MatchRecord, ParticipantRecord, Role } from "@/src/domain/types";

const ROLE_LABELS: Record<Role, string> = { top: "Üst", jungle: "Orman", mid: "Orta", bot: "Alt", support: "Destek" };

function playerName(player: ParticipantRecord) {
  const name = player.gameName?.trim() || `Oyuncu ${player.participantId}`;
  return player.tagLine ? `${name}#${player.tagLine}` : name;
}

function roleLabel(role: Role | null) {
  return role ? ROLE_LABELS[role] : "Rol bilinmiyor";
}

function teamTotals(players: ParticipantRecord[]) {
  const total = (key: "kills" | "deaths" | "assists") => {
    const values = players.map((player) => player.stats[key]);
    return values.every((value): value is number => value !== undefined) ? values.reduce((sum, value) => sum + value, 0) : undefined;
  };
  return { kills: total("kills"), deaths: total("deaths"), assists: total("assists") };
}

function stat(value?: number) {
  return value === undefined ? "—" : value;
}

function TeamCard({ players, ownTeam, result, currentParticipantId }: { players: ParticipantRecord[]; ownTeam: boolean; result: MatchRecord["result"]; currentParticipantId: string }) {
  const totals = teamTotals(players);
  return (
    <article className={`team-panel ${ownTeam ? "team-panel-own" : "team-panel-opponent"}`}>
      <header className="team-panel-header">
        <div>
          <p className="team-panel-kicker">{ownTeam ? "Senin takımın" : "Rakip takım"}</p>
          <h3>{result === "win" ? "Galibiyet" : "Mağlubiyet"}</h3>
        </div>
        <div className="team-panel-total"><strong>{stat(totals.kills)} / {stat(totals.deaths)} / {stat(totals.assists)}</strong><small>Takım K / Ö / A</small></div>
      </header>
      <ul className="team-player-list">
        {players.map((player) => (
          <li className={`team-player-row ${ownTeam && player.participantId === currentParticipantId ? "team-player-current" : ""}`} key={player.participantId}>
            <ChampionPortrait championId={player.championId} size={38} />
            <div className="team-player-copy"><strong>{playerName(player)}</strong><small>{roleLabel(player.role)} · {player.championId}</small></div>
            <span className="team-player-kda">{stat(player.stats.kills)} / {stat(player.stats.deaths)} / {stat(player.stats.assists)}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function TeamComparison({ match }: { match: MatchRecord }) {
  const players = match.participants ?? [match.participant];
  const teamIds = Array.from(new Set(players.map((player) => player.teamId)));
  const orderedTeamIds = [match.participant.teamId, ...teamIds.filter((teamId) => teamId !== match.participant.teamId)];

  return (
    <section className="team-comparison" aria-label="Takım karşılaştırması">
      <div className="section-heading">
        <div><p className="card-kicker">Maç kadroları</p><h2>Takımlar</h2></div>
        <span className="state-label">{players.length} oyuncu kaydı</span>
      </div>
      {teamIds.length < 2 ? <p className="empty-panel">İki takımın kadro bilgisi bu maç kaydında bulunmuyor.</p> : (
        <div className="team-comparison-grid">
          {orderedTeamIds.slice(0, 2).map((teamId) => {
            const ownTeam = teamId === match.participant.teamId;
            return <TeamCard key={teamId} players={players.filter((player) => player.teamId === teamId)} ownTeam={ownTeam} result={ownTeam ? match.result : match.result === "win" ? "loss" : "win"} currentParticipantId={match.participant.participantId} />;
          })}
        </div>
      )}
    </section>
  );
}
