import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ChampionPortrait, dataDragonVersion, ItemIcon, PrimaryRuneIcon, SummonerSpellIcon } from "@/src/components/GameArt";
import type { MatchRecord, ParticipantRecord, Role, TeamRecord } from "@/src/domain/types";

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
  return value === undefined ? "Kullanılamıyor" : value;
}

const OBJECTIVES: Record<string, string> = { baron: "Baron Nashor", champion: "Şampiyon elemeleri", dragon: "Ejderha", horde: "Void grubu", inhibitor: "İnhibitör", riftHerald: "Vadinin Alameti", tower: "Kule" };

type ChampionName = { id: string; name: string };

function TeamCard({ players, ownTeam, result, currentParticipantId, team, version, championNames }: { players: ParticipantRecord[]; ownTeam: boolean; result: MatchRecord["result"]; currentParticipantId: string; team?: TeamRecord; version: string; championNames: Record<string, ChampionName> | null }) {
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
            <ChampionPortrait championId={player.championId} size={38} version={version} />
            <div className="team-player-copy"><strong>{playerName(player)}</strong><small>{roleLabel(player.role)} · {player.championId}</small></div>
            <span className="team-player-kda">{[player.stats.kills, player.stats.deaths, player.stats.assists].every((value) => value !== undefined) ? `${player.stats.kills} / ${player.stats.deaths} / ${player.stats.assists}` : "K / Ö / A kullanılamıyor"}</span>
          </li>
        ))}
      </ul>
      <div className="team-objectives"><h4>Hedefler ve yasaklamalar</h4><dl>
        {Object.entries(OBJECTIVES).map(([key, label]) => {
          const value = team?.objectives[key as keyof TeamRecord["objectives"]];
          return <div key={key}><dt>{label}</dt><dd>{value?.state === "observed" ? value.data : "Kullanılamıyor"}</dd></div>;
        })}
      </dl><p><strong>Yasaklamalar:</strong></p>{team?.bansAvailability === "observed" ? team.bans.length ? <ul className="team-ban-list">{team.bans.map((ban) => {
        const champion = championNames?.[ban.championId];
        return <li key={`${ban.championId}-${ban.pickTurn ?? "unknown"}`}>{champion ? <><ChampionPortrait championId={champion.id} size={26} version={version} /><span>{champion.name}</span></> : <span>{championNames === null ? `Şampiyon ID ${ban.championId} · Adı yükleniyor` : `Bilinmeyen şampiyon (ID ${ban.championId})`}</span>}</li>;
      })}</ul> : <p>Kayıt yok</p> : <p>Kullanılamıyor</p>}</div>
    </article>
  );
}

function detailedValue(value?: number) {
  return value === undefined ? "Kullanılamıyor" : value.toLocaleString("tr-TR");
}

function ScoreCell({ label, children }: { label: string; children: ReactNode }) {
  return <td data-label={label}><span className="scoreboard-mobile-label" aria-hidden="true">{label}</span><span className="scoreboard-mobile-value">{children}</span></td>;
}

