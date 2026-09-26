import type { AnalysisSnapshot, AvailableData, ChampionMastery, MatchDetail, MatchDetailResult, MatchRecord, ParticipantRecord, PlayerProfile, Provenance, Queue, RankEntry, Role, TeamRecord, TimelineEvent, TimelineFrame, TimelineValues } from "@/src/domain/types";
import type { AnalysisRequest, SourceAdapter, SourceResult } from "@/src/server/adapters/source";
import { METRIC_VERSION } from "@/src/domain/metrics";

type JsonRecord = Record<string, unknown>;
type Fetcher = typeof fetch;
type Route = { platform: string; regional: string };
type HttpResult<T> = { ok: true; data: T } | { ok: false; status: "unavailable" | "error"; reason: string };

const SERVER_ROUTES: Record<string, Route> = {
  BR1: { platform: "br1", regional: "americas" },
  EUN1: { platform: "eun1", regional: "europe" },
  EUW1: { platform: "euw1", regional: "europe" },
  JP1: { platform: "jp1", regional: "asia" },
  KR: { platform: "kr", regional: "asia" },
  LA1: { platform: "la1", regional: "americas" },
  LA2: { platform: "la2", regional: "americas" },
  NA1: { platform: "na1", regional: "americas" },
  OC1: { platform: "oc1", regional: "americas" },
  PH2: { platform: "ph2", regional: "sea" },
  RU: { platform: "ru", regional: "europe" },
  SG2: { platform: "sg2", regional: "sea" },
  TH2: { platform: "th2", regional: "sea" },
  TR1: { platform: "tr1", regional: "europe" },
  TW2: { platform: "tw2", regional: "sea" },
  VN2: { platform: "vn2", regional: "sea" },
};

const QUEUE_IDS: Record<Queue, number> = { solo: 420, flex: 440 };
const LIVE_CONFIGURATION = "riot-match-v5-v1";
const CACHE_TTL_MS = 60_000;
const MATCH_ID_FETCH_COUNT = 100;
const SCOPED_HISTORY_TARGET = 20;

