import { CoachApp } from "@/src/components/CoachApp";
import { parseQueue, parseRole } from "@/src/domain/scope";
import type { Queue, Role } from "@/src/domain/types";
import { parseDesignVariant } from "@/src/presentation/design";

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ queue?: string; role?: string; champion?: string; study?: string; mode?: string; riotId?: string; server?: string; design?: string | string[] }> }) {
  const params = await searchParams;
  let queue: Queue = "solo";
  let role: Role = "mid";
  try { queue = parseQueue(params.queue ?? queue); role = parseRole(params.role ?? role); } catch { /* safe demo defaults */ }
  return <CoachApp initialView="progress" initialDesign={parseDesignVariant(params.design)} initialQueue={queue} initialRole={role} initialChampion={params.champion} studyId={params.study} initialMode={params.mode === "live" ? "live" : "demo"} initialRiotId={params.riotId} initialServer={params.server} />;
}
