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
    expect(result.snapshot.versions.metrics).toBe("metrics-v2");
    expect(result.snapshot.matches[0]).toMatchObject({ matchId: "TR1_123", queue: "solo", result: "win", championId: "Ahri", timelineCompleteness: "complete" });
    expect(result.snapshot.matches[0].participant).toMatchObject({ role: "mid", roleState: "resolved", participantId: "1" });
    expect(result.snapshot.matches[0]).not.toHaveProperty("participants");
    expect(result.snapshot.matches[0].frames[0]).toMatchObject({ timestampSec: 600, participantId: "1", values: { cs: 55, laneCs: 55, jungleCs: 0, totalGold: 3_500, experience: 4_500, level: 6 } });
    expect(result.snapshot.matches[0].events).toEqual([
      expect.objectContaining({ type: "player-death", timestampSec: 599, participantId: "1", killerParticipantId: "2", killerChampionId: "LeeSin", victimChampionId: "Ahri", assistingChampionIds: ["LeeSin"], position: { x: 1300, y: 2400 } }),
    ]);
    expect(urls).toEqual([
      "https://europe.api.riotgames.com/riot/account/v1/accounts/by-riot-id/Mira/TR1",
      "https://tr1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/puuid-1",
      "https://tr1.api.riotgames.com/lol/league/v4/entries/by-puuid/puuid-1",
      "https://tr1.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/puuid-1/top?count=5",
      "https://tr1.api.riotgames.com/lol/challenges/v1/players/puuid-1/summary",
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
    expect(urls).toHaveLength(8);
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

  it("loads optional profile families and leaves omitted match numbers absent", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.endsWith("/lol/summoner/v4/summoners/by-puuid/puuid-1")) return response({ profileIconId: 42, summonerLevel: 88 });
      if (url.endsWith("/lol/league/v4/entries/by-puuid/puuid-1")) return response([{ queueType: "RANKED_SOLO_5x5", tier: "GOLD", rank: "II", leaguePoints: 25, wins: 30, losses: 28 }]);
      if (url.endsWith("/lol/champion-mastery/v4/champion-masteries/by-puuid/puuid-1/top?count=5")) return response([{ championId: 103, championLevel: 7, championPoints: 12345 }]);
      if (url.endsWith("/lol/challenges/v1/players/puuid-1/summary")) return response({ overallChallengesLevel: "SILVER", totalPoints: { current: 1200 } });
      if (url.endsWith("/lol/match/v5/matches/by-puuid/puuid-1/ids?start=0&count=100&queue=420")) return response(["TR1_123"]);
      if (url.endsWith("/lol/match/v5/matches/TR1_123")) return response({ info: {
        gameStartTimestamp: 1_700_000_000_000, gameDuration: 1800, queueId: 420, gameVersion: "16.1.1",
        participants: [{ puuid: "puuid-1", participantId: 1, teamId: 100, championName: "Ahri", teamPosition: "MIDDLE", win: true }],
      } });
      if (url.endsWith("/lol/match/v5/matches/TR1_123/timeline")) return response({ info: { frames: [] } });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.profile).toMatchObject({
      iconId: 42,
      level: 88,
      ranks: { state: "observed", data: [{ queueType: "RANKED_SOLO_5x5", tier: "GOLD", rank: "II", leaguePoints: 25, wins: 30, losses: 28 }] },
      masteries: { state: "observed", data: [{ championId: "103", level: 7, points: 12345 }] },
      challenges: { state: "observed", data: { level: "SILVER", points: 1200 } },
    });
    expect(result.snapshot.matches[0].participant.stats).not.toHaveProperty("kills");
    expect(result.snapshot.matches[0].participant.stats).not.toHaveProperty("csAtEnd");
  });

  it("keeps valid match discovery and marks an empty challenge summary unavailable", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1" });
      if (url.endsWith("/lol/summoner/v4/summoners/by-puuid/puuid-1")) return response({ puuid: "puuid-1" });
      if (url.endsWith("/lol/league/v4/entries/by-puuid/puuid-1")) return response({}, 404);
      if (url.endsWith("/lol/champion-mastery/v4/champion-masteries/by-puuid/puuid-1/top?count=5")) return response({}, 503);
      if (url.endsWith("/lol/challenges/v1/players/puuid-1/summary")) return response({});
      if (url.endsWith("/ids?start=0&count=100&queue=420")) return response([]);
      throw new Error(`Unexpected URL: ${url}`);
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.profile?.ranks.state).toBe("unavailable");
    expect(result.snapshot.profile?.masteries.state).toBe("unavailable");
    expect(result.snapshot.profile?.challenges.state).toBe("unavailable");
    expect(result.snapshot.matches).toEqual([]);
  });

  it.each([
    ["malformed", "not a URL"],
    ["non-HTTPS", "http://replay.riotgames.com/BAD_REPLAY.rofl"],
  ])("rejects %s replay URLs", async (caseName, replayUrl) => {
    process.env.RIOT_API_KEY = "test-key";
    const suffix = caseName.replace(/[^a-z]/gi, "").toLowerCase();
    const matchId = `INVALID_${suffix}`;
    const puuid = `puuid-${suffix}`;
    const gameName = `Mira${suffix}`;
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid, gameName, tagLine: "TR1" });
      if (url.endsWith(`/lol/summoner/v4/summoners/by-puuid/${puuid}`)) return response({ puuid });
      if (url.endsWith(`/lol/league/v4/entries/by-puuid/${puuid}`)) return response([]);
      if (url.endsWith(`/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}/top?count=5`)) return response([]);
      if (url.endsWith(`/lol/challenges/v1/players/${puuid}/summary`)) return response({});
      if (url.endsWith(`/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=100&queue=420`)) return response([]);
      if (url.endsWith(`/lol/match/v5/matches/by-puuid/${puuid}/replays`)) return response({ total: 1, matches: [{ matchId, url: replayUrl }] });
      if (url.endsWith(`/lol/match/v5/matches/${matchId}/timeline`)) return response({ info: { frames: [] } });
      if (url.endsWith(`/lol/match/v5/matches/${matchId}`)) return response({ info: {
        gameStartTimestamp: 1_700_000_000_000, gameDuration: 1800, queueId: 420, gameVersion: "16.1.1",
        participants: [{ puuid, participantId: 1, teamId: 100, championName: "Ahri", teamPosition: "MIDDLE", win: true }],
      } });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const result = await createRiotAdapter(fetcher).getMatchDetail(request({ gameName, tagLine: "TR1" }), matchId);

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.detail.replay).toMatchObject({ state: "unavailable" });
    expect(result.detail.replay).not.toHaveProperty("data");
  });

  it("normalizes selected match detail, supported events, team sides, and replay availability", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const urls: string[] = [];
    const eventTypes = [
      "CHAMPION_KILL", "CHAMPION_SPECIAL_KILL", "ELITE_MONSTER_KILL", "BUILDING_KILL", "TURRET_PLATE_DESTROYED",
      "DRAGON_SOUL_GIVEN", "ITEM_PURCHASED", "ITEM_SOLD", "ITEM_DESTROYED", "ITEM_UNDO", "WARD_PLACED", "WARD_KILL",
      "LEVEL_UP", "SKILL_LEVEL_UP", "GAME_END", "SAFE_UNKNOWN",
    ];
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.endsWith("/lol/summoner/v4/summoners/by-puuid/puuid-1")) return response({ profileIconId: 42, summonerLevel: 88 });
      if (url.endsWith("/lol/league/v4/entries/by-puuid/puuid-1")) return response([]);
      if (url.endsWith("/lol/champion-mastery/v4/champion-masteries/by-puuid/puuid-1/top?count=5")) return response([]);
      if (url.endsWith("/lol/challenges/v1/players/puuid-1/summary")) return response({ overallChallengesLevel: "SILVER", totalPoints: { current: 1200 } });
      if (url.endsWith("/lol/match/v5/matches/by-puuid/puuid-1/ids?start=0&count=100&queue=420")) return response(["TR1_123"]);
      if (url.endsWith("/lol/match/v5/matches/TR1_123")) return response({ info: {
        gameStartTimestamp: 1_700_000_000_000, gameDuration: 1800, queueId: 420, gameVersion: "16.1.1", mapId: 11,
        participants: Array.from({ length: 10 }, (_, i) => ({
          assists: i === 0 ? 4 : 2, deaths: i === 0 ? 2 : 3, kills: i === 0 ? 5 : 1,
          championId: i === 0 ? 103 : 22 + i, championName: i === 0 ? "Ahri" : `Champion${i}`,
          goldEarned: 10000, goldSpent: 9000, currentGold: 1000, champExperience: 15000, champLevel: 15,
          individualPosition: i === 0 ? "MIDDLE" : "BOTTOM", neutralMinionsKilled: 17, totalMinionsKilled: 120,
          participantId: i + 1, puuid: i === 0 ? "puuid-1" : `other-${i}`, riotIdGameName: `Player${i}`, riotIdTagline: "EUW",
          summoner1Id: 4, summoner2Id: 14, teamId: i < 5 ? 100 : 200, teamPosition: i === 0 ? "MIDDLE" : "BOTTOM",
          totalDamageDealtToChampions: 20000, visionScore: 25, wardsKilled: 3, wardsPlaced: 8, win: i < 5,
          item0: 1056, item1: 3020, item2: 0, item3: 0, item4: 0, item5: 0, item6: 3363,
          perks: { styles: [{ style: 8100, selections: [{ perk: 8112 }] }] },
        })),
        teams: [100, 200].map((teamId) => ({
          teamId, win: teamId === 100,
          bans: [{ championId: 1, pickTurn: 1 }],
          objectives: { baron: { kills: 1 }, champion: { kills: 20 }, dragon: { kills: 2 }, horde: { kills: 3 }, inhibitor: { kills: 1 }, riftHerald: { kills: 1 }, tower: { kills: 5 } },
        })),
      } });
      if (url.endsWith("/lol/match/v5/matches/TR1_123/timeline")) return response({ info: { frames: [
        { timestamp: 10000, participantFrames: { "1": { minionsKilled: 3, jungleMinionsKilled: 2, totalGold: 500, xp: 400, level: 2 } }, events: eventTypes.map((type, i) => ({
          type, timestamp: 10000 + i * 1000, killerId: 2, participantId: 1, victimId: 1, assistingParticipantIds: [3], teamId: type === "BUILDING_KILL" ? 200 : 100,
          buildingType: "TOWER_BUILDING", laneType: "MID_LANE", towerType: "OUTER_TURRET",
          monsterType: "DRAGON", monsterSubType: "FIRE_DRAGON", itemId: 1056, beforeId: 1056, afterId: 3020, level: 6,
          killType: "KILL_MULTI", multiKillLength: 2, skillSlot: 2, wardType: "YELLOW_TRINKET", dragonType: "FIRE", position: { x: 1000, y: 2000 },
        })) },
        { timestamp: 20000, participantFrames: { "1": { minionsKilled: 7, jungleMinionsKilled: 4, totalGold: 900, xp: 800, level: 3 } }, events: [] },
      ] } });
      if (url.endsWith("/lol/match/v5/matches/by-puuid/puuid-1/replays")) return response({ total: 1, matches: [{ matchId: "TR1_123", url: "https://replay.riotgames.com/TR1_123.rofl" }] });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const adapter = createRiotAdapter(fetcher);
    const result = await adapter.getMatchDetail(request(), "TR1_123");

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.detail.participants).toHaveLength(10);
    expect(result.detail.participants[0]).toMatchObject({
      stats: { laneCsAtEnd: 120, jungleCsAtEnd: 17, earnedGoldAtEnd: 10000, currentGold: 1000 },
      items: [1056, 3020, 3363], summonerSpells: [4, 14], primaryRune: { styleId: 8100, runeId: 8112 },
    });
    expect(result.detail.teams[0]).toMatchObject({ teamId: "100", win: true, bans: [{ championId: "1", pickTurn: 1 }], bansAvailability: "observed", objectives: { baron: { state: "observed", data: 1 }, champion: { state: "observed", data: 20 }, dragon: { state: "observed", data: 2 } } });
    expect(result.detail.timeline.frames[0].values).toMatchObject({ cs: 5, laneCs: 3, jungleCs: 2, totalGold: 500 });
    expect(result.detail.timeline.events.map((event) => event.sourceType ?? "")).toEqual(eventTypes);
    expect(result.detail.timeline.events[3]).toMatchObject({ actorTeamId: "100", targetTeamId: "200", context: { timestampSec: 10 } });
    expect(result.detail.timeline.events[1]).toMatchObject({ killType: "KILL_MULTI", multiKillLength: 2 });
    expect(result.detail.timeline.events[6]).toMatchObject({ itemId: 1056, context: { timestampSec: 10 } });
    expect(result.detail.timeline.events[6].participantId).toBe("1");
    expect(result.detail.timeline.events[14]).toMatchObject({ level: 6, context: { timestampSec: 20 } });
    expect(result.detail.replay).toMatchObject({ state: "observed", data: { url: "https://replay.riotgames.com/TR1_123.rofl" } });
    expect(urls).toContain("https://europe.api.riotgames.com/lol/match/v5/matches/by-puuid/puuid-1/replays");
    expect(result.detail.timeline.events.at(-1)).toMatchObject({ type: "other", supported: true, title: "SAFE_UNKNOWN" });
    const repeated = await adapter.getMatchDetail(request(), "TR1_123");
    expect(repeated.status).toBe("ok");
    expect(urls.filter((url) => url.endsWith("/replays"))).toHaveLength(1);
  });

  it("does not serialize rich selected-match detail into the overview", async () => {
    process.env.RIOT_API_KEY = "test-key";
    const fetcher: typeof fetch = async (input) => {
      const url = String(input);
      if (url.includes("/riot/account/v1/accounts/by-riot-id/")) return response({ puuid: "puuid-1", gameName: "Mira", tagLine: "TR1" });
      if (url.endsWith("/lol/summoner/v4/summoners/by-puuid/puuid-1")) return response({ profileIconId: 42, summonerLevel: 88 });
      if (url.endsWith("/lol/league/v4/entries/by-puuid/puuid-1")) return response([]);
      if (url.endsWith("/lol/champion-mastery/v4/champion-masteries/by-puuid/puuid-1/top?count=5")) return response([]);
      if (url.endsWith("/lol/challenges/v1/players/puuid-1/summary")) return response({ overallChallengesLevel: "SILVER", totalPoints: { current: 1200 } });
      if (url.endsWith("/ids?start=0&count=100&queue=420")) return response(["TR1_123"]);
      if (url.endsWith("/matches/TR1_123")) return response({ info: { gameStartTimestamp: 1_700_000_000_000, gameDuration: 1800, queueId: 420, participants: [{ puuid: "puuid-1", participantId: 1, teamId: 100, championName: "Ahri", teamPosition: "MIDDLE", win: true }] } });
      if (url.endsWith("/matches/TR1_123/timeline")) return response({ info: { frames: [] } });
      throw new Error(`Unexpected URL: ${url}`);
    };

    const result = await createRiotAdapter(fetcher).getSnapshot(request());

    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.snapshot.matches[0]).not.toHaveProperty("participants");
    expect(result.snapshot.matches[0].events).toEqual([]);
  });
});
