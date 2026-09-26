import type {
  Completeness,
  DiscoveryState,
  MatchRecord,
  ParticipantRecord,
  Provenance,
  Queue,
  Role,
  TimelineEvent,
} from "@/src/domain/types";

export type FixtureExpected = {
  currentIds?: string[];
  previousIds?: string[];
  [key: string]: unknown;
};

export type FixtureCase = {
  id: string;
  description: string;
  matches: MatchRecord[];
  provenance: Provenance;
  expected: FixtureExpected;
  discovery?: DiscoveryState;
};

const player = {
  playerId: "demo-puuid-1",
  gameName: "Mira",
  tagLine: "DEMO",
  server: "TR1",
  routingContext: "europe",
};

export const DEMO_PLAYER = player;
export const DEMO_PROVENANCE: Provenance = {
  mode: "demo",
  source: "synthetic-demo",
  snapshotId: "demo-v1",
  configurationVersion: "demo-v1",
};

const DAY = 86_400_000;
const BASE_TIME = Date.UTC(2026, 0, 1, 12, 0, 0);
const DEMO_ROLES = ["top", "jungle", "mid", "bot", "support"] as const;
const DEMO_BLUE_CHAMPIONS = ["Garen", "LeeSin", "Ahri", "Ashe", "Thresh"] as const;
const DEMO_RED_CHAMPIONS = ["Darius", "Elise", "Syndra", "Jhin", "Nautilus"] as const;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function participantFor(index: number, role: Role, overrides: Partial<ParticipantRecord> = {}): ParticipantRecord {
  const teamKills = index % 7 === 0 ? 0 : 8 + (index % 8);
  return {
    participantId: "demo-participant-1",
    teamId: "blue",
    role,
    roleState: "resolved",
    championId: ["Ahri", "Ashe", "Garen", "LeeSin", "Thresh"][index % 5],
    gameName: "Mira",
    tagLine: "DEMO",
    stats: {
      kills: index % 5,
      deaths: index % 4,
      assists: (index * 2) % 9,
      teamKills,
      damageToChampions: teamKills === 0 ? 0 : 5_000 + index * 250,
      teamDamageToChampions: teamKills === 0 ? 0 : 25_000 + index * 500,
      visionScore: 8 + index,
      wardsPlaced: 3 + (index % 7),
      wardsCleared: 1 + (index % 4),
      csAtEnd: 120 + index,
      earnedGoldAtEnd: 7_000 + index * 120,
      experienceAtEnd: 10_000 + index * 110,
      levelAtEnd: 8 + (index % 7),
    },
    items: [1056, 2003, 3089],
    summonerSpells: [4, 14],
    primaryRune: { styleId: 8000, runeId: 8010 },
    ...overrides,
  };
}

function teamParticipantsFor(index: number, target: ParticipantRecord): ParticipantRecord[] {
  const targetSlot = Math.max(0, DEMO_ROLES.indexOf(target.role ?? "mid"));
  const otherTeamId = target.teamId === "blue" ? "red" : "blue";
  const buildTeam = (teamId: string, champions: readonly string[], names: readonly string[]) => DEMO_ROLES.map((role, slot) => {
    if (teamId === target.teamId && slot === targetSlot) return target;
    return participantFor(index + slot + (teamId === target.teamId ? 1 : 7), role, {
      participantId: `demo-${teamId}-${index}-${slot}`,
      teamId,
      championId: champions[slot],
      gameName: names[slot],
      tagLine: "DEMO",
    });
  });
  return [
    ...buildTeam(target.teamId, DEMO_BLUE_CHAMPIONS, ["TopMira", "ForestMira", "MidMira", "BotMira", "SupportMira"]),
    ...buildTeam(otherTeamId, DEMO_RED_CHAMPIONS, ["RedTop", "RedJungle", "RedMid", "RedBot", "RedSupport"]),
  ];
}

function eventFor(index: number, timestampSec: number, type: TimelineEvent["type"], suffix: string, details: Partial<Pick<TimelineEvent, "killerChampionId" | "victimChampionId" | "objectiveType" | "laneType" | "towerType" | "position">> = {}): TimelineEvent {
  return {
    eventId: `${index}-${suffix}-${timestampSec}`,
    timestampSec,
    type,
    participantId: type === "player-death" ? "demo-participant-1" : undefined,
    teamId: type === "major-objective" ? "red" : undefined,
    killerParticipantId: type === "player-death" ? `enemy-${index}` : undefined,
    objectiveType: type === "major-objective" ? "dragon" : undefined,
    ...details,
    sourceOrder: index,
    supported: true,
  };
}

