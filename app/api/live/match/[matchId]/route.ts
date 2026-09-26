import { NextResponse } from "next/server";
import { buildMatchReview } from "@/src/domain/analysis";
import { parseQueue, parseRole } from "@/src/domain/scope";
import { parseRiotId, riotAdapter } from "@/src/server/adapters/riot";
import { serializeViewModel } from "@/src/server/view-model";

export async function GET(request: Request, { params }: { params: Promise<{ matchId: string }> }) {
  const { matchId } = await params;
  const search = new URL(request.url).searchParams;
  try {
    const queue = parseQueue(search.get("queue") ?? "solo");
    const role = parseRole(search.get("role") ?? "mid");
    const championId = search.get("champion")?.trim() || undefined;
    const parsedRiotId = parseRiotId(search.get("riotId")?.trim() ?? "");
    const server = search.get("server")?.trim().toUpperCase() ?? "";
    if (!parsedRiotId || !server) return NextResponse.json({ error: "Geçerli bir Riot ID ve sunucu gereklidir." }, { status: 400 });
    const result = await riotAdapter.getSnapshot({ playerId: "unresolved", routingContext: "unknown", queue, role, championId, ...parsedRiotId, server }).catch(() => null);
    if (!result) return NextResponse.json({ error: "Canlı kaynak şu anda kullanılamıyor." }, { status: 503 });
    if (result.status !== "ok") return NextResponse.json(result, { status: 503 });
    const detail = await riotAdapter.getMatchDetail({ playerId: "unresolved", routingContext: "unknown", queue, role, championId, ...parsedRiotId, server }, matchId).catch(() => null);
    if (!detail) return NextResponse.json({ error: "Canlı kaynak şu anda kullanılamıyor." }, { status: 503 });
    if (detail.status !== "ok") return NextResponse.json(detail, { status: 503 });
    try {
      return NextResponse.json(serializeViewModel(buildMatchReview(result.snapshot, matchId, { mode: "live", anchorMaxAgeSec: 30 }, detail.detail)));
    } catch {
      return NextResponse.json({ error: "Maç bulunamadı." }, { status: 404 });
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Canlı maç kapsamı geçersiz." }, { status: 400 });
  }
}
