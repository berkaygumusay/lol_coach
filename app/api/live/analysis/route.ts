import { NextResponse } from "next/server";
import { buildAnalysis } from "@/src/domain/analysis";
import { parseQueue, parseRole } from "@/src/domain/scope";
import { parseRiotId, riotAdapter } from "@/src/server/adapters/riot";
import { serializeViewModel } from "@/src/server/view-model";

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    try {
      const queue = parseQueue(params.get("queue") ?? "solo");
      const role = parseRole(params.get("role") ?? "mid");
      const championId = params.get("champion")?.trim() || undefined;
    const riotId = params.get("riotId")?.trim() ?? "";
    const parsedRiotId = parseRiotId(riotId);
    const server = params.get("server")?.trim().toUpperCase() ?? "";
    if (!parsedRiotId || !server) return NextResponse.json({ error: "Geçerli bir Riot ID ve sunucu gereklidir." }, { status: 400 });
    const result = await riotAdapter.getSnapshot({ playerId: "unresolved", routingContext: "unknown", queue, role, championId, ...parsedRiotId, server }).catch(() => null);
    if (!result) return NextResponse.json({ error: "Canlı kaynak şu anda kullanılamıyor." }, { status: 503 });
    if (result.status !== "ok") return NextResponse.json(result, { status: 503 });
    return NextResponse.json(serializeViewModel(buildAnalysis(result.snapshot, { mode: "live", anchorMaxAgeSec: 30 })));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kapsam geçersiz" }, { status: 400 });
  }
}
