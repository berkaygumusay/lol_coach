import type { AnalysisSnapshot, MatchRecord, ParticipantRecord, Provenance, Queue, Role, TimelineEvent, TimelineFrame } from "@/src/domain/types";
import type { AnalysisRequest, SourceAdapter, SourceResult } from "@/src/server/adapters/source";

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

function numberOrZero(value: unknown): number {
  return numberValue(value) ?? 0;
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

function teamChampionKills(info: JsonRecord, teamId: string): number {
  const team = arrayValue(info.teams).map(record).find((item) => item && String(item.teamId) === teamId);
  const objectives = record(team?.objectives);
  return numberOrZero(record(objectives?.champion)?.kills);
}

function teamDamage(info: JsonRecord, teamId: string): number {
  return arrayValue(info.participants)
    .map(record)
    .filter((item): item is JsonRecord => Boolean(item && String(item.teamId) === teamId))
    .reduce((sum, item) => sum + numberOrZero(item.totalDamageDealtToChampions), 0);
}

function participantStats(info: JsonRecord, participant: JsonRecord, teamId: string) {
  return {
    kills: numberOrZero(participant.kills),
    deaths: numberOrZero(participant.deaths),
    assists: numberOrZero(participant.assists),
    teamKills: teamChampionKills(info, teamId),
    damageToChampions: numberOrZero(participant.totalDamageDealtToChampions),
    teamDamageToChampions: teamDamage(info, teamId),
    visionScore: numberOrZero(participant.visionScore),
    wardsPlaced: numberOrZero(participant.wardsPlaced),
    wardsCleared: numberOrZero(participant.wardsKilled),
    csAtEnd: numberOrZero(participant.totalMinionsKilled),
    earnedGoldAtEnd: numberOrZero(participant.goldEarned),
    experienceAtEnd: numberOrZero(participant.champExperience),
    levelAtEnd: numberOrZero(participant.champLevel),
  };
}

function normalizedParticipant(info: JsonRecord, participant: JsonRecord): ParticipantRecord | undefined {
  const participantId = String(participant.participantId ?? "");
  const teamId = String(participant.teamId ?? "");
  const championId = stringValue(participant.championName) ?? String(participant.championId ?? "");
  if (!participantId || !teamId || !championId) return undefined;
  const role = roleFromParticipant(participant);
  return {
    participantId,
    teamId,
    role: role.role,
    roleState: role.roleState,
    championId,
    gameName: stringValue(participant.riotIdGameName) ?? stringValue(participant.summonerName),
    tagLine: stringValue(participant.riotIdTagline),
    stats: participantStats(info, participant, teamId),
  };
}

function timelineFrame(rawFrame: JsonRecord, participantId: string, version: string): TimelineFrame | undefined {
  const timestampMs = numberValue(rawFrame.timestamp);
  const participantFrames = record(rawFrame.participantFrames);
  const rawParticipant = record(participantFrames?.[participantId]);
  if (timestampMs === undefined || !rawParticipant) return undefined;
  return {
    timestampSec: timestampMs / 1000,
    participantId,
    values: {
      cs: numberValue(rawParticipant.minionsKilled),
      laneCs: numberValue(rawParticipant.minionsKilled),
      jungleCs: numberOrZero(rawParticipant.jungleMinionsKilled),
      earnedGold: numberValue(rawParticipant.totalGold),
      experience: numberValue(rawParticipant.xp),
      level: numberValue(rawParticipant.level),
    },
    complete: true,
    eventCoverage: "complete",
    version,
  };
}

function timelineEvents(matchId: string, rawFrames: JsonRecord[], participantId: string, participant: JsonRecord, participants: JsonRecord[]): TimelineEvent[] {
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
  return rawFrames.flatMap((frame, frameIndex) => arrayValue(frame.events).map(record).flatMap((event, eventIndex): TimelineEvent[] => {
    if (!event) return [];
    const timestampMs = numberValue(event.timestamp);
    if (timestampMs === undefined) return [];
    const type = stringValue(event.type);
    const sourceOrder = frameIndex * 1000 + eventIndex;
    const eventId = `${matchId}:${timestampMs}:${sourceOrder}`;
    const victimId = String(event.victimId ?? "");
    const killerParticipantId = participantIdFor(event.killerId);
    const eventDetails = {
      killerParticipantId,
      killerChampionId: championIdFor(participantForId(killerParticipantId)),
      position: positionFor(event.position),
    };
    if (type === "CHAMPION_KILL" && victimId === participantId) {
      const assistingChampionIds = championIdsFor(event.assistingParticipantIds);
      return [{ eventId, timestampSec: timestampMs / 1000, type: "player-death", participantId, ...eventDetails, victimChampionId: championIdFor(participant), assistingChampionIds, sourceOrder, supported: true }];
    }
    if (type === "ELITE_MONSTER_KILL" || type === "BUILDING_KILL") {
      const objective = stringValue(event.monsterSubType) ?? stringValue(event.monsterType) ?? stringValue(event.buildingType) ?? "objective";
      const laneType = stringValue(event.laneType)?.toLowerCase();
      const towerType = stringValue(event.towerType)?.toLowerCase();
      return [{ eventId, timestampSec: timestampMs / 1000, type: "major-objective", teamId: event.teamId === undefined ? undefined : String(event.teamId), objectiveType: objective.toLowerCase(), ...eventDetails, ...(laneType ? { laneType } : {}), ...(towerType ? { towerType } : {}), sourceOrder, supported: true }];
    }
    return [];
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
  const frames = rawFrames.map((frame) => timelineFrame(frame, participantId, version)).filter((frame): frame is TimelineFrame => Boolean(frame));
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
      events: timelineEvents(matchId, rawFrames, participantId, participant, participants),
      timelineCompleteness: timelineComplete ? "complete" : "partial",
      source: provenanceValue,
    },
  };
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
        if (!record(summonerResult.data)) return sourceFailure("error", "Summoner yanıtı beklenen yapıda değil.");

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
          if (result.match) matches.push(result.match);
          if (result.reason) incomplete = true;
        }

        const asOfMs = Date.now();
        const snapshot: AnalysisSnapshot = {
          snapshotId,
          asOfMs,
          scope: { playerId: puuid, routingContext: route.regional, queue: request.queue, role: request.role, championId: request.championId },
          player: { playerId: puuid, gameName, tagLine, server: requestedServer.toUpperCase(), routingContext: route.regional },
          matches,
          completeness: incomplete ? "partial" : "complete",
          versions: { normalizer: LIVE_CONFIGURATION, metrics: "metrics-v1", rules: "rules-live-unvalidated-v1", content: "content-v1" },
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
  };
}

export const riotAdapter = createRiotAdapter();