function record(value: unknown): JsonRecord | undefined {
  return value !== null && typeof value === "object" ? value as JsonRecord : undefined;
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function numberValue(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function booleanValue(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

function arrayValue(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function routeForServer(server: string | undefined): Route | undefined {
  return server ? SERVER_ROUTES[server.trim().toUpperCase()] : undefined;
}

export function parseRiotId(value: string): { gameName: string; tagLine: string } | undefined {
  const separator = value.lastIndexOf("#");
  if (separator <= 0 || separator === value.length - 1) return undefined;
  const gameName = value.slice(0, separator).trim();
  const tagLine = value.slice(separator + 1).trim();
  return gameName && tagLine ? { gameName, tagLine } : undefined;
}

function provenance(snapshotId = "live-unavailable"): Provenance {
  return { mode: "live", source: "riot-api", snapshotId, configurationVersion: LIVE_CONFIGURATION };
}

function sourceFailure(status: "unavailable" | "error", reason: string, snapshotId?: string): SourceResult {
  return { status, reason, provenance: provenance(snapshotId) };
}

async function getJson<T>(fetcher: Fetcher, url: string, apiKey: string, cooldowns: Map<string, number>): Promise<HttpResult<T>> {
  const host = new URL(url).host;
  const cooldownUntil = cooldowns.get(host) ?? 0;
  if (cooldownUntil > Date.now()) return { ok: false, status: "unavailable", reason: "Riot API hız sınırı nedeniyle kısa süreli bekleme uygulanıyor." };
  let response: Response;
  try {
    response = await fetcher(url, { headers: { accept: "application/json", "X-Riot-Token": apiKey } });
  } catch {
    return { ok: false, status: "error", reason: "Riot API'ye ulaşılamadı." };
  }

  if (response.ok) {
    try {
      return { ok: true, data: await response.json() as T };
    } catch {
      return { ok: false, status: "error", reason: "Riot API yanıtı okunamadı." };
    }
  }

  if (response.status === 401 || response.status === 403) return { ok: false, status: "unavailable", reason: "Riot API anahtarı reddedildi veya geçersiz." };
  if (response.status === 404) return { ok: false, status: "unavailable", reason: "Riot kaydı bulunamadı." };
  if (response.status === 429) {
    const retryAfter = response.headers.get("retry-after");
    const retryAfterSec = Number(retryAfter);
    cooldowns.set(host, Date.now() + (Number.isFinite(retryAfterSec) && retryAfterSec > 0 ? retryAfterSec : 1) * 1000);
    return { ok: false, status: "unavailable", reason: retryAfter ? `Riot API hız sınırına ulaşıldı. ${retryAfter} saniye sonra tekrar deneyin.` : "Riot API hız sınırına ulaşıldı." };
  }
  if (response.status >= 500) return { ok: false, status: "error", reason: "Riot API şu anda kullanılamıyor." };
  return { ok: false, status: "unavailable", reason: `Riot API isteği başarısız oldu (${response.status}).` };
}

function roleFromParticipant(participant: JsonRecord): { role: Role | null; roleState: ParticipantRecord["roleState"] } {
  const raw = stringValue(participant.teamPosition) ?? stringValue(participant.individualPosition) ?? stringValue(participant.lane);
  if (!raw) return { role: null, roleState: "missing" };
  const normalized = raw.toUpperCase();
  const role: Role | undefined = normalized === "TOP"
    ? "top"
    : normalized === "JUNGLE"
      ? "jungle"
      : normalized === "MIDDLE" || normalized === "MID"
        ? "mid"
        : normalized === "BOTTOM" || normalized === "BOT" || normalized === "ADC"
          ? "bot"
          : normalized === "UTILITY" || normalized === "SUPPORT"
            ? "support"
            : undefined;
  return role ? { role, roleState: "resolved" } : { role: null, roleState: "ambiguous" };
}

function teamChampionKills(info: JsonRecord, teamId: string): number | undefined {
  const team = arrayValue(info.teams).map(record).find((item) => item && String(item.teamId) === teamId);
  const objectives = record(team?.objectives);
  return numberValue(record(objectives?.champion)?.kills);
}

function teamDamage(info: JsonRecord, teamId: string): number | undefined {
  const teamParticipants = arrayValue(info.participants)
    .map(record)
    .filter((item): item is JsonRecord => Boolean(item && String(item.teamId) === teamId));
  const damages = teamParticipants.map((item) => numberValue(item.totalDamageDealtToChampions));
  return damages.length > 0 && damages.every((value): value is number => value !== undefined)
    ? damages.reduce((sum, value) => sum + value, 0)
    : undefined;
}

function participantStats(info: JsonRecord, participant: JsonRecord, teamId: string) {
  const laneCsAtEnd = numberValue(participant.totalMinionsKilled);
  const jungleCsAtEnd = numberValue(participant.neutralMinionsKilled);
  const stats: ParticipantRecord["stats"] = {
    kills: numberValue(participant.kills),
    deaths: numberValue(participant.deaths),
    assists: numberValue(participant.assists),
    teamKills: teamChampionKills(info, teamId),
    damageToChampions: numberValue(participant.totalDamageDealtToChampions),
    teamDamageToChampions: teamDamage(info, teamId),
    visionScore: numberValue(participant.visionScore),
    wardsPlaced: numberValue(participant.wardsPlaced),
    wardsCleared: numberValue(participant.wardsKilled),
    laneCsAtEnd,
    jungleCsAtEnd,
    csAtEnd: laneCsAtEnd !== undefined && jungleCsAtEnd !== undefined ? laneCsAtEnd + jungleCsAtEnd : undefined,
    earnedGoldAtEnd: numberValue(participant.goldEarned),
    currentGold: numberValue(participant.currentGold),
    experienceAtEnd: numberValue(participant.champExperience),
    levelAtEnd: numberValue(participant.champLevel),
  };
  return Object.fromEntries(Object.entries(stats).filter(([, value]) => value !== undefined)) as ParticipantRecord["stats"];
}

function normalizedParticipant(info: JsonRecord, participant: JsonRecord): ParticipantRecord | undefined {
  const participantId = String(participant.participantId ?? "");
  const teamId = String(participant.teamId ?? "");
  const championId = stringValue(participant.championName) ?? String(participant.championId ?? "");
  if (!participantId || !teamId || !championId) return undefined;
  const role = roleFromParticipant(participant);
  const itemValues = [0, 1, 2, 3, 4, 5, 6].map((slot) => numberValue(participant[`item${slot}`]));
  const items = itemValues.filter((item): item is number => item !== undefined && item > 0);
  const spell1 = numberValue(participant.summoner1Id);
  const spell2 = numberValue(participant.summoner2Id);
  const perks = record(participant.perks);
  const styles = arrayValue(perks?.styles).map(record).filter((item): item is JsonRecord => Boolean(item));
  const primaryStyle = styles[0];
  const selections = arrayValue(primaryStyle?.selections).map(record).filter((item): item is JsonRecord => Boolean(item));
  const styleId = numberValue(primaryStyle?.style);
  const runeId = numberValue(selections[0]?.perk);
  return {
    participantId,
    teamId,
    role: role.role,
    roleState: role.roleState,
    championId,
    gameName: stringValue(participant.riotIdGameName) ?? stringValue(participant.summonerName),
    tagLine: stringValue(participant.riotIdTagline),
    stats: participantStats(info, participant, teamId),
    ...(items.length ? { items } : {}),
    ...(spell1 !== undefined && spell2 !== undefined ? { summonerSpells: [spell1, spell2] } : {}),
    ...(styleId !== undefined && runeId !== undefined ? { primaryRune: { styleId, runeId } } : {}),
  };
}

function timelineFrames(rawFrame: JsonRecord, version: string): TimelineFrame[] {
  const timestampMs = numberValue(rawFrame.timestamp);
  const participantFrames = record(rawFrame.participantFrames);
  if (timestampMs === undefined || !participantFrames) return [];
  return Object.entries(participantFrames).flatMap(([participantId, value]) => {
    const rawParticipant = record(value);
    if (!rawParticipant) return [];
    const laneCs = numberValue(rawParticipant.minionsKilled);
    const jungleCs = numberValue(rawParticipant.jungleMinionsKilled);
    const values: TimelineValues = {
      cs: laneCs !== undefined && jungleCs !== undefined ? laneCs + jungleCs : undefined,
      laneCs,
      jungleCs,
      totalGold: numberValue(rawParticipant.totalGold),
      experience: numberValue(rawParticipant.xp),
      level: numberValue(rawParticipant.level),
    };
    return [{ timestampSec: timestampMs / 1000, participantId, values, complete: true, eventCoverage: "complete", version }];
  });
}

function timelineEvents(matchId: string, rawFrames: JsonRecord[], participantId: string, participants: JsonRecord[], frames: TimelineFrame[]): TimelineEvent[] {
  const participantForId = (id: string | undefined) => participants.find((item) => String(item.participantId ?? "") === id);
  const championIdFor = (item: JsonRecord | undefined) => {
    const championId = item && (stringValue(item.championName) ?? String(item.championId ?? ""));
    return championId || undefined;
  };
  const participantIdFor = (value: unknown) => {
    const id = numberValue(value);
    return id !== undefined && id > 0 ? String(id) : undefined;
  };
  const positionFor = (value: unknown) => {
    const position = record(value);
    const x = numberValue(position?.x);
    const y = numberValue(position?.y);
    return x !== undefined && y !== undefined ? { x, y } : undefined;
  };
  const championIdsFor = (value: unknown) => arrayValue(value)
    .map(participantIdFor)
    .map(participantForId)
    .map(championIdFor)
    .filter((championId): championId is string => Boolean(championId));
  const knownTypes = new Set(["CHAMPION_KILL", "CHAMPION_SPECIAL_KILL", "ELITE_MONSTER_KILL", "BUILDING_KILL", "TURRET_PLATE_DESTROYED", "DRAGON_SOUL_GIVEN", "ITEM_PURCHASED", "ITEM_SOLD", "ITEM_DESTROYED", "ITEM_UNDO", "WARD_PLACED", "WARD_KILL", "LEVEL_UP", "SKILL_LEVEL_UP", "GAME_END"]);
  return rawFrames.flatMap((frame, frameIndex) => arrayValue(frame.events).map(record).flatMap((event, eventIndex): TimelineEvent[] => {
    if (!event) return [];
    const timestampMs = numberValue(event.timestamp);
    if (timestampMs === undefined) return [];
    const type = stringValue(event.type);
    if (!type || !/^[A-Z0-9_]{1,64}$/.test(type)) return [];
    const sourceOrder = frameIndex * 1000 + eventIndex;
    const eventId = `${matchId}:${timestampMs}:${sourceOrder}`;
    const killerParticipantId = participantIdFor(event.killerId);
    const actor = participantForId(killerParticipantId);
    const actorTeamId = actor && actor.teamId !== undefined ? String(actor.teamId) : undefined;
    const sourceTeamId = event.teamId === undefined ? undefined : String(event.teamId);
    const building = type === "BUILDING_KILL" || type === "TURRET_PLATE_DESTROYED";
    const objective = ["ELITE_MONSTER_KILL", "BUILDING_KILL", "TURRET_PLATE_DESTROYED", "DRAGON_SOUL_GIVEN"].includes(type);
    // ponytail: scan the match timeline per event; index frames if this measured source-sized work becomes costly.
    const contextFrame = [...frames].filter((candidate) => candidate.timestampSec <= timestampMs / 1000).sort((a, b) => b.timestampSec - a.timestampSec)[0];
    const context = contextFrame ? {
      timestampSec: contextFrame.timestampSec,
      participants: frames.filter((candidate) => candidate.timestampSec === contextFrame.timestampSec).map((candidate) => ({ participantId: candidate.participantId, values: candidate.values })),
    } : undefined;
    const victimId = participantIdFor(event.victimId);
    const victim = participantForId(victimId);
    const value: TimelineEvent = {
      eventId,
      timestampSec: timestampMs / 1000,
      type: type === "CHAMPION_KILL" && victimId === participantId
        ? "player-death"
        : objective ? "major-objective" : "other",
      ...(type === "CHAMPION_KILL" && victimId ? { participantId: victimId, victimChampionId: championIdFor(victim) } : {}),
      ...(type !== "CHAMPION_KILL" && participantIdFor(event.participantId) ? { participantId: participantIdFor(event.participantId) } : {}),
      ...(type !== "CHAMPION_KILL" && victimId ? { victimChampionId: championIdFor(victim) } : {}),
      ...(killerParticipantId ? { killerParticipantId, actorParticipantId: killerParticipantId } : {}),
      ...(actorTeamId ? { actorTeamId, teamId: actorTeamId } : objective && !building && sourceTeamId ? { actorTeamId: sourceTeamId, teamId: sourceTeamId } : {}),
      ...(building && sourceTeamId ? { targetTeamId: sourceTeamId } : {}),
      killerChampionId: championIdFor(actor),
      sourceType: type,
      title: knownTypes.has(type) ? type.replaceAll("_", " ").toLowerCase() : type,
      ...(objective ? { objectiveType: (stringValue(event.monsterSubType) ?? stringValue(event.monsterType) ?? stringValue(event.buildingType) ?? type).toLowerCase() } : {}),
      ...(stringValue(event.laneType) ? { laneType: stringValue(event.laneType)?.toLowerCase() } : {}),
      ...(stringValue(event.towerType) ? { towerType: stringValue(event.towerType)?.toLowerCase() } : {}),
      ...(numberValue(event.itemId) !== undefined ? { itemId: numberValue(event.itemId) } : {}),
      ...(numberValue(event.beforeId) !== undefined ? { itemBefore: numberValue(event.beforeId) } : {}),
      ...(numberValue(event.afterId) !== undefined ? { itemAfter: numberValue(event.afterId) } : {}),
      ...(stringValue(event.wardType) ? { wardType: stringValue(event.wardType) } : {}),
      ...(stringValue(event.dragonType) ? { dragonSoulType: stringValue(event.dragonType) } : {}),
      ...(numberValue(event.skillSlot) !== undefined ? { skillSlot: numberValue(event.skillSlot) } : {}),
      ...(numberValue(event.level) !== undefined ? { level: numberValue(event.level) } : {}),
      ...(stringValue(event.killType) ? { killType: stringValue(event.killType) } : {}),
      ...(numberValue(event.multiKillLength) !== undefined ? { multiKillLength: numberValue(event.multiKillLength) } : {}),
      assistingChampionIds: championIdsFor(event.assistingParticipantIds),
      position: positionFor(event.position),
      ...(context ? { context } : {}),
      sourceOrder,
      supported: knownTypes.has(type) || Boolean(event.participantId !== undefined || event.killerId !== undefined || event.position || event.itemId !== undefined || event.teamId !== undefined),
    };
    return [value];
  }));
}

function normalizeMatch(matchId: string, rawMatch: JsonRecord, rawTimeline: JsonRecord | undefined, puuid: string, requestedQueue: Queue, provenanceValue: Provenance): { match?: MatchRecord; reason?: string } {
  const info = record(record(rawMatch)?.info);
  if (!info) return { reason: `${matchId}:match-info-missing` };
  const queueId = numberValue(info.queueId);
  const queue = queueId === 420 ? "solo" : queueId === 440 ? "flex" : undefined;
  if (queue !== requestedQueue) return { reason: `${matchId}:queue-not-requested` };
  const participants = arrayValue(info.participants).map(record).filter((item): item is JsonRecord => Boolean(item));
  const participant = participants.find((item) => item.puuid === puuid);
  const participantId = participant ? String(participant.participantId ?? "") : "";
  const gameStartMs = numberValue(info.gameStartTimestamp) ?? numberValue(info.gameCreation);
  const durationSec = numberValue(info.gameDuration);
  const gameEndMs = numberValue(info.gameEndTimestamp) ?? (gameStartMs !== undefined && durationSec !== undefined ? gameStartMs + durationSec * 1000 : undefined);
  const championId = participant && (stringValue(participant.championName) ?? String(participant.championId ?? ""));
  const win = booleanValue(participant?.win);
  if (!participant || !participantId || gameStartMs === undefined || gameEndMs === undefined || !championId || win === undefined) return { reason: `${matchId}:required-fields-missing` };

  const normalizedParticipants = participants.map((item) => normalizedParticipant(info, item)).filter((item): item is ParticipantRecord => Boolean(item));
  const normalizedParticipantRecord = normalizedParticipants.find((item) => item.participantId === participantId);
  if (!normalizedParticipantRecord) return { reason: `${matchId}:participants-missing` };
  const version = stringValue(info.gameVersion) ?? "riot-unknown-version";
  const timelineInfo = record(rawTimeline?.info);
  const rawFrames = arrayValue(timelineInfo?.frames).map(record).filter((item): item is JsonRecord => Boolean(item));
  const frames = rawFrames.flatMap((frame) => timelineFrames(frame, version));
  const timelineComplete = Boolean(rawTimeline && Array.isArray(timelineInfo?.frames));
  return {
    match: {
      matchId,
      gameStartMs,
      gameEndMs,
      queue,
      version,
      status: "completed",
      result: win ? "win" : "loss",
      championId,
      participant: normalizedParticipantRecord,
      participants: normalizedParticipants,
      frames,
      events: timelineEvents(matchId, rawFrames, participantId, participants, frames),
      timelineCompleteness: timelineComplete ? "complete" : "partial",
      source: provenanceValue,
      mapId: numberValue(info.mapId),
    },
  };
}

function compactMatch(match: MatchRecord): MatchRecord {
  const { participants: _participants, ...compact } = match;
  return {
    ...compact,
    frames: match.frames.filter((frame) => frame.participantId === match.participant.participantId),
    events: match.events.filter((event) => event.type === "player-death"),
  };
}

function teamDetails(info: JsonRecord): TeamRecord[] {
  return arrayValue(info.teams).map(record).filter((team): team is JsonRecord => Boolean(team)).flatMap((team) => {
    const teamId = team.teamId === undefined ? undefined : String(team.teamId);
    if (!teamId) return [];
    const rawObjectives = record(team.objectives) ?? {};
    const objectives: TeamRecord["objectives"] = {};
    for (const key of ["baron", "champion", "dragon", "horde", "inhibitor", "riftHerald", "tower"] as const) {
      const count = numberValue(record(rawObjectives[key])?.kills);
      objectives[key] = count === undefined ? unavailable("Objective count was omitted by Riot.") : { state: "observed", data: count };
    }
    const bans = arrayValue(team.bans).map(record).filter((ban): ban is JsonRecord => Boolean(ban)).flatMap((ban) => {
      const championId = ban.championId === undefined ? undefined : String(ban.championId);
      return championId ? [{ championId, pickTurn: numberValue(ban.pickTurn) }] : [];
    });
    return [{ teamId, win: booleanValue(team.win), bans, bansAvailability: Array.isArray(team.bans) ? "observed" : "unavailable", objectives }];
  });
}

function unavailable<T>(reason: string): AvailableData<T> {
  return { state: "unavailable", reason };
}

function profileData(
  summoner: JsonRecord,
  ranks: HttpResult<unknown>,
  masteries: HttpResult<unknown>,
  challenges: HttpResult<unknown>,
): PlayerProfile {
  const rankData: RankEntry[] | undefined = ranks.ok && Array.isArray(ranks.data) ? ranks.data.flatMap((value) => {
    const entry = record(value);
    const queueType = stringValue(entry?.queueType);
    const tier = stringValue(entry?.tier);
    const rank = stringValue(entry?.rank);
    const leaguePoints = numberValue(entry?.leaguePoints);
    const wins = numberValue(entry?.wins);
    const losses = numberValue(entry?.losses);
    return queueType && tier && rank && leaguePoints !== undefined && wins !== undefined && losses !== undefined
      ? [{ queueType, tier, rank, leaguePoints, wins, losses }]
      : [];
  }) : undefined;
  const masteryData: ChampionMastery[] | undefined = masteries.ok && Array.isArray(masteries.data) ? masteries.data.flatMap((value) => {
    const item = record(value);
    const championId = item?.championId === undefined ? undefined : String(item.championId);
    const level = numberValue(item?.championLevel);
    const points = numberValue(item?.championPoints);
    return championId && level !== undefined && points !== undefined ? [{ championId, level, points }] : [];
  }) : undefined;
  const challenge = challenges.ok ? record(challenges.data) : undefined;
  const pointData = record(challenge?.totalPoints);
  const challengeSummary = challenge ? {
    ...(stringValue(challenge.overallChallengesLevel) ? { level: stringValue(challenge.overallChallengesLevel) } : {}),
    ...(numberValue(pointData?.current) !== undefined ? { points: numberValue(pointData?.current) } : {}),
  } : undefined;
  const challengeData = challengeSummary && Object.keys(challengeSummary).length > 0 ? challengeSummary : undefined;
  return {
    iconId: numberValue(summoner.profileIconId),
    level: numberValue(summoner.summonerLevel),
    ranks: rankData ? { state: "observed", data: rankData } : unavailable(ranks.ok ? "Riot rank response was malformed." : ranks.reason),
    masteries: masteryData ? { state: "observed", data: masteryData } : unavailable(masteries.ok ? "Riot mastery response was malformed." : masteries.reason),
    challenges: challengeData ? { state: "observed", data: challengeData } : unavailable(challenges.ok ? "Riot challenge response was malformed." : challenges.reason),
  };
}

function replayAvailability(raw: unknown, matchId: string): MatchDetail["replay"] {
  const data = record(raw);
  const entries = arrayValue(data?.matches ?? data?.replays).map(record).filter((item): item is JsonRecord => Boolean(item));
  const entry = entries.find((item) => item.matchId === matchId && stringValue(item.url))
    ?? (entries.length === 1 && entries[0].matchId === undefined && stringValue(entries[0].url) ? entries[0] : undefined);
  const url = stringValue(entry?.url);
  if (!url) return unavailable("Riot did not return a replay for this match.");
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.pathname.toLowerCase().endsWith(".rofl")
      ? { state: "observed", data: { url: parsed.toString() } }
      : unavailable("Riot replay URL was not a secure .rofl link.");
  } catch {
    return unavailable("Riot replay URL was invalid.");
  }
}

async function getMatchRecord(fetcher: Fetcher, apiKey: string, regional: string, matchId: string, puuid: string, queue: Queue, role: Role, championId: string | undefined, provenanceValue: Provenance, cooldowns: Map<string, number>): Promise<{ match?: MatchRecord; reason?: string; status?: "unavailable" | "error" }> {
  const matchResult = await getJson<JsonRecord>(fetcher, `https://${regional}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}`, apiKey, cooldowns);
  if (!matchResult.ok) return { reason: matchResult.reason, status: matchResult.status };
  const withoutTimeline = normalizeMatch(matchId, matchResult.data, undefined, puuid, queue, provenanceValue);
  if (!withoutTimeline.match) return withoutTimeline;
  if (withoutTimeline.match.participant.role !== role || (championId && withoutTimeline.match.championId.toLowerCase() !== championId.toLowerCase())) return {};
  const timelineResult = await getJson<JsonRecord>(fetcher, `https://${regional}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}/timeline`, apiKey, cooldowns);
  const normalized = normalizeMatch(matchId, matchResult.data, timelineResult.ok ? timelineResult.data : undefined, puuid, queue, provenanceValue);
  if (!normalized.match) return normalized;
  if (!timelineResult.ok) return { match: { ...normalized.match, timelineCompleteness: "partial" }, reason: timelineResult.reason, status: timelineResult.status };
  return normalized;
}

export function createRiotAdapter(fetcher: Fetcher = fetch): SourceAdapter {
  // ponytail: process-local cache; use a shared cache when multiple app instances need coordination.
  const snapshotCache = new Map<string, { expiresAt: number; snapshot: AnalysisSnapshot }>();
  const detailCache = new Map<string, { expiresAt: number; detail: MatchDetail }>();
  const pendingSnapshots = new Map<string, Promise<SourceResult>>();
  const cooldowns = new Map<string, number>();

  return {
    async getSnapshot(request: AnalysisRequest): Promise<SourceResult> {
      const apiKey = process.env.RIOT_API_KEY;
      if (!apiKey) return sourceFailure("unavailable", "Canlı Riot kimlik bilgileri yapılandırılmamış.");
      if (!request.gameName || !request.tagLine || !request.server) return sourceFailure("unavailable", "Canlı analiz için Riot ID ve sunucu gereklidir.");
      const requestedGameName = request.gameName;
      const requestedTagLine = request.tagLine;
      const requestedServer = request.server;
      const route = routeForServer(request.server);
      if (!route) return sourceFailure("unavailable", "Desteklenmeyen Riot sunucusu.");
      const cacheKey = [requestedGameName.toLowerCase(), requestedTagLine.toLowerCase(), route.platform, request.queue, request.role, request.championId?.toLowerCase() ?? "all"].join(":");
      const cached = snapshotCache.get(cacheKey);
      if (cached && cached.expiresAt > Date.now()) return { status: "ok", snapshot: { ...cached.snapshot, scope: { ...cached.snapshot.scope, role: request.role } } };
      const pending = pendingSnapshots.get(cacheKey);
      if (pending) return pending;

      const pendingSnapshot = (async (): Promise<SourceResult> => {
        const accountUrl = `https://${route.regional}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(requestedGameName)}/${encodeURIComponent(requestedTagLine)}`;
        const accountResult = await getJson<JsonRecord>(fetcher, accountUrl, apiKey, cooldowns);
        if (!accountResult.ok) return sourceFailure(accountResult.status, accountResult.reason);
        const account = record(accountResult.data);
        if (!account) return sourceFailure("error", "Riot hesabı yanıtı beklenen yapıda değil.");
        const puuid = stringValue(account.puuid);
        const gameName = stringValue(account.gameName) ?? requestedGameName;
        const tagLine = stringValue(account.tagLine) ?? requestedTagLine;
        if (!puuid) return sourceFailure("error", "Riot hesabı yanıtında PUUID bulunamadı.");

        const summonerResult = await getJson<JsonRecord>(fetcher, `https://${route.platform}.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/${encodeURIComponent(puuid)}`, apiKey, cooldowns);
        if (!summonerResult.ok) return sourceFailure(summonerResult.status, summonerResult.reason);
        const summoner = record(summonerResult.data);
        if (!summoner) return sourceFailure("error", "Summoner yanıtı beklenen yapıda değil.");

        const [ranks, masteries, challenges] = await Promise.all([
          getJson<unknown>(fetcher, `https://${route.platform}.api.riotgames.com/lol/league/v4/entries/by-puuid/${encodeURIComponent(puuid)}`, apiKey, cooldowns),
          getJson<unknown>(fetcher, `https://${route.platform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${encodeURIComponent(puuid)}/top?count=5`, apiKey, cooldowns),
          getJson<unknown>(fetcher, `https://${route.platform}.api.riotgames.com/lol/challenges/v1/players/${encodeURIComponent(puuid)}/summary`, apiKey, cooldowns),
        ]);

        const queueId = QUEUE_IDS[request.queue];
        const idsResult = await getJson<unknown[]>(fetcher, `https://${route.regional}.api.riotgames.com/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?start=0&count=${MATCH_ID_FETCH_COUNT}&queue=${queueId}`, apiKey, cooldowns);
        if (!idsResult.ok) return sourceFailure(idsResult.status, idsResult.reason);
        if (!Array.isArray(idsResult.data)) return sourceFailure("error", "Riot maç listesi beklenen yapıda değil.");
        const matchIds = [...new Set(idsResult.data.map(stringValue).filter((id): id is string => Boolean(id)))];
        const snapshotId = `riot:${puuid}:${Date.now()}`;
        const liveSource = provenance(snapshotId);
        const matches: MatchRecord[] = [];
        let incomplete = false;

        for (const matchId of matchIds) {
          const scopedMatchCount = matches.length;
          if (scopedMatchCount >= SCOPED_HISTORY_TARGET) break;
          const result = await getMatchRecord(fetcher, apiKey, route.regional, matchId, puuid, request.queue, request.role, request.championId, liveSource, cooldowns);
          if (result.match) matches.push(compactMatch(result.match));
          if (result.reason) incomplete = true;
        }

        const asOfMs = Date.now();
        const snapshot: AnalysisSnapshot = {
          snapshotId,
          asOfMs,
          scope: { playerId: puuid, routingContext: route.regional, queue: request.queue, role: request.role, championId: request.championId },
          player: { playerId: puuid, gameName, tagLine, server: requestedServer.toUpperCase(), routingContext: route.regional },
          profile: profileData(summoner, ranks, masteries, challenges),
          matches,
          completeness: incomplete ? "partial" : "complete",
          versions: { normalizer: LIVE_CONFIGURATION, metrics: METRIC_VERSION, rules: "rules-live-unvalidated-v1", content: "content-v1" },
          provenance: liveSource,
        };
        snapshotCache.set(cacheKey, { expiresAt: asOfMs + CACHE_TTL_MS, snapshot });
        return { status: "ok", snapshot };
      })();
      pendingSnapshots.set(cacheKey, pendingSnapshot);
      try {
        return await pendingSnapshot;
      } finally {
        if (pendingSnapshots.get(cacheKey) === pendingSnapshot) pendingSnapshots.delete(cacheKey);
      }
    },
    async getMatchDetail(request: AnalysisRequest, matchId: string): Promise<MatchDetailResult> {
      const snapshotResult = await this.getSnapshot(request);
      if (snapshotResult.status !== "ok") return snapshotResult;
      const apiKey = process.env.RIOT_API_KEY;
      const route = routeForServer(request.server);
      if (!apiKey || !route) return { status: "unavailable", reason: "Live Riot credentials or routing are unavailable.", provenance: snapshotResult.snapshot.provenance };
      const puuid = snapshotResult.snapshot.player.playerId;
      const detailKey = `${puuid}:${route.regional}:${request.queue}:${request.role}:${request.championId?.toLowerCase() ?? "all"}:${matchId}`;
      const cached = detailCache.get(detailKey);
      if (cached && cached.expiresAt > Date.now()) return { status: "ok", detail: cached.detail };
      const matchUrl = `https://${route.regional}.api.riotgames.com/lol/match/v5/matches/${encodeURIComponent(matchId)}`;
      const [matchResult, timelineResult, replayResult] = await Promise.all([
        getJson<JsonRecord>(fetcher, matchUrl, apiKey, cooldowns),
        getJson<JsonRecord>(fetcher, `${matchUrl}/timeline`, apiKey, cooldowns),
        getJson<JsonRecord>(fetcher, `https://${route.regional}.api.riotgames.com/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/replays`, apiKey, cooldowns),
      ]);
      if (!matchResult.ok) return { status: matchResult.status, reason: matchResult.reason, provenance: snapshotResult.snapshot.provenance };
      const normalized = normalizeMatch(matchId, matchResult.data, timelineResult.ok ? timelineResult.data : undefined, puuid, request.queue, snapshotResult.snapshot.provenance);
      if (!normalized.match) return { status: "unavailable", reason: "Selected match does not match the requested player and queue.", provenance: snapshotResult.snapshot.provenance };
      const info = record(record(matchResult.data)?.info);
      const timelineMatch = normalized.match;
      if (timelineMatch.participant.role !== request.role
        || (request.championId && timelineMatch.championId.toLowerCase() !== request.championId.toLowerCase())) {
        return { status: "unavailable", reason: "Selected match does not match the requested role or champion.", provenance: snapshotResult.snapshot.provenance };
      }
      const { participants: _participants, ...detailMatch } = timelineMatch;
      const detail: MatchDetail = {
        match: { ...detailMatch, frames: [], events: [] },
        teams: info ? teamDetails(info) : [],
        participants: timelineMatch.participants ?? [],
        timeline: { frames: timelineMatch.frames, events: timelineMatch.events },
        replay: replayResult.ok ? replayAvailability(replayResult.data, matchId) : unavailable(replayResult.reason),
      };
      if (!timelineResult.ok) detail.match.timelineCompleteness = "partial";
      detailCache.set(detailKey, { expiresAt: Date.now() + CACHE_TTL_MS, detail });
      return { status: "ok", detail };
    },
  };
}

export const riotAdapter = createRiotAdapter();
