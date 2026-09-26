import { CoachApp } from "@/src/components/CoachApp";
import { parseQueue, parseRole } from "@/src/domain/scope";
import type { Queue, Role } from "@/src/domain/types";
import { parseDesignVariant } from "@/src/presentation/design";

export default async function MatchReviewPage({ params, searchParams }: { params: Promise<{ matchId: string }>; searchParams: Promise<{ queue?: string; role?: string; champion?: string; mode?: string; riotId?: string; server?: string; design?: string | string[] }> }) {
  const { matchId } = await params;
  const query = await searchParams;
  let queue: Queue = "solo";
  let role: Role = "mid";
  try { queue = parseQueue(query.queue ?? queue); role = parseRole(query.role ?? role); } catch { /* safe demo defaults */ }
  return <CoachApp initialView="review" matchId={matchId} initialDesign={parseDesignVariant(query.design)} initialQueue={queue} initialRole={role} initialChampion={query.champion} initialMode={query.mode === "live" ? "live" : "demo"} initialRiotId={query.riotId} initialServer={query.server} />;
}
