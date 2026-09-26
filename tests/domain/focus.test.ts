import { describe, expect, it } from "vitest";
import { FX01, DEMO_PROVENANCE, makeMatch } from "@/src/demo/fixtures";
import type { FocusBaseline, ScopeKey, VersionSet } from "@/src/domain/types";
import { createFocus, focusNeedsReview, matchesSinceFocusStart, transitionFocus } from "@/src/domain/focus";

const scope: ScopeKey = { playerId: "demo-puuid-1", routingContext: "europe", queue: "solo", role: "mid" };
const versions: VersionSet = { normalizer: "normalizer-v1", metrics: "metrics-v1", rules: "rules-v1", content: "content-v1" };
const selectedAt = FX01.matches[10].gameStartMs + 100;
const baseline: FocusBaseline = {
  metricId: "M01",
  value: 52,
  state: "observed",
  validObservationCount: 10,
  matchIds: FX01.matches.slice(0, 10).map((match) => match.matchId),
  capturedAtMs: selectedAt,
  scope,
  versions,
};

function focus() {
  return createFocus({
    id: "focus-1",
    learnerId: "learner-local-1",
    scope,
    topic: "Review your early farming",
    metricId: "M01",
    contentId: "SC01",
    contentVersion: "content-v1",
    selectedAtMs: selectedAt,
    baseline,
    versions,
    provenance: DEMO_PROVENANCE,
  });
}

function observed(matchId: string, value: number) {
  return { matchId, metricId: "M01", state: "observed" as const, value, version: "metrics-v1", provenance: DEMO_PROVENANCE };
}

describe("focus lifecycle and chronology", () => {
  it("starts active with one interval and preserves the baseline", () => {
    const record = focus();

    expect(record.state).toBe("active");
    expect(record.intervals).toEqual([{ startedAtMs: selectedAt }]);
    expect(record.baseline).toEqual(baseline);
  });

  it("counts only completed matching-scope games started in active intervals", () => {
    const record = focus();
    const paused = transitionFocus(record, "pause", selectedAt + 3_000);
    const resumed = transitionFocus(paused, "resume", selectedAt + 8_000);
    const matches = [
      makeMatch(1, { matchId: "before", gameStartMs: selectedAt - 1 }),
      makeMatch(2, { matchId: "active", gameStartMs: selectedAt + 1_000 }),
      makeMatch(3, { matchId: "paused", gameStartMs: selectedAt + 4_000 }),
      makeMatch(4, { matchId: "resumed", gameStartMs: selectedAt + 9_000 }),
      makeMatch(5, { matchId: "wrong-scope", gameStartMs: selectedAt + 10_000, queue: "flex" }),
      makeMatch(6, { matchId: "incomplete", gameStartMs: selectedAt + 11_000, timelineCompleteness: "partial" }),
    ];

    expect(matchesSinceFocusStart(resumed, matches, [
      observed("active", 55), observed("paused", 56), observed("resumed", 60), observed("wrong-scope", 61), observed("incomplete", 62),
    ]).map((match) => match.matchId)).toEqual(["active", "resumed"]);
  });

  it("ends, reviews, and never mutates the frozen baseline", () => {
    const record = focus();
    const ended = transitionFocus(record, "end", selectedAt + 20_000);
    const reviewed = transitionFocus(record, "review", selectedAt + 30_000);

    expect(ended.state).toBe("ended");
    expect(ended.endedAtMs).toBe(selectedAt + 20_000);
    expect(reviewed.state).toBe("review-needed");
    expect(ended.baseline).toEqual(baseline);
    expect(reviewed.baseline).toEqual(baseline);
  });

  it("flags a focus after a correction or version change", () => {
    const record = focus();

    expect(focusNeedsReview(record, FX01.matches, versions)).toBe(false);
    expect(focusNeedsReview(record, [{ ...FX01.matches[0], correctionRevision: 1 }], versions)).toBe(true);
    expect(versions.metrics).toBe("metrics-v1");
    expect(focusNeedsReview(record, FX01.matches, { ...versions, metrics: "metrics-v2" })).toBe(true);
  });
});
