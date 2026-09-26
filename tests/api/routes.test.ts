import { describe, expect, it, vi } from "vitest";
import { GET as getDemoAnalysis } from "@/app/api/demo/analysis/route";
import { GET as getDemoMatch } from "@/app/api/demo/match/[matchId]/route";
import { GET as getLiveAnalysis } from "@/app/api/live/analysis/route";
import { GET as getLiveMatch } from "@/app/api/live/match/[matchId]/route";
import { demoAdapter, demoSnapshot } from "@/src/demo/demo-adapter";
import { riotAdapter } from "@/src/server/adapters/riot";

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
    expect(body.eligibleMatches[0].frames.every((frame: { participantId: string }) => frame.participantId === body.eligibleMatches[0].participant.participantId)).toBe(true);
    expect(body.eligibleMatches[0].events.every((event: { type: string }) => event.type === "player-death")).toBe(true);

    const matchId = body.eligibleMatches[0].matchId;
    const detailResponse = await getDemoMatch(new Request(`http://localhost/api/demo/match/${matchId}`), { params: Promise.resolve({ matchId }) });
    const detail = await detailResponse.json();
    expect(detail.match.participants).toHaveLength(10);
    expect(detail.teams).toHaveLength(2);
    expect(detail.events.length).toBeGreaterThan(body.eligibleMatches[0].events.length);
  });

  it("keeps a successful live overview compact without source payloads", async () => {
    const request = { playerId: "unresolved", routingContext: "unknown", queue: "flex" as const, role: "mid" as const, gameName: "TestPlayer", tagLine: "TR1", server: "TR1" };
    const snapshot = demoSnapshot(request);
    snapshot.provenance = { ...snapshot.provenance, mode: "live", source: "riot-api", snapshotId: "live-overview-test" };
    Object.assign(snapshot, { rawRiotPayload: "live-overview-raw-sentinel" });
    for (const match of snapshot.matches) {
      for (const participant of match.participants ?? []) {
        if (participant !== match.participant) Object.assign(participant, { rawRiotPayload: "live-overview-raw-sentinel" });
      }
    }

    const adapterSpy = vi.spyOn(riotAdapter, "getSnapshot").mockResolvedValue({ status: "ok", snapshot });
    try {
      const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=flex&role=mid&riotId=TestPlayer%23TR1&server=TR1"));
      const body = await response.json();
      const serialized = JSON.stringify(body);
      const matches = body.eligibleMatches as Array<{ events: Array<{ type: string }>; frames: Array<{ participantId: string }>; participant: { participantId: string } }>;

      expect(response.status).toBe(200);
      expect(body.provenance.mode).toBe("live");
      expect(matches.length).toBeGreaterThan(0);
      expect(body).not.toHaveProperty("match");
      expect(body).not.toHaveProperty("teams");
      expect(body).not.toHaveProperty("replay");
      expect(matches[0]).not.toHaveProperty("participants");
      expect(matches[0]).not.toHaveProperty("teams");
      expect(matches[0]).not.toHaveProperty("replay");
      expect(matches[0].events.every((event) => event.type === "player-death")).toBe(true);
      expect(matches[0].frames.every((frame) => frame.participantId === matches[0].participant.participantId)).toBe(true);
      expect(serialized).not.toContain("live-overview-raw-sentinel");
      expect(serialized).not.toContain("RIOT_API_KEY");
    } finally {
      adapterSpy.mockRestore();
    }
  });

  it("serializes normalized live match detail without credentials or raw Riot payloads", async () => {
    const request = { playerId: "unresolved", routingContext: "unknown", queue: "flex" as const, role: "mid" as const, gameName: "TestPlayer", tagLine: "TR1", server: "TR1" };
    const snapshot = demoSnapshot(request);
    snapshot.provenance = { ...snapshot.provenance, mode: "live", source: "riot-api", snapshotId: "route-test" };
    Object.assign(snapshot, { rawRiotPayload: "raw-payload-sentinel", credential: "credential-sentinel" });
    const matchId = snapshot.matches[0].matchId;
    const detailResult = await demoAdapter.getMatchDetail(request, matchId);
    expect(detailResult.status).toBe("ok");
    if (detailResult.status !== "ok") return;
    Object.assign(detailResult.detail, { rawRiotPayload: "raw-payload-sentinel", credential: "credential-sentinel" });

    const snapshotSpy = vi.spyOn(riotAdapter, "getSnapshot").mockResolvedValue({ status: "ok", snapshot });
    const detailSpy = vi.spyOn(riotAdapter, "getMatchDetail").mockResolvedValue(detailResult);
    try {
      const response = await getLiveMatch(
        new Request(`http://localhost/api/live/match/${matchId}?queue=flex&role=mid&riotId=TestPlayer%23TR1&server=TR1`),
        { params: Promise.resolve({ matchId }) },
      );
      const body = await response.json();
      const serialized = JSON.stringify(body);

      expect(response.status).toBe(200);
      expect(body.provenance.mode).toBe("live");
      expect(body.match.participants).toHaveLength(10);
      expect(body.teams).toHaveLength(2);
      expect(serialized).not.toContain("RIOT_API_KEY");
      expect(serialized).not.toContain("raw-payload-sentinel");
      expect(serialized).not.toContain("credential-sentinel");
    } finally {
      snapshotSpy.mockRestore();
      detailSpy.mockRestore();
    }
  });

  it("returns a sanitized unavailable response when the live adapter throws", async () => {
    const adapterSpy = vi.spyOn(riotAdapter, "getSnapshot").mockRejectedValue(new Error("credential-sentinel raw-payload-sentinel"));
    try {
      const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=flex&role=mid&riotId=TestPlayer%23TR1&server=TR1"));
      const serialized = await response.text();

      expect(response.status).toBe(503);
      expect(serialized).not.toContain("credential-sentinel");
      expect(serialized).not.toContain("raw-payload-sentinel");
      expect(serialized).toContain("Canlı kaynak şu anda kullanılamıyor.");
    } finally {
      adapterSpy.mockRestore();
    }
  });

  it("sanitizes live match detail adapter failures", async () => {
    const request = { playerId: "unresolved", routingContext: "unknown", queue: "flex" as const, role: "mid" as const, gameName: "TestPlayer", tagLine: "TR1", server: "TR1" };
    const snapshotSpy = vi.spyOn(riotAdapter, "getSnapshot").mockResolvedValue({ status: "ok", snapshot: demoSnapshot(request) });
    const detailSpy = vi.spyOn(riotAdapter, "getMatchDetail").mockRejectedValue(new Error("credential-sentinel raw-payload-sentinel"));
    try {
      const response = await getLiveMatch(
        new Request("http://localhost/api/live/match/flex-mid-1?queue=flex&role=mid&riotId=TestPlayer%23TR1&server=TR1"),
        { params: Promise.resolve({ matchId: "flex-mid-1" }) },
      );
      const serialized = await response.text();

      expect(response.status).toBe(503);
      expect(serialized).not.toContain("credential-sentinel");
      expect(serialized).not.toContain("raw-payload-sentinel");
      expect(serialized).toContain("Canlı kaynak şu anda kullanılamıyor.");
    } finally {
      snapshotSpy.mockRestore();
      detailSpy.mockRestore();
    }
  });

  it("sanitizes live match snapshot adapter failures", async () => {
    const snapshotSpy = vi.spyOn(riotAdapter, "getSnapshot").mockRejectedValue(new Error("credential-sentinel raw-payload-sentinel"));
    const detailSpy = vi.spyOn(riotAdapter, "getMatchDetail").mockRejectedValue(new Error("must not be called"));
    try {
      const response = await getLiveMatch(
        new Request("http://localhost/api/live/match/flex-mid-1?queue=flex&role=mid&riotId=TestPlayer%23TR1&server=TR1"),
        { params: Promise.resolve({ matchId: "flex-mid-1" }) },
      );
      const serialized = await response.text();

      expect(response.status).toBe(503);
      expect(serialized).not.toContain("credential-sentinel");
      expect(serialized).not.toContain("raw-payload-sentinel");
      expect(detailSpy).not.toHaveBeenCalled();
    } finally {
      snapshotSpy.mockRestore();
      detailSpy.mockRestore();
    }
  });

  it("does not replace an unavailable live source with demo data", async () => {
    const previousKey = process.env.RIOT_API_KEY;
    delete process.env.RIOT_API_KEY;
    try {
      const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=solo&role=mid&riotId=Mira%23DEMO&server=TR1"));
      const body = await response.json();
      expect(response.status).toBe(503);
      expect(body.provenance.mode).toBe("live");
      expect(body.status).toBe("unavailable");
      expect(JSON.stringify(body)).not.toContain("synthetic-demo");

      const detailResponse = await getLiveMatch(
        new Request("http://localhost/api/live/match/TR1_123?queue=solo&role=mid&riotId=Mira%23DEMO&server=TR1"),
        { params: Promise.resolve({ matchId: "TR1_123" }) },
      );
      const detailBody = await detailResponse.json();
      expect(detailResponse.status).toBe(503);
      expect(detailBody.status).toBe("unavailable");
      expect(JSON.stringify(detailBody)).not.toContain("synthetic-demo");
    } finally {
      if (previousKey === undefined) delete process.env.RIOT_API_KEY;
      else process.env.RIOT_API_KEY = previousKey;
    }
  });

  it("rejects a malformed Riot ID before contacting the live source", async () => {
    const response = await getLiveAnalysis(new Request("http://localhost/api/live/analysis?queue=solo&role=mid&riotId=Mira&server=TR1"));

    expect(response.status).toBe(400);
  });
});
