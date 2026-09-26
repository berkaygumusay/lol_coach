import { describe, expect, it } from "vitest";
import { FX01, DEMO_PLAYER, DEMO_PROVENANCE } from "@/src/demo/fixtures";
import type { AnalysisSnapshot, ScopeKey } from "@/src/domain/types";
import { buildAnalysis, buildMatchReview } from "@/src/domain/analysis";

const scope: ScopeKey = { playerId: "demo-puuid-1", routingContext: "europe", queue: "solo", role: "mid" };
const snapshot: AnalysisSnapshot = {
  snapshotId: "analysis-test",
  asOfMs: Date.UTC(2026, 1, 1),
  scope,
  player: DEMO_PLAYER,
  matches: FX01.matches,
  completeness: "complete",
  versions: { normalizer: "normalizer-v1", metrics: "metrics-v2", rules: "rules-v1", content: "content-v1" },
  provenance: DEMO_PROVENANCE,
};

describe("analysis view composition", () => {
  it("exposes coverage and descriptive metrics from the selected scope", () => {
    const view = buildAnalysis(snapshot, { mode: "demo", synthetic: true, anchorMaxAgeSec: 30 });

    expect(view.scope).toEqual(scope);
    expect(view.coverage.currentCount).toBe(10);
    expect(view.coverage.previousCount).toBe(10);
    expect(view.provenance.mode).toBe("demo");
    expect(view.versions.metrics).toBe("metrics-v2");
    expect(view.findings.length).toBeLessThanOrEqual(3);
  });

  it("labels descriptive lane-farm findings as lane/minion CS", () => {
    const finding = buildAnalysis(snapshot, { mode: "live", anchorMaxAgeSec: 30 }).findings.find((item) => item.id === "AR07:descriptive-farm");

    expect(finding?.title).toContain("koridor/minyon CS");
    expect(finding?.observation).toContain("koridor/minyon CS");
  });

  it("builds an older match review with only preceding references", () => {
    const view = buildMatchReview(snapshot, "A15", { mode: "demo", synthetic: true, anchorMaxAgeSec: 30 });

    expect(view.match.matchId).toBe("A15");
    expect(view.referenceMatchIds).not.toContain("A15");
    expect(view.referenceMatchIds).not.toContain("A16");
    expect(view.referenceMatchIds).not.toContain("A21");
  });

  it("keeps the selected champion in the analysis scope and windows", () => {
    const championScope: ScopeKey = { ...scope, championId: "Ahri" };
    const view = buildAnalysis({ ...snapshot, scope: championScope }, { mode: "demo", synthetic: true, anchorMaxAgeSec: 30 });

    expect(view.scope.championId).toBe("Ahri");
    expect(view.recentMatches.every((match) => match.championId.toLowerCase() === "ahri")).toBe(true);
  });
});
