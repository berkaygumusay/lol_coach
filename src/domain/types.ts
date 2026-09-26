export type Queue = "solo" | "flex";
export type Role = "top" | "jungle" | "mid" | "bot" | "support";

export type MatchStatus =
  | "completed"
  | "confirmed-remake"
  | "incomplete"
  | "uncertain";

export type RoleState = "resolved" | "ambiguous" | "missing";

export type MetricState =
  | "observed"
  | "validated-implicit-zero"
  | "not-applicable"
  | "source-pending"
  | "source-unavailable"
  | "schema-invalid"
  | "compatibility-restricted"
  | "insufficient-evidence";

export type Completeness =
  | "complete"
  | "partial"
  | "stale"
  | "unresolved"
  | "unavailable";

export type DiscoveryState = "complete" | "unresolved" | "provisional";

export type EventType = "player-death" | "major-objective" | "other";
export type EventFilter = "all" | "deaths" | "objectives";

export type Provenance = {
  mode: "demo" | "live";
  source: "synthetic-demo" | "riot-api";
  snapshotId: string;
  configurationVersion: string;
};

export type VersionSet = {
  normalizer: string;
  metrics: string;
  rules: string;
  content: string;
};

export type ScopeKey = {
  playerId: string;
  routingContext: string;
  queue: Queue;
  role: Role;
  championId?: string;
};

export type PlayerReference = {
  playerId: string;
  gameName: string;
  tagLine: string;
  server: string;
  routingContext: string;
};

export type AvailableData<T> = { state: "observed"; data: T } | { state: "unavailable"; reason: string };

export type RankEntry = { queueType: string; tier: string; rank: string; leaguePoints: number; wins: number; losses: number };
export type ChampionMastery = { championId: string; level: number; points: number };
export type PlayerProfile = {
  iconId?: number;
  level?: number;
  ranks: AvailableData<RankEntry[]>;
  masteries: AvailableData<ChampionMastery[]>;
  challenges: AvailableData<{ level?: string; points?: number }>;
};

export type ParticipantStats = {
  kills?: number;
  deaths?: number;
  assists?: number;
  teamKills?: number;
  damageToChampions?: number;
  teamDamageToChampions?: number;
  visionScore?: number;
  wardsPlaced?: number;
  wardsCleared?: number;
  csAtEnd?: number;
  laneCsAtEnd?: number;
  jungleCsAtEnd?: number;
  earnedGoldAtEnd?: number;
  currentGold?: number;
  experienceAtEnd?: number;
  levelAtEnd?: number;
};

export type ParticipantRecord = {
  participantId: string;
  teamId: string;
  role: Role | null;
  roleState: RoleState;
  championId: string;
  gameName?: string;
  tagLine?: string;
  stats: ParticipantStats;
  items?: number[];
  summonerSpells?: number[];
  primaryRune?: { styleId: number; runeId: number };
};

export type TimelineValues = {
  cs?: number;
  laneCs?: number;
  jungleCs?: number;
  totalGold?: number;
  experience?: number;
  level?: number;
};

export type TimelineFrame = {
  timestampSec: number;
  participantId: string;
  values: TimelineValues;
  complete: boolean;
  eventCoverage: Completeness;
  version: string;
};

export type TimelinePosition = {
  x: number;
  y: number;
};

export type TimelineEvent = {
  eventId: string;
  timestampSec: number;
  type: EventType;
  participantId?: string;
  teamId?: string;
  actorParticipantId?: string;
  actorTeamId?: string;
  targetTeamId?: string;
  sourceType?: string;
  title?: string;
  killerParticipantId?: string;
  killerChampionId?: string;
  victimChampionId?: string;
  assistingChampionIds?: string[];
  objectiveType?: string;
  laneType?: string;
  towerType?: string;
  itemId?: number;
  itemBefore?: number;
  itemAfter?: number;
  wardType?: string;
  dragonSoulType?: string;
  skillSlot?: number;
  level?: number;
  killType?: string;
  multiKillLength?: number;
  position?: TimelinePosition;
  context?: { timestampSec: number; participants: Array<{ participantId: string; values: TimelineValues }> };
  sourceOrder: number;
  supported: boolean;
};

export type TeamRecord = {
  teamId: string;
  win?: boolean;
  bans: Array<{ championId: string; pickTurn?: number }>;
  bansAvailability: "observed" | "unavailable";
  objectives: Partial<Record<"baron" | "champion" | "dragon" | "horde" | "inhibitor" | "riftHerald" | "tower", AvailableData<number>>>;
};

export type ReplayAvailability = AvailableData<{ url: string }>;

export type MatchDetail = {
  match: MatchRecord;
  teams: TeamRecord[];
  participants: ParticipantRecord[];
  timeline: { frames: TimelineFrame[]; events: TimelineEvent[] };
  replay: ReplayAvailability;
};

export type MatchRecord = {
  matchId: string;
  gameStartMs: number;
  gameEndMs: number;
  queue: Queue;
  version: string;
  status: MatchStatus;
  result: "win" | "loss";
  championId: string;
  participant: ParticipantRecord;
  participants?: ParticipantRecord[];
  frames: TimelineFrame[];
  events: TimelineEvent[];
  timelineCompleteness: Completeness;
  source: Provenance;
  discoveryState?: DiscoveryState;
  correctionRevision?: number;
  mapId?: number;
};

export type MetricObservation<T> = {
  matchId: string;
  metricId: string;
  state: MetricState;
  value?: T;
  unit?: string;
  sampleTimeSec?: number;
  reason?: string;
  version: string;
  provenance: Provenance;
};

export type AnalysisSnapshot = {
  snapshotId: string;
  asOfMs: number;
  scope: ScopeKey;
  player: PlayerReference;
  profile?: PlayerProfile;
  matches: MatchRecord[];
  completeness: Completeness;
  versions: VersionSet;
  provenance: Provenance;
};

export type MatchDetailResult =
  | { status: "ok"; detail: MatchDetail }
  | { status: "unavailable" | "error"; reason: string; provenance: Provenance };

export type NormalizedHistory = {
  scope: ScopeKey;
  matches: MatchRecord[];
  excluded: Array<{ matchId: string; reason: string }>;
  discovery: DiscoveryState;
  asOfMs: number;
};

export type WindowSnapshot = {
  current: MatchRecord[];
  previous: MatchRecord[];
  discovery: DiscoveryState;
  asOfMs: number;
};

export type FocusState = "active" | "paused" | "ended" | "review-needed";
export type FocusAction = "pause" | "resume" | "end" | "review";

export type FocusBaseline = {
  metricId: string;
  value?: number;
  state: MetricState;
  validObservationCount: number;
  matchIds: string[];
  capturedAtMs: number;
  scope: ScopeKey;
  versions: VersionSet;
};

export type FocusInterval = {
  startedAtMs: number;
  endedAtMs?: number;
};

export type FocusRecord = {
  id: string;
  learnerId: string;
  scope: ScopeKey;
  topic: string;
  metricId: string;
  contentId: string;
  contentVersion: string;
  state: FocusState;
  selectedAtMs: number;
  baseline: FocusBaseline;
  intervals: FocusInterval[];
  endedAtMs?: number;
  provenance: Provenance;
};

export type FeedbackCategory = "wrong-role" | "wrong-value" | "bad-comparison" | "unclear-suggestion";

export type Feedback = {
  findingId: string;
  findingVersion: string;
  scopeId: string;
  category: FeedbackCategory;
  note?: string;
  createdAtMs: number;
};
