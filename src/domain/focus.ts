import { sameScope } from "@/src/domain/scope";
import type { FocusAction, FocusBaseline, FocusRecord, MatchRecord, MetricObservation, ScopeKey, VersionSet } from "@/src/domain/types";

type CreateFocusInput = {
  id: string;
  learnerId: string;
  scope: ScopeKey;
  topic: string;
  metricId: string;
  contentId: string;
  contentVersion: string;
  selectedAtMs: number;
  baseline: FocusBaseline;
  versions: VersionSet;
  provenance: FocusRecord["provenance"];
};

export function createFocus(input: CreateFocusInput): FocusRecord {
  return {
    id: input.id,
    learnerId: input.learnerId,
    scope: input.scope,
    topic: input.topic,
    metricId: input.metricId,
    contentId: input.contentId,
    contentVersion: input.contentVersion,
    state: "active",
    selectedAtMs: input.selectedAtMs,
    baseline: input.baseline,
    intervals: [{ startedAtMs: input.selectedAtMs }],
    provenance: input.provenance,
  };
}

export function transitionFocus(focus: FocusRecord, action: FocusAction, atMs: number): FocusRecord {
  const next = structuredClone(focus) as FocusRecord;
  const open = next.intervals.at(-1);

  if (action === "pause" && next.state === "active") {
    if (open && open.endedAtMs === undefined) open.endedAtMs = atMs;
    next.state = "paused";
  } else if (action === "resume" && next.state === "paused") {
    next.intervals.push({ startedAtMs: atMs });
    next.state = "active";
  } else if (action === "end" && next.state !== "ended") {
    if (open && open.endedAtMs === undefined) open.endedAtMs = atMs;
    next.state = "ended";
    next.endedAtMs = atMs;
  } else if (action === "review") {
    next.state = "review-needed";
  }

  return next;
}

function isWithinActiveInterval(focus: FocusRecord, gameStartMs: number): boolean {
  return focus.intervals.some((interval) => gameStartMs >= interval.startedAtMs && (interval.endedAtMs === undefined || gameStartMs < interval.endedAtMs));
}

export function matchesSinceFocusStart(focus: FocusRecord, matches: MatchRecord[], observations: MetricObservation<number>[]): MatchRecord[] {
  const available = new Map(observations.filter((observation) => observation.metricId === focus.metricId && (observation.state === "observed" || observation.state === "validated-implicit-zero")).map((observation) => [observation.matchId, observation]));
  return matches.filter((match) => match.status === "completed"
    && match.timelineCompleteness === "complete"
    && sameScope({ ...focus.scope, queue: match.queue, role: match.participant.role as ScopeKey["role"] }, focus.scope)
    && match.gameStartMs > focus.selectedAtMs
    && isWithinActiveInterval(focus, match.gameStartMs)
    && available.has(match.matchId));
}

export function focusNeedsReview(focus: FocusRecord, matches: MatchRecord[], currentVersions: VersionSet): boolean {
  const corrected = matches.some((match) => focus.baseline.matchIds.includes(match.matchId) && (match.correctionRevision ?? 0) > 0);
  const versionChanged = focus.baseline.versions.normalizer !== currentVersions.normalizer
    || focus.baseline.versions.metrics !== currentVersions.metrics
    || focus.baseline.versions.rules !== currentVersions.rules
    || focus.baseline.versions.content !== currentVersions.content;
  return corrected || versionChanged;
}
