import { NextResponse } from "next/server";
import { buildAnalysis } from "@/src/domain/analysis";
import { parseQueue, parseRole } from "@/src/domain/scope";
import { demoAdapter } from "@/src/demo/demo-adapter";
import { serializeViewModel } from "@/src/server/view-model";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  try {
    const queue = parseQueue(params.get("queue") ?? "solo");
    const role = parseRole(params.get("role") ?? "mid");
    const championId = params.get("champion")?.trim() || undefined;
    const result = await demoAdapter.getSnapshot({ playerId: "demo-puuid-1", routingContext: "europe", queue, role, championId });
    if (result.status !== "ok") return NextResponse.json(result, { status: 503 });
    return NextResponse.json(serializeViewModel(buildAnalysis(result.snapshot, { mode: "demo", synthetic: true, anchorMaxAgeSec: 30 })));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kapsam geçersiz" }, { status: 400 });
  }
}
