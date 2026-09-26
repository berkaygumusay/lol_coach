import { afterEach, describe, expect, it } from "vitest";
import { createRiotAdapter } from "@/src/server/adapters/riot";
import type { AnalysisRequest } from "@/src/server/adapters/source";

const originalKey = process.env.RIOT_API_KEY;

afterEach(() => {
  if (originalKey === undefined) delete process.env.RIOT_API_KEY;
  else process.env.RIOT_API_KEY = originalKey;
});

function response(body: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
}

function request(overrides: Partial<AnalysisRequest> = {}): AnalysisRequest {
  return {
    playerId: "unresolved",
    routingContext: "europe",
    queue: "solo" as const,
    role: "mid" as const,
    gameName: "Mira",
    tagLine: "TR1",
    server: "TR1",
    ...overrides,
  };
}

describe("Riot source adapter", () => {
  it("resolves a Riot ID and normalizes match and timeline data", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const urls: string[] = [];
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.includes("/lol/summoner/v4/summoners/by-puuid/")) return response({ puuid: "puuid-1", id: "summoner-1", summonerLevel: 100 });
      if (url.includes("/lol/match/v5/matches/by-puuid/") && url.endsWith("/ids?start=0&count=100&queue=420")) return response(["TR1_123"]);
      if (url.endsWith("/lol/match/v5/matches/TR1_123")) return response({
        metadata: { dataVersion: "2", matchId: "TR1_123", participants: ["puuid-1"] },
        info: {
          gameCreation: 1_700_000_000_000,
          gameDuration: 1_800,
          gameEndTimestamp: 1_700_001_800_000,
          gameStartTimestamp: 1_700_000_000_000,
          gameVersion: "15.1.1",
          participants: [{
            assists: 4,
            deaths: 2,
            kills: 5,
            championId: 103,
            championName: "Ahri",
            goldEarned: 10_000,
            champExperience: 15_000,
            champLevel: 15,
            individualPosition: "MIDDLE",
            jungleMinionsKilled: 0,
            minionsKilled: 180,
            participantId: 1,
            puuid: "puuid-1",
            riotIdGameName: "Mira",
            riotIdTagline: "TR1",
            teamId: 100,
            teamPosition: "MIDDLE",
            totalDamageDealtToChampions: 20_000,
            visionScore: 25,
            wardsKilled: 3,
            wardsPlaced: 8,
            win: true,
          }, {
            championName: "LeeSin",
            participantId: 2,
            puuid: "puuid-2",
            riotIdGameName: "JungleDiff",
            riotIdTagline: "EUW",
            teamId: 200,
          }],
          queueId: 420,
        },
      });
      if (url.endsWith("/lol/match/v5/matches/TR1_123/timeline")) return response({
        metadata: { dataVersion: "2", matchId: "TR1_123", participants: ["puuid-1"] },
        info: {
          frames: [
            {
              timestamp: 600_000,
              participantFrames: { "1": { participantId: 1, minionsKilled: 55, jungleMinionsKilled: 0, totalGold: 3_500, xp: 4_500, level: 6 } },
              events: [
                { type: "CHAMPION_KILL", timestamp: 599_000, killerId: 2, victimId: 1, assistingParticipantIds: [2], position: { x: 1300, y: 2400 } },
                { type: "ELITE_MONSTER_KILL", timestamp: 780_000, monsterType: "DRAGON", teamId: 100, killerId: 2, position: { x: 1000, y: 2000 } },
                { type: "BUILDING_KILL", timestamp: 900_000, buildingType: "TOWER_BUILDING", laneType: "MID_LANE", towerType: "OUTER_TURRET", teamId: 200, killerId: 2, position: { x: 5000, y: 5000 } },
              ],
            },
          ],
        },
      });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.player).toMatchObject({ playerId: "puuid-1", gameName: "Mira", tagLine: "TR1", server: "TR1", routingContext: "europe" });
    expect(result.snapshot.matches[0]).toMatchObject({ matchId: "TR1_123", queue: "solo", result: "win", championId: "Ahri", timelineCompleteness: "complete" });
    expect(result.snapshot.matches[0].participant).toMatchObject({ role: "mid", roleState: "resolved", participantId: "1" });
    expect(result.snapshot.matches[0]).toMatchObject({
      participants: [
        expect.objectContaining({ participantId: "1", teamId: "100", championId: "Ahri", gameName: "Mira", tagLine: "TR1" }),
        expect.objectContaining({ participantId: "2", teamId: "200", championId: "LeeSin", gameName: "JungleDiff", tagLine: "EUW" }),
      ],
    });
    expect(result.snapshot.matches[0].frames[0]).toMatchObject({ timestampSec: 600, participantId: "1", values: { cs: 55, earnedGold: 3_500, experience: 4_500, level: 6 } });
    expect(result.snapshot.matches[0].events).toEqual([
      expect.objectContaining({ type: "player-death", timestampSec: 599, participantId: "1", killerParticipantId: "2", killerChampionId: "LeeSin", victimChampionId: "Ahri", assistingChampionIds: ["LeeSin"], position: { x: 1300, y: 2400 } }),
      expect.objectContaining({ type: "major-objective", timestampSec: 780, objectiveType: "dragon", teamId: "100", killerParticipantId: "2", killerChampionId: "LeeSin", position: { x: 1000, y: 2000 } }),
      expect.objectContaining({ type: "major-objective", timestampSec: 900, objectiveType: "tower_building", teamId: "200", killerParticipantId: "2", killerChampionId: "LeeSin", laneType: "mid_lane", towerType: "outer_turret", position: { x: 5000, y: 5000 } }),
    ]);
    expect(urls).toEqual([
      "https://europe.api.riotgames.com/riot/account/v1/accounts/by-riot-id/Mira/TR1",
      "https://tr1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/puuid-1",
      "https://europe.api.riotgames.com/lol/match/v5/matches/by-puuid/puuid-1/ids?start=0&count=100&queue=420",
      "https://europe.api.riotgames.com/lol/match/v5/matches/TR1_123",
      "https://europe.api.riotgames.com/lol/match/v5/matches/TR1_123/timeline",
    ]);
  });

  it("shares an in-flight snapshot request for the same live scope", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const urls: string[] = [];
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.includes("/lol/summoner/v4/summoners/by-puuid/")) return response({ puuid: "puuid-1" });
      if (url.endsWith("/lol/match/v5/matches/by-puuid/puuid-1/ids?start=0&count=100&queue=420")) return response(["TR1_123"]);
      if (url.endsWith("/lol/match/v5/matches/TR1_123")) return response({ info: {
        gameCreation: 1_700_000_000_000,
        gameDuration: 1_800,
        gameEndTimestamp: 1_700_001_800_000,
        gameStartTimestamp: 1_700_000_000_000,
        gameVersion: "15.1.1",
        participants: [{ championName: "Ahri", participantId: 1, puuid: "puuid-1", teamId: 100, teamPosition: "MIDDLE", win: true }],
        queueId: 420,
      } });
      if (url.endsWith("/lol/match/v5/matches/TR1_123/timeline")) return response({ info: { frames: [] } });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const adapter = createRiotAdapter(fetcher);
    const [first, second] = await Promise.all([adapter.getSnapshot(request()), adapter.getSnapshot(request())]);

    expect(first.status).toBe("ok");
    expect(second.status).toBe("ok");
    expect(urls).toHaveLength(5);
  });

  it("inspects beyond the first 20 source matches to fill the selected role window", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const sourceIds = [...Array.from({ length: 20 }, (_, index) => `TOP_${index + 1}`), "MID_21"];
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.includes("/lol/summoner/v4/summoners/by-puuid/")) return response({ puuid: "puuid-1" });
      if (url.endsWith("/ids?start=0&count=100&queue=420")) return response(sourceIds);
      const matchId = sourceIds.find((id) => url.endsWith(`/matches/${id}`) || url.endsWith(`/matches/${id}/timeline`));
      if (!matchId) throw new Error(`Unexpected URL: ${url}`);
      const role = matchId === "MID_21" ? "MIDDLE" : "TOP";
      if (url.endsWith("/timeline")) return response({ info: { frames: [] } });
      return response({ info: {
        gameCreation: 1_700_000_000_000,
        gameDuration: 1_800,
        gameEndTimestamp: 1_700_001_800_000,
        gameStartTimestamp: 1_700_000_000_000,
        gameVersion: "15.1.1",
        participants: [{ championName: "Ahri", participantId: 1, puuid: "puuid-1", teamId: 100, teamPosition: role, win: true }],
        queueId: 420,
      } });
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.matches.filter((match) => match.participant.role === "mid")).toHaveLength(1);
  });

  it("filters source matches by champion before loading their timelines", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const sourceIds = ["AHRI_1", "TALON_2"];
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.includes("/lol/summoner/v4/summoners/by-puuid/")) return response({ puuid: "puuid-1" });
      if (url.endsWith("/ids?start=0&count=100&queue=420")) return response(sourceIds);
      const matchId = sourceIds.find((id) => url.endsWith(`/matches/${id}`) || url.endsWith(`/matches/${id}/timeline`));
      if (!matchId) throw new Error(`Unexpected URL: ${url}`);
      if (url.endsWith("/timeline")) return response({ info: { frames: [] } });
      return response({ info: {
        gameCreation: 1_700_000_000_000,
        gameDuration: 1_800,
        gameEndTimestamp: 1_700_001_800_000,
        gameStartTimestamp: 1_700_000_000_000,
        gameVersion: "15.1.1",
        participants: [{ championName: matchId.startsWith("TALON") ? "Talon" : "Ahri", participantId: 1, puuid: "puuid-1", teamId: 100, teamPosition: "MIDDLE", win: true }],
        queueId: 420,
      } });
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request({ championId: "Talon" }));

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.matches.map((match) => match.championId)).toEqual(["Talon"]);
    expect(result.snapshot.scope.championId).toBe("Talon");
  });

  it("returns a truthful unavailable result when Riot rate limits the request", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const fetcher: typeof fetch = async () => response({}, 429, { "retry-after": "9" });

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("unavailable");
    if (result.status === "ok") return;
    expect(result.reason).toContain("9");
  });
});
