import { demoMatchesForScope, DEMO_PLAYER, DEMO_PROVENANCE } from "@/src/demo/fixtures";
import { METRIC_VERSION } from "@/src/domain/metrics";
import type { AnalysisSnapshot, MatchDetailResult, Queue, Role } from "@/src/domain/types";
import type { AnalysisRequest, SourceAdapter, SourceResult } from "@/src/server/adapters/source";

export function demoSnapshot(request: AnalysisRequest): AnalysisSnapshot {
  return {
    snapshotId: `${DEMO_PROVENANCE.snapshotId}:${request.queue}:${request.role}:${request.championId?.toLowerCase() ?? "all"}`,
    asOfMs: Date.UTC(2026, 1, 1, 12, 0, 0),
    scope: { playerId: DEMO_PLAYER.playerId, routingContext: DEMO_PLAYER.routingContext, queue: request.queue, role: request.role, championId: request.championId },
    player: DEMO_PLAYER,
    profile: {
      iconId: 588,
      level: 312,
      ranks: { state: "observed", data: [
        { queueType: "RANKED_SOLO_5x5", tier: "DIAMOND", rank: "II", leaguePoints: 42, wins: 83, losses: 71 },
        { queueType: "RANKED_FLEX_SR", tier: "EMERALD", rank: "I", leaguePoints: 18, wins: 34, losses: 29 },
      ] },
      masteries: { state: "observed", data: [
        { championId: "Ahri", level: 7, points: 128400 },
        { championId: "Ashe", level: 6, points: 76400 },
        { championId: "Garen", level: 5, points: 52200 },
      ] },
      challenges: { state: "observed", data: { level: "Gümüş", points: 438 } },
    },
    matches: demoMatchesForScope(request.queue, request.role),
    completeness: "complete",
    versions: { normalizer: "normalizer-v1", metrics: METRIC_VERSION, rules: "rules-demo-v1", content: "content-v1" },
    provenance: DEMO_PROVENANCE,
  };
}

export const demoAdapter: SourceAdapter = {
  async getSnapshot(request) {
    return { status: "ok", snapshot: demoSnapshot(request) };
  },
  async getMatchDetail(request, matchId): Promise<MatchDetailResult> {
    const snapshot = demoSnapshot(request);
    const match = snapshot.matches.find((item) => item.matchId === matchId);
    if (!match) return { status: "unavailable", reason: "Match not found.", provenance: snapshot.provenance };
    const participants = match.participants ?? [match.participant];
    const teams = [...new Set(participants.map((participant) => participant.teamId))].map((teamId, index) => ({
      teamId,
      win: teamId === match.participant.teamId ? match.result === "win" : match.result !== "win",
      bans: [{ championId: String(1 + index), pickTurn: index + 1 }],
      objectives: {
        baron: { state: "observed" as const, data: index },
        champion: { state: "observed" as const, data: 18 + index },
        dragon: { state: "observed" as const, data: 2 + index },
        tower: { state: "observed" as const, data: 5 + index },
      },
      bansAvailability: "observed" as const,
    }));
    return {
      status: "ok",
      detail: { match, participants, teams, timeline: { frames: match.frames, events: match.events }, replay: { state: "unavailable", reason: "No Riot replay link is available in demo data." } },
    };
  },
};

export function parseDemoMatchId(matchId: string): { queue: Queue; role: Role; matchId: string } | undefined {
  const [queue, role, index] = matchId.split("-");
  if ((queue !== "solo" && queue !== "flex") || !["top", "jungle", "mid", "bot", "support"].includes(role) || !index) return undefined;
  return { queue, role: role as Role, matchId };
}
