import type { AnalysisSnapshot, MatchDetailResult, Queue, Role } from "@/src/domain/types";

export type AnalysisRequest = {
  playerId: string;
  routingContext: string;
  queue: Queue;
  role: Role;
  championId?: string;
  gameName?: string;
  tagLine?: string;
  server?: string;
};

export type SourceResult =
  | { status: "ok"; snapshot: AnalysisSnapshot }
  | { status: "unavailable" | "error"; reason: string; provenance: AnalysisSnapshot["provenance"] };

export type SourceAdapter = {
  getSnapshot(request: AnalysisRequest): Promise<SourceResult>;
  getMatchDetail(request: AnalysisRequest, matchId: string): Promise<MatchDetailResult>;
};
