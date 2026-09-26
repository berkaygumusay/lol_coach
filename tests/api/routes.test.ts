import { describe, expect, it } from "vitest";
import { GET as getDemoAnalysis } from "@/app/api/demo/analysis/route";
import { GET as getDemoMatch } from "@/app/api/demo/match/[matchId]/route";
import { GET as getLiveAnalysis } from "@/app/api/live/analysis/route";

describe("typed server routes", () => {
  it("returns deterministic demo analysis without secrets", async () => {
    const response = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=solo&role=mid"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.provenance.mode).toBe("demo");
    expect(body.scope).toMatchObject({ queue: "solo", role: "mid" });
    expect(JSON.stringify(body)).not.toContain("RIOT_API_KEY");
  });

  it("forwards an optional champion filter into demo analysis", async () => {
    const response = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=solo&role=mid&champion=Ahri"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.scope).toMatchObject({ queue: "solo", role: "mid", championId: "Ahri" });
    expect(body.recentMatches.every((match: { championId: string }) => match.championId === "Ahri")).toBe(true);
  });

  it("rejects unsupported scope input", async () => {
    const response = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=aram&role=mid"));

    expect(response.status).toBe(400);
  });

  it("returns a match review and a typed not-found state", async () => {
    const found = await getDemoMatch(new Request("http://localhost/api/demo/match/A15"), { params: Promise.resolve({ matchId: "solo-mid-15" }) });
    const missing = await getDemoMatch(new Request("http://localhost/api/demo/match/nope"), { params: Promise.resolve({ matchId: "missing" }) });

    expect(found.status).toBe(200);
    const detail = await found.json();
    expect(detail.provenance.mode).toBe("demo");
    expect(detail.match.participants).toHaveLength(10);
    expect(detail.teams).toHaveLength(2);
    expect(detail.replay.state).toBe("unavailable");
    expect(missing.status).toBe(404);
  });

  it("keeps overview history compact while reviews load rich detail", async () => {
    const response = await getDemoAnalysis(new Request("http://localhost/api/demo/analysis?queue=solo&role=mid"));
    const body = await response.json();

    expect(body.eligibleMatches[0]).not.toHaveProperty("participants");
    expect(body.eligibleMatches[0].events.every((event: { type: string }) => event.type === "player-death")).toBe(true);
  });

  it("does not replace an unavailable live source with demo data", async () => {
    const previousKey = process.env.RIOT_API_KEY;
    delete process.env.RIOT_API_KEY;
    const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=solo&role=mid&riotId=Mira%23DEMO&server=TR1"));
    if (previousKey) process.env.RIOT_API_KEY = previousKey;

    expect(response.status).toBe(503);
    expect((await response.json()).provenance.mode).toBe("live");
  });

  it("rejects a malformed Riot ID before contacting the live source", async () => {
    const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=solo&role=mid&riotId=Mira&server=TR1"));

    expect(response.status).toBe(400);
  });
});