function DetailedScoreboard({ players, match, version }: { players: ParticipantRecord[]; match: MatchRecord; version: string }) {
  return <details className="scoreboard-disclosure"><summary>Detaylı skor tablosunu aç</summary><div className="scoreboard-scroll"><table aria-label="Detaylı skor tablosu">
    <thead><tr>{["Takım", "Oyuncu", "Rol", "K", "Ö", "A", "Koridor CS", "Orman CS", "Toplam CS", "Altın kazanımı", "Mevcut altın", "Şampiyon hasarı", "Takım hasarı", "Görüş", "Eşyalar", "Büyüler", "Rün"].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
    <tbody>{players.map((player) => <tr key={player.participantId}>
      <ScoreCell label="Takım">{player.teamId === match.participant.teamId ? "Senin takımın" : "Rakip takım"}</ScoreCell>
      <th scope="row" data-label="Oyuncu">{playerName(player)}<small>{player.championId}</small></th>
      <ScoreCell label="Rol">{roleLabel(player.role)}</ScoreCell>
      <ScoreCell label="K">{detailedValue(player.stats.kills)}</ScoreCell><ScoreCell label="Ö">{detailedValue(player.stats.deaths)}</ScoreCell><ScoreCell label="A">{detailedValue(player.stats.assists)}</ScoreCell>
      <ScoreCell label="Koridor CS">{detailedValue(player.stats.laneCsAtEnd)}</ScoreCell><ScoreCell label="Orman CS">{detailedValue(player.stats.jungleCsAtEnd)}</ScoreCell><ScoreCell label="Toplam CS">{detailedValue(player.stats.csAtEnd)}</ScoreCell>
      <ScoreCell label="Altın kazanımı">{detailedValue(player.stats.earnedGoldAtEnd)}</ScoreCell><ScoreCell label="Mevcut altın">{detailedValue(player.stats.currentGold)}</ScoreCell><ScoreCell label="Şampiyon hasarı">{detailedValue(player.stats.damageToChampions)}</ScoreCell><ScoreCell label="Takım hasarı">{detailedValue(player.stats.teamDamageToChampions)}</ScoreCell><ScoreCell label="Görüş">{detailedValue(player.stats.visionScore)}</ScoreCell>
      <ScoreCell label="Eşyalar"><span className="game-asset-row">{player.items?.length ? player.items.map((item, index) => <ItemIcon key={`${item}-${index}`} itemId={item} version={version} />) : "Kullanılamıyor"}</span></ScoreCell>
      <ScoreCell label="Büyüler"><span className="game-asset-row">{player.summonerSpells?.length ? player.summonerSpells.map((spell, index) => <SummonerSpellIcon key={`${spell}-${index}`} spellId={spell} version={version} />) : "Kullanılamıyor"}</span></ScoreCell>
      <ScoreCell label="Rün">{player.primaryRune ? <PrimaryRuneIcon runeId={player.primaryRune.runeId} /> : "Kullanılamıyor"}</ScoreCell>
    </tr>)}</tbody>
  </table></div></details>;
}

export function TeamComparison({ match, teams }: { match: MatchRecord; teams: TeamRecord[] }) {
  const [championLookup, setChampionLookup] = useState<{ version: string; names: Record<string, ChampionName> } | null>(null);
  const patch = dataDragonVersion(match.version);
  useEffect(() => {
    let current = true;
    if (!patch) return () => { current = false; };
    fetch(`https://ddragon.leagueoflegends.com/cdn/${patch}/data/tr_TR/champion.json`)
      .then(async (response) => {
        if (!response.ok) throw new Error("Data Dragon champion data unavailable");
        return await response.json() as { data?: Record<string, unknown> };
      })
      .then(({ data }) => {
        const names: Record<string, ChampionName> = {};
        for (const entry of Object.values(data ?? {})) {
          if (typeof entry !== "object" || entry === null) continue;
          const { key, id, name } = entry as Record<string, unknown>;
          if (typeof key === "string" && typeof id === "string" && typeof name === "string") names[key] = { id, name };
        }
        if (current) setChampionLookup({ version: match.version, names });
      })
      .catch(() => { if (current) setChampionLookup({ version: match.version, names: {} }); });
    return () => { current = false; };
  }, [match.version, patch]);
  const championNames = !patch ? {} : championLookup?.version === match.version ? championLookup.names : null;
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
            const team = teams.find((record) => record.teamId === teamId);
            const result = team?.win === undefined ? ownTeam ? match.result : match.result === "win" ? "loss" : "win" : team.win ? "win" : "loss";
            return <TeamCard key={teamId} players={players.filter((player) => player.teamId === teamId)} ownTeam={ownTeam} result={result} currentParticipantId={match.participant.participantId} team={team} version={match.version} championNames={championNames} />;
          })}
          <DetailedScoreboard players={players} match={match} version={match.version} />
        </div>
      )}
    </section>
  );
}
