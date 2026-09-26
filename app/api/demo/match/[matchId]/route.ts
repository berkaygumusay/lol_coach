import { NextResponse } from "next/server";
import { buildMatchReview } from "@/src/domain/analysis";
import { demoAdapter, parseDemoMatchId } from "@/src/demo/demo-adapter";
import { serializeViewModel } from "@/src/server/view-model";

export async function GET(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const parsed = parseDemoMatchId(matchId);
  if (!parsed) return NextResponse.json({ error: "Maç bulunamadı" }, { status: 404 });
  const championId = new URL(request.url).searchParams.get("champion")?.trim() || undefined;
  const result = await demoAdapter.getSnapshot({ playerId: "demo-puuid-1", routingContext: "europe", queue: parsed.queue, role: parsed.role, championId });
  if (result.status !== "ok") return NextResponse.json(result, { status: 503 });
  const detail = await demoAdapter.getMatchDetail({ playerId: "demo-puuid-1", routingContext: "europe", queue: parsed.queue, role: parsed.role, championId }, matchId);
  if (detail.status !== "ok") return NextResponse.json({ error: "Maç bulunamadı" }, { status: 404 });
  try {
    return NextResponse.json(serializeViewModel(buildMatchReview(result.snapshot, matchId, { mode: "demo", synthetic: true, anchorMaxAgeSec: 30 }, detail.detail)));
  } catch {
    return NextResponse.json({ error: "Maç bulunamadı" }, { status: 404 });
  }
}
