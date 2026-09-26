import type { AnalysisSnapshot, MatchRecord, NormalizedHistory, ScopeKey, WindowSnapshot } from "@/src/domain/types";

function eligibleReason(match: MatchRecord, scope: ScopeKey): string | undefined {
  if (match.queue !== scope.queue || match.participant.role !== scope.role) return "scope-mismatch";
  if (scope.championId && match.championId.toLowerCase() !== scope.championId.toLowerCase()) return "scope-mismatch";
  if (match.status !== "completed") return `${match.status}-match-status`;
  if (match.gameEndMs <= match.gameStartMs) return "reversed-match-times";
  if (match.participant.roleState !== "resolved") return "uncertain-role";
  if (!match.participant.participantId) return "missing-participant";
  return undefined;
}

function newerRecord(left: MatchRecord, right: MatchRecord): MatchRecord {
  return (right.correctionRevision ?? 0) > (left.correctionRevision ?? 0) ? right : left;
}

export function normalizeEligibleMatches(snapshot: AnalysisSnapshot): NormalizedHistory {
  const unique = new Map<string, MatchRecord>();
  const excluded: Array<{ matchId: string; reason: string }> = [];

  for (const match of snapshot.matches) {
    const reason = eligibleReason(match, snapshot.scope);
    if (reason === "scope-mismatch") continue;
    if (reason) {
      excluded.push({ matchId: match.matchId, reason });
      continue;
    }
    const previous = unique.get(match.matchId);
    unique.set(match.matchId, previous ? newerRecord(previous, match) : match);
  }

  const matches = [...unique.values()].sort((left, right) => {
    const timeOrder = right.gameStartMs - left.gameStartMs;
    return timeOrder || left.matchId.localeCompare(right.matchId);
  });

  return {
    scope: snapshot.scope,
    matches,
    excluded,
    discovery: snapshot.completeness === "unresolved"
      || matches.some((match) => match.discoveryState === "unresolved")
      ? "unresolved"
      : snapshot.completeness === "partial" || snapshot.completeness === "stale"
        ? "provisional"
        : "complete",
    asOfMs: snapshot.asOfMs,
  };
}

export function buildWindows(history: NormalizedHistory, scope: ScopeKey): WindowSnapshot {
  const scoped = history.matches.filter((match) => match.queue === scope.queue
    && match.participant.role === scope.role
    && (!scope.championId || match.championId.toLowerCase() === scope.championId.toLowerCase()));

  return {
    current: scoped.slice(0, 10),
    previous: scoped.slice(10, 20),
    discovery: history.discovery,
    asOfMs: history.asOfMs,
  };
}

export function historicalReference(history: NormalizedHistory, matchId: string, limit = 10): MatchRecord[] {
  const index = history.matches.findIndex((match) => match.matchId === matchId);
  if (index < 0) return [];
  return history.matches.slice(index + 1, index + 1 + limit);
}
