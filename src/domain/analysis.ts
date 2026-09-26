import { buildWindows, historicalReference, normalizeEligibleMatches } from "@/src/domain/eligibility";
import { filterEvents } from "@/src/domain/events";
import { earlyDeathObservation, earlyFarmObservation, earlyGoldObservation, METRIC_VERSION, summarizeNumeric } from "@/src/domain/metrics";
import { evaluateRules, focusOptionsFor, limitFindings, type FocusOption, type RuleFinding } from "@/src/domain/registry";
import type { AnalysisSnapshot, Completeness, MatchDetail, MatchRecord, MetricObservation, ReplayAvailability, Role, ScopeKey, TeamRecord } from "@/src/domain/types";

export type AnalysisConfig = {
  mode: "demo" | "live";
  synthetic?: boolean;
  anchorMaxAgeSec?: number;
};

export type FindingViewModel = {
  id: string;
  title: string;
  observation: string;
  limitation: string;
  metricId: string;
  ruleId?: string;
  version: string;
  evidence: {
    currentValues: number[];
    previousValues: number[];
    currentCount: number;
    previousCount: number;
  };
};

export type AnalysisViewModel = {
  scope: ScopeKey;
  player: AnalysisSnapshot["player"];
  profile: AnalysisSnapshot["profile"];
  provenance: AnalysisSnapshot["provenance"];
  versions: AnalysisSnapshot["versions"];
  completeness: Completeness;
  coverage: {
    currentCount: number;
    previousCount: number;
    currentIds: string[];
    previousIds: string[];
    discovery: "complete" | "unresolved" | "provisional";
    lastCheckedAtMs: number;
  };
  metrics: {
    farm: { current: ReturnType<typeof summarizeNumeric>; previous: ReturnType<typeof summarizeNumeric> };
    earlyDeath: { currentCount: number; currentValid: number; previousCount: number; previousValid: number };
  };
  findings: FindingViewModel[];
  focusOptions: FocusOption[];
  recentMatches: MatchSummary[];
  eligibleMatches: MatchRecord[];
  limitations: string[];
};

export type MatchReviewViewModel = {
  scope: ScopeKey;
  player: AnalysisSnapshot["player"];
  provenance: AnalysisSnapshot["provenance"];
  match: MatchRecord;
  teams: TeamRecord[];
  replay: ReplayAvailability;
  referenceMatchIds: string[];
  referenceMatches: MatchSummary[];
  farm: MetricObservation<number>;
  earlyDeath: MetricObservation<boolean>;
  events: ReturnType<typeof filterEvents>;
  limitations: string[];
};

function numericValues(matches: MatchRecord[], metric: (match: MatchRecord) => MetricObservation<number>, config: AnalysisConfig): number[] {
  return matches.map((match) => metric(match)).filter((observation) => observation.state === "observed" && observation.value !== undefined).map((observation) => observation.value as number);
}

export type MatchSummary = {
  matchId: string;
  championId: string;
  result: MatchRecord["result"];
  version: string;
  gameStartMs: number;
  durationSec: number;
  timelineCompleteness: Completeness;
};

function matchSummary(match: MatchRecord): MatchSummary {
  return {
    matchId: match.matchId,
    championId: match.championId,
    result: match.result,
    version: match.version,
    gameStartMs: match.gameStartMs,
    durationSec: Math.round((match.gameEndMs - match.gameStartMs) / 1000),
    timelineCompleteness: match.timelineCompleteness,
  };
}

function overviewMatch(match: MatchRecord): MatchRecord {
  const { participants: _participants, ...compact } = match;
  return {
    ...compact,
    frames: match.frames.filter((frame) => frame.participantId === match.participant.participantId),
    events: match.events.filter((event) => event.type === "player-death"),
  };
}

