import { describe, expect, it } from "vitest";
import { FX01, FX07, FX08, FX14, makeMatch } from "@/src/demo/fixtures";
import { earlyDeathObservation, earlyFarmObservation, earlyGoldObservation, killParticipation, damageShare, mad, median, percentagePointChange, summarizeNumeric } from "@/src/domain/metrics";

describe("deterministic metric calculations", () => {
  it("calculates the known median and MAD example without rounding inputs", () => {
    const previous = FX14.expected.previousFarm as number[];
    const current = FX14.expected.currentFarm as number[];

    expect(median(previous)).toBe(52);
    expect(median(current)).toBe(58);
    expect(mad(previous)).toBe(2);
    expect(mad(current)).toBe(2.5);
    expect(summarizeNumeric(current).value).toBe(58);
  });

  it("selects an exact or approved earlier frame and rejects later-only data", () => {
    const exact = earlyFarmObservation(FX01.matches[0], { maxAgeSec: 30 });
    const earlier = earlyFarmObservation({
      ...FX01.matches[0],
      frames: FX01.matches[0].frames.filter((frame) => frame.timestampSec !== 600),
    }, { maxAgeSec: 120 });
    const laterOnly = earlyFarmObservation({
      ...FX01.matches[0],
      frames: FX01.matches[0].frames.filter((frame) => frame.timestampSec === 660),
    }, { maxAgeSec: 120 });

    expect(exact.state).toBe("observed");
    expect(exact.sampleTimeSec).toBe(600);
    expect(earlier.state).toBe("observed");
    expect(earlier.sampleTimeSec).toBe(540);
    expect(laterOnly.state).toBe("source-unavailable");
  });

  it("keeps a missing anchor metric unavailable without changing match membership", () => {
    const missing = earlyFarmObservation({ ...FX01.matches[0], frames: [] }, { maxAgeSec: 30 });

    expect(missing.state).toBe("source-unavailable");
    expect(missing.value).toBeUndefined();
  });

  it("uses lane CS alone for non-jungle early farm when both CS components are present", () => {
    const match = {
      ...FX01.matches[0],
      participant: { ...FX01.matches[0].participant, role: "mid" as const },
      frames: FX01.matches[0].frames.map((frame) => frame.timestampSec === 600
        ? { ...frame, values: { ...frame.values, cs: 35, laneCs: 22, jungleCs: 13 } }
        : frame),
    };

    expect(earlyFarmObservation(match, { maxAgeSec: 30 })).toMatchObject({ state: "observed", value: 22, version: "metrics-v2" });
  });

  it("classifies only deaths strictly before 600 seconds", () => {
    const result = earlyDeathObservation(FX07.matches[0]);

    expect(result.state).toBe("observed");
    expect(result.value).toBe(true);
    expect(result.reason).toContain("599.999");
  });

  it("does not turn missing event coverage into an observed negative", () => {
    const unavailable = earlyDeathObservation({ ...FX01.matches[0], events: [], timelineCompleteness: "partial" });
    const short = earlyDeathObservation({ ...FX01.matches[0], gameEndMs: FX01.matches[0].gameStartMs + 599_999 });

    expect(unavailable.state).toBe("source-unavailable");
    expect(unavailable.value).toBeUndefined();
    expect(short.state).toBe("not-applicable");
  });

  it("returns not-applicable for zero denominators", () => {
    const match = FX08.matches[0];

    expect(killParticipation(match).state).toBe("not-applicable");
    expect(damageShare(match).state).toBe("not-applicable");
  });

  it("aggregates per-match ratios and preserves variable denominators", () => {
    const values = [0.2, 0.4, 0.8];

    expect(summarizeNumeric(values).value).toBe(0.4);
    expect(percentagePointChange(0.3, 0.6)).toBe(30);
  });

  it("uses timeline total gold rather than unspent gold", () => {
    const observation = earlyGoldObservation(makeMatch(1), { maxAgeSec: 30 });

    expect(observation.metricId).toBe("M02.total-gold");
    expect(observation.value).toBe(3_225);
  });
});