export function makeMatch(
  index: number,
  overrides: Partial<MatchRecord> & { role?: Role; queue?: Queue } = {},
): MatchRecord {
  const role = overrides.role ?? "mid";
  const queue = overrides.queue ?? "solo";
  const matchId = overrides.matchId ?? `A${pad(index)}`;
  const start = overrides.gameStartMs ?? BASE_TIME + index * DAY;
  const participant = overrides.participant ?? participantFor(index, role);
  const hasEarlyDeath = index % 3 !== 0;
  const events = overrides.events ?? [
    ...(hasEarlyDeath ? [eventFor(index, 599.5, "player-death", "death", { killerChampionId: ["Ahri", "Ashe", "Garen", "LeeSin", "Thresh"][(index + 1) % 5], victimChampionId: participant.championId })] : []),
    eventFor(index, 780, "major-objective", "objective"),
    eventFor(index, 900, "major-objective", "tower", { objectiveType: "tower_building", laneType: "mid_lane", towerType: "outer_turret", position: { x: 5000, y: 5000 } }),
  ];

  return {
    matchId,
    gameStartMs: start,
    gameEndMs: overrides.gameEndMs ?? start + 1_800_000,
    queue,
    version: overrides.version ?? "patch-demo-1",
    status: overrides.status ?? "completed",
    result: overrides.result ?? (index % 2 === 0 ? "win" : "loss"),
    championId: overrides.championId ?? participant.championId,
    mapId: overrides.mapId ?? 11,
    participant,
    participants: overrides.participants ?? teamParticipantsFor(index, participant),
    frames: overrides.frames ?? [
      {
        timestampSec: 540,
        participantId: participant.participantId,
        values: { cs: 53 + index, laneCs: 35 + index, jungleCs: 18 + index, totalGold: 2_900 + index * 25, experience: 4_000 + index * 40, level: 5 },
        complete: true,
        eventCoverage: "complete",
        version: "patch-demo-1",
      },
      {
        timestampSec: 600,
        participantId: participant.participantId,
        values: { cs: 57 + index, laneCs: 37 + index, jungleCs: 20 + index, totalGold: 3_200 + index * 25, experience: 4_500 + index * 40, level: 6 },
        complete: true,
        eventCoverage: "complete",
        version: "patch-demo-1",
      },
      {
        timestampSec: 660,
        participantId: participant.participantId,
        values: { cs: 63 + index, laneCs: 40 + index, jungleCs: 23 + index, totalGold: 3_500 + index * 25, experience: 4_900 + index * 40, level: 6 },
        complete: true,
        eventCoverage: "complete",
        version: "patch-demo-1",
      },
    ],
    events,
    timelineCompleteness: overrides.timelineCompleteness ?? "complete",
    source: overrides.source ?? DEMO_PROVENANCE,
    discoveryState: overrides.discoveryState,
    correctionRevision: overrides.correctionRevision,
  };
}

function fixture(id: string, description: string, matches: MatchRecord[], expected: FixtureExpected, extras: Partial<FixtureCase> = {}): FixtureCase {
  return { id, description, matches, expected, provenance: DEMO_PROVENANCE, ...extras };
}

export const FX01 = fixture(
  "FX01",
  "Twenty scoped matches in chronological order",
  Array.from({ length: 20 }, (_, index) => makeMatch(index + 1)),
  {
    currentIds: Array.from({ length: 10 }, (_, index) => `A${pad(index + 11)}`),
    previousIds: Array.from({ length: 10 }, (_, index) => `A${pad(index + 1)}`),
  },
);

export const FX02 = fixture(
  "FX02",
  "Twenty-first scoped match advances both windows",
  Array.from({ length: 21 }, (_, index) => makeMatch(index + 1)),
  {
    currentIds: Array.from({ length: 10 }, (_, index) => `A${pad(index + 12)}`),
    previousIds: Array.from({ length: 10 }, (_, index) => `A${pad(index + 2)}`),
  },
);