export function buildAnalysis(snapshot: AnalysisSnapshot, config: AnalysisConfig): AnalysisViewModel {
  const history = normalizeEligibleMatches(snapshot);
  const windows = buildWindows(history, snapshot.scope);
  const currentFarm = numericValues(windows.current, (match) => earlyFarmObservation(match, { maxAgeSec: config.anchorMaxAgeSec }), config);
  const previousFarm = numericValues(windows.previous, (match) => earlyFarmObservation(match, { maxAgeSec: config.anchorMaxAgeSec }), config);
  const currentDeaths = windows.current.map(earlyDeathObservation);
  const previousDeaths = windows.previous.map(earlyDeathObservation);
  const ruleFindings = limitFindings(evaluateRules({ mode: config.mode, role: snapshot.scope.role, currentFarm, previousFarm }));
  const farmName = snapshot.scope.role === "jungle" ? "orman CS" : "koridor/minyon CS";
  const currentFarmSummary = summarizeNumeric(currentFarm);
  const previousFarmSummary = summarizeNumeric(previousFarm);
  const findings: FindingViewModel[] = ruleFindings.length > 0
    ? ruleFindings.map((finding: RuleFinding) => finding)
    : currentFarmSummary.value !== undefined && previousFarmSummary.value !== undefined
      ? [{
          id: "AR07:descriptive-farm",
          title: `Erken ${farmName} ölçüldü`,
          observation: `On dakikalık ${farmName} medyanın ${currentFarmSummary.count} geçerli maçta ${currentFarmSummary.value} CS oldu; önceki ${previousFarmSummary.count} maçta bu değer ${previousFarmSummary.value} CS idi.`,
          limitation: "Bu tanımlayıcı bir karşılaştırmadır; kaçırılan son vuruşların veya genel becerinin teşhisi değildir.",
          metricId: "M01.lane-farm",
          ruleId: "AR07",
          version: METRIC_VERSION,
          evidence: { currentValues: currentFarm, previousValues: previousFarm, currentCount: currentFarmSummary.count, previousCount: previousFarmSummary.count },
        }]
      : [];
  const limitations: string[] = [];

  if (windows.discovery !== "complete") limitations.push("Bu geçmiş henüz kesinleşmiş son on maç anlık görüntüsü değil.");
  if (currentFarm.length !== windows.current.length || previousFarm.length !== windows.previous.length) limitations.push("Bazı ölçümler kullanılamıyor; metrik sayıları maç sayılarından ayrı gösterilir.");

  return {
    scope: snapshot.scope,
    player: snapshot.player,
    profile: snapshot.profile,
    provenance: snapshot.provenance,
    versions: snapshot.versions,
    completeness: snapshot.completeness,
    coverage: {
      currentCount: windows.current.length,
      previousCount: windows.previous.length,
      currentIds: windows.current.map((match) => match.matchId),
      previousIds: windows.previous.map((match) => match.matchId),
      discovery: windows.discovery,
      lastCheckedAtMs: snapshot.asOfMs,
    },
    metrics: {
      farm: { current: currentFarmSummary, previous: previousFarmSummary },
      earlyDeath: {
        currentCount: currentDeaths.filter((observation) => observation.value === true).length,
        currentValid: currentDeaths.filter((observation) => observation.state === "observed").length,
        previousCount: previousDeaths.filter((observation) => observation.value === true).length,
        previousValid: previousDeaths.filter((observation) => observation.state === "observed").length,
      },
    },
    findings,
    focusOptions: focusOptionsFor(snapshot.scope.role, config.mode, ruleFindings),
    recentMatches: windows.current.map(matchSummary),
    eligibleMatches: history.matches.map(overviewMatch),
    limitations,
  };
}

export function buildMatchReview(snapshot: AnalysisSnapshot, matchId: string, config: AnalysisConfig, detail?: MatchDetail): MatchReviewViewModel {
  const history = normalizeEligibleMatches(snapshot);
  const match = history.matches.find((item) => item.matchId === matchId);
  if (!match) throw new Error(`Match not found: ${matchId}`);
  const reviewedMatch = detail ? { ...detail.match, participants: detail.participants, frames: detail.timeline.frames, events: detail.timeline.events } : match;
  return {
    scope: snapshot.scope,
    player: snapshot.player,
    provenance: snapshot.provenance,
    match: reviewedMatch,
    teams: detail?.teams ?? [],
    replay: detail?.replay ?? { state: "unavailable", reason: "Replay detail is unavailable." },
    referenceMatchIds: historicalReference(history, matchId).map((item) => item.matchId),
    referenceMatches: historicalReference(history, matchId).map(matchSummary),
    farm: earlyFarmObservation(reviewedMatch, { maxAgeSec: config.anchorMaxAgeSec }),
    earlyDeath: earlyDeathObservation(reviewedMatch),
    events: filterEvents(reviewedMatch.events, "all"),
    limitations: reviewedMatch.timelineCompleteness === "complete" ? [] : ["Bu maçın olay ayrıntıları tam değil."],
  };
}
