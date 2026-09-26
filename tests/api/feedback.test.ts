import { describe, expect, it } from "vitest";
import { POST } from "@/app/api/feedback/route";
import { GET as getDemoAnalysis } from "@/app/api/demo/analysis/route";

describe("feedback route", () => {
  it("accepts bounded feedback with finding, version, and scope", async () => {
    const response = await POST(new Request("http://localhost/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        findingId: "AR07:descriptive-farm",
        findingVersion: "metrics-v2",
        scopeId: "demo-player|TR1|solo|mid",
        category: "unclear-suggestion",
        note: "The comparison is clear but I need more context.",
        createdAtMs: 1_700_000_000_000,
      }),
    }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("accepted");
    expect(body.feedback).toMatchObject({ findingId: "AR07:descriptive-farm", findingVersion: "metrics-v2", scopeId: "demo-player|TR1|solo|mid", category: "unclear-suggestion" });
  });

  it("rejects unknown categories and oversized notes", async () => {
    const response = await POST(new Request("http://localhost/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ findingId: "x", findingVersion: "v1", scopeId: "scope", category: "not-a-category", note: "x".repeat(1001), createdAtMs: 1 }),
    }));

    expect(response.status).toBe(400);
  });

  it("does not mutate deterministic analysis", async () => {
    const before = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=solo&role=mid"));
    await POST(new Request("http://localhost/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ findingId: "x", findingVersion: "v1", scopeId: "scope", category: "wrong-value", createdAtMs: 1 }),
    }));
    const after = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=solo&role=mid"));

    expect(await before.text()).toBe(await after.text());
  });
});
