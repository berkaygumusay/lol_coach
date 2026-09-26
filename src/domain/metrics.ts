import type { MatchRecord, MetricObservation, TimelineFrame } from "@/src/domain/types";

export const METRIC_VERSION = "metrics-v2";

function observation<T>(match: MatchRecord, metricId: string, state: MetricObservation<T>["state"], value?: T, details: Partial<MetricObservation<T>> = {}): MetricObservation<T> {
  return {
    matchId: match.matchId,
    metricId,
    state,
    value,
    version: METRIC_VERSION,
    provenance: match.source,
    ...details,
  };
}

export function median(values: number[]): number | undefined {
  if (values.length === 0) return undefined;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function mad(values: number[]): number | undefined {
  const center = median(values);
  return center === undefined ? undefined : median(values.map((value) => Math.abs(value - center)));
}

export function summarizeNumeric(values: number[]): { value?: number; count: number; values: number[]; mad?: number } {
  return { value: median(values), count: values.length, values: [...values], mad: mad(values) };
}

export function percentagePointChange(previous: number, current: number): number {
  return (current - previous) * 100;
}

export function selectAnchorFrame(match: MatchRecord, anchorSec: number, maxAgeSec: number | undefined): MetricObservation<TimelineFrame> {
  if (maxAgeSec === undefined) {
    return observation<TimelineFrame>(match, "anchor-frame", "insufficient-evidence", undefined, { reason: "frame-age-tolerance-not-configured" });
  }
  const candidate = match.frames
    .filter((frame) => frame.participantId === match.participant.participantId && frame.complete && frame.timestampSec <= anchorSec)
    .sort((left, right) => right.timestampSec - left.timestampSec)[0];
  if (!candidate) {
    return observation<TimelineFrame>(match, "anchor-frame", "source-unavailable", undefined, { reason: "no-valid-frame-at-or-before-anchor" });
  }
  if (anchorSec - candidate.timestampSec > maxAgeSec) {
    return observation<TimelineFrame>(match, "anchor-frame", "source-unavailable", undefined, { reason: "nearest-frame-outside-approved-tolerance" });
  }
  return observation(match, "anchor-frame", "observed", candidate, { sampleTimeSec: candidate.timestampSec });
}

export function earlyFarmObservation(match: MatchRecord, options: { maxAgeSec?: number }): MetricObservation<number> {
  if (match.participant.role === "support") return observation<number>(match, "M01.lane-farm", "not-applicable", undefined, { reason: "role-does-not-use-lane-farm-path" });
  const frame = selectAnchorFrame(match, 600, options.maxAgeSec);
  if (frame.state !== "observed" || !frame.value) {
    return observation<number>(match, "M01.lane-farm", frame.state, undefined, { reason: frame.reason });
  }
  const value = match.participant.role === "jungle" ? frame.value.values.jungleCs : frame.value.values.laneCs;
  if (value === undefined) return observation<number>(match, "M01.lane-farm", "source-unavailable", undefined, { reason: "farm-field-unavailable", sampleTimeSec: frame.sampleTimeSec });
  return observation(match, "M01.lane-farm", "observed", value, { unit: "CS", sampleTimeSec: frame.sampleTimeSec });
}

export function earlyGoldObservation(match: MatchRecord, options: { maxAgeSec?: number }): MetricObservation<number> {
  const frame = selectAnchorFrame(match, 600, options.maxAgeSec);
  if (frame.state !== "observed" || !frame.value) {
    return observation<number>(match, "M02.total-gold", frame.state, undefined, { reason: frame.reason });
  }
  const value = frame.value.values.totalGold;
  if (value === undefined) return observation<number>(match, "M02.total-gold", "source-unavailable", undefined, { reason: "total-gold-field-unavailable", sampleTimeSec: frame.sampleTimeSec });
  return observation(match, "M02.total-gold", "observed", value, { unit: "gold", sampleTimeSec: frame.sampleTimeSec });
}

export function earlyDeathObservation(match: MatchRecord): MetricObservation<boolean> {
  const exposureSec = (match.gameEndMs - match.gameStartMs) / 1000;
  if (exposureSec < 600) return observation<boolean>(match, "M04.early-death", "not-applicable", undefined, { reason: "match-ended-before-full-anchor" });
  if (match.timelineCompleteness !== "complete") return observation<boolean>(match, "M04.early-death", "source-unavailable", undefined, { reason: "event-coverage-is-not-complete" });
  const death = match.events
    .filter((event) => event.supported && event.type === "player-death" && event.participantId === match.participant.participantId && event.timestampSec >= 0 && event.timestampSec < 600)
    .sort((left, right) => left.timestampSec - right.timestampSec)[0];
  return observation(match, "M04.early-death", "observed", Boolean(death), {
    unit: "match",
    reason: death ? `verified death at ${death.timestampSec}` : "complete coverage with no verified early death",
  });
}

export function killParticipation(match: MatchRecord): MetricObservation<number> {
  const { kills, assists, teamKills } = match.participant.stats;
  if (kills === undefined || assists === undefined || teamKills === undefined) return observation<number>(match, "M07.kill-participation", "source-unavailable", undefined, { reason: "kill-participation-fields-unavailable" });
  if (teamKills === 0) return observation<number>(match, "M07.kill-participation", "not-applicable", undefined, { reason: "team-kill-denominator-is-zero" });
  return observation(match, "M07.kill-participation", "observed", (kills + assists) / teamKills, { unit: "ratio" });
}

export function damageShare(match: MatchRecord): MetricObservation<number> {
  const { damageToChampions, teamDamageToChampions } = match.participant.stats;
  if (damageToChampions === undefined || teamDamageToChampions === undefined) return observation<number>(match, "M08.damage-share", "source-unavailable", undefined, { reason: "damage-share-fields-unavailable" });
  if (teamDamageToChampions === 0) return observation<number>(match, "M08.damage-share", "not-applicable", undefined, { reason: "team-damage-denominator-is-zero" });
  return observation(match, "M08.damage-share", "observed", damageToChampions / teamDamageToChampions, { unit: "ratio" });
}