export const FX03 = fixture(
  "FX03",
  "Mixed queues and roles",
  Array.from({ length: 20 }, (_, index) => makeMatch(index + 1, {
    queue: index % 2 === 0 ? "solo" : "flex",
    role: (["top", "jungle", "mid", "bot", "support"] as const)[index % 5],
  })),
  {},
);

export const FX04 = fixture(
  "FX04",
  "Sparse scope histories",
  Array.from({ length: 19 }, (_, index) => makeMatch(index + 1)),
  { availableCounts: [0, 1, 4, 10, 11, 19] },
);

export const FX05 = fixture(
  "FX05",
  "Current match with a missing anchor frame",
  FX01.matches.map((match, index) => index === 19
    ? { ...match, frames: [], timelineCompleteness: "partial" as Completeness }
    : match),
  { baseMembershipUnchanged: true, validAnchorCount: 9 },
);

export const FX06 = fixture(
  "FX06",
  "Recent discovered match cannot yet be classified",
  [...FX01.matches, { ...makeMatch(21), matchId: "A21", discoveryState: "unresolved" }],
  { definitiveLatestTen: false },
  { discovery: "unresolved" },
);

export const FX07 = fixture(
  "FX07",
  "Death boundary around ten minutes",
  [makeMatch(1, {
    matchId: "B01",
    events: [
      eventFor(1, 599.999, "player-death", "before"),
      eventFor(1, 600, "player-death", "exact"),
      eventFor(1, 600.001, "player-death", "after"),
    ],
  })],
  { beforeTenMinutes: [599.999], excludedAtOrAfter: [600, 600.001] },
);

export const FX08 = fixture(
  "FX08",
  "Zero team denominators",
  [makeMatch(7)],
  { killParticipation: "not-applicable", damageShare: "not-applicable" },
);

export const FX09 = fixture(
  "FX09",
  "Repeated source responses",
  [...FX01.matches, FX01.matches[0]],
  { duplicateMatchId: "A01" },
);

export const FX10 = fixture(
  "FX10",
  "Focus chronology records",
  [makeMatch(1), makeMatch(2), makeMatch(3), makeMatch(4)],
  { activeIntervalStartsOnly: true },
);

export const FX11 = fixture(
  "FX11",
  "Metric-affecting version change",
  [makeMatch(1, { version: "patch-demo-1" }), makeMatch(2, { version: "patch-demo-2" })],
  { comparison: "restricted" },
);

export const FX12 = fixture(
  "FX12",
  "Changed champion composition",
  [makeMatch(1, { championId: "Ahri" }), makeMatch(2, { championId: "Garen" })],
  { personalizedInterpretation: "suppressed" },
);

export const FX13 = fixture(
  "FX13",
  "Structural anomalies",
  [makeMatch(1, { status: "uncertain", participant: participantFor(1, "mid", { role: null, roleState: "ambiguous" }) })],
  { evaluation: "quarantine" },
);

export const FX14 = fixture(
  "FX14",
  "Known arithmetic values",
  [],
  {
    previousFarm: [48, 50, 51, 52, 52, 52, 54, 55, 56, 58],
    currentFarm: [50, 54, 56, 57, 58, 58, 60, 61, 62, 64],
    previousMedian: 52,
    currentMedian: 58,
    change: 6,
    previousMad: 2,
    currentMad: 2.5,
  },
);

export const FX15 = fixture(
  "FX15",
  "Correction affecting a stored baseline",
  [makeMatch(1, { correctionRevision: 1 })],
  { baselineState: "review-needed" },
);

export const FIXTURE_IDS = [
  "FX01", "FX02", "FX03", "FX04", "FX05", "FX06", "FX07", "FX08",
  "FX09", "FX10", "FX11", "FX12", "FX13", "FX14", "FX15",
] as const;

export const FIXTURES: Record<(typeof FIXTURE_IDS)[number], FixtureCase> = {
  FX01, FX02, FX03, FX04, FX05, FX06, FX07, FX08,
  FX09, FX10, FX11, FX12, FX13, FX14, FX15,
};

export function demoMatchesForScope(queue: Queue, role: Role): MatchRecord[] {
  return Array.from({ length: 21 }, (_, index) => makeMatch(index + 1, {
    matchId: `${queue}-${role}-${pad(index + 1)}`,
    queue,
    role,
    gameStartMs: BASE_TIME + (index + 1) * DAY,
  }));
}
