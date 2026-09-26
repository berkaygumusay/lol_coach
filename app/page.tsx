import { CoachApp } from "@/src/components/CoachApp";
import { parseQueue, parseRole } from "@/src/domain/scope";
import type { Queue, Role } from "@/src/domain/types";
import { parseDesignVariant } from "@/src/presentation/design";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ design?: string | string[]; queue?: string; role?: string; champion?: string; mode?: string; riotId?: string; server?: string }> }) {
  const params = await searchParams;
  let queue: Queue = "solo";
  let role: Role = "mid";
  try { queue = parseQueue(params.queue ?? queue); role = parseRole(params.role ?? role); } catch { /* safe landing defaults */ }
  return <CoachApp initialLanding initialDesign={parseDesignVariant(params.design)} initialQueue={queue} initialRole={role} initialChampion={params.champion} initialMode={params.mode === "live" ? "live" : "demo"} initialRiotId={params.riotId ?? ""} initialServer={params.server} />;
}
