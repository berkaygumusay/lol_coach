import { NextResponse } from "next/server";
import type { Feedback, FeedbackCategory } from "@/src/domain/types";

const categories: FeedbackCategory[] = ["wrong-role", "wrong-value", "bad-comparison", "unclear-suggestion"];

function boundedString(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as Partial<Feedback>;
    if (!boundedString(body.findingId, 120) || !boundedString(body.findingVersion, 80) || !boundedString(body.scopeId, 240) || !categories.includes(body.category as FeedbackCategory) || typeof body.createdAtMs !== "number" || !Number.isFinite(body.createdAtMs)) {
      return NextResponse.json({ error: "Geri bildirim alanları geçersiz." }, { status: 400 });
    }
    if (body.note !== undefined && (typeof body.note !== "string" || body.note.length > 1000)) {
      return NextResponse.json({ error: "Geri bildirim notu çok uzun." }, { status: 400 });
    }
    const feedback: Feedback = {
      findingId: body.findingId.trim(),
      findingVersion: body.findingVersion.trim(),
      scopeId: body.scopeId.trim(),
      category: body.category as FeedbackCategory,
      ...(body.note?.trim() ? { note: body.note.trim() } : {}),
      createdAtMs: body.createdAtMs,
    };
    return NextResponse.json({ status: "accepted", message: "Geri bildirim inceleme için yerel olarak kaydedilmeye hazır.", feedback });
  } catch {
    return NextResponse.json({ error: "Geri bildirim gövdesi geçersiz." }, { status: 400 });
  }
}
