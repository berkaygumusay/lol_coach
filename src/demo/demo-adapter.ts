import { demoMatchesForScope, DEMO_PLAYER, DEMO_PROVENANCE } from "@/src/demo/fixtures";
import type { AnalysisSnapshot, Queue, Role } from "@/src/domain/types";
import type { AnalysisRequest, SourceAdapter, SourceResult } from "@/src/server/adapters/source";

export function demoSnapshot(request: AnalysisRequest): AnalysisSnapshot {
  return {
    snapshotId: `${DEMO_PROVENANCE.snapshotId}:${request.queue}:${request.role}:${request.championId?.toLowerCase() ?? "all"}`,
    asOfMs: Date.UTC(2026, 1, 1, 12, 0, 0),
    scope: { playerId: DEMO_PLAYER.playerId, routingContext: DEMO_PLAYER.routingContext, queue: request.queue, role: request.role, championId: request.championId },
    player: DEMO_PLAYER,
    matches: demoMatchesForScope(request.queue, request.role),
    completeness: "complete",
    versions: { normalizer: "normalizer-v1", metrics: "metrics-v1", rules: "rules-demo-v1", content: "content-v1" },
    provenance: DEMO_PROVENANCE,
  };
}

export const demoAdapter: SourceAdapter = {
  async getSnapshot(request) {
    return { status: "ok", snapshot: demoSnapshot(request) };
  },
};

export function parseDemoMatchId(matchId: string): { queue: Queue; role: Role; matchId: string } | undefined {
  const [queue, role, index] = matchId.split("-");
  if ((queue !== "solo" && queue !== "flex") || !["top", "jungle", "mid", "bot", "support"].includes(role) || !index) return undefined;
  return { queue, role: role as Role, matchId };
}
