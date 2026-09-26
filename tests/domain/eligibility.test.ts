import { describe, expect, it } from "vitest";
import { FX01, FX02, FX03, FX06, FX09, makeMatch } from "@/src/demo/fixtures";
import type { AnalysisSnapshot, ScopeKey } from "@/src/domain/types";
import { buildWindows, historicalReference, normalizeEligibleMatches } from "@/src/domain/eligibility";

const scope: ScopeKey = {
  playerId: "demo-puuid-1",
  routingContext: "europe",
  queue: "solo",
  role: "mid",
};

function snapshot(matches: AnalysisSnapshot["matches"], selectedScope = scope, completeness: AnalysisSnapshot["completeness"] = "complete"): AnalysisSnapshot {
  return {
    snapshotId: "test-snapshot",
    asOfMs: Date.UTC(2026, 1, 1),
    scope: selectedScope,
    player: {
      playerId: selectedScope.playerId,
      gameName: "Mira",
      tagLine: "DEMO",
      server: "TR1",
      routingContext: selectedScope.routingContext,
    },
    matches,
    completeness,
    versions: { normalizer: "normalizer-v1", metrics: "metrics-v1", rules: "rules-v1", content: "content-v1" },
    provenance: FX01.provenance,
  };
}

describe("eligible history and rolling windows", () => {
  it("splits twenty scoped matches into disjoint current and previous groups", () => {
    const history = normalizeEligibleMatches(snapshot(FX01.matches));
    const windows = buildWindows(history, scope);

    expect(windows.current.map((match) => match.matchId).sort()).toEqual(FX01.expected.currentIds);
    expect(windows.previous.map((match) => match.matchId).sort()).toEqual(FX01.expected.previousIds);
    expect(windows.current.map((match) => match.matchId).filter((id) => windows.previous.some((match) => match.matchId === id))).toEqual([]);
    expect(windows.asOfMs).toBe(Date.UTC(2026, 1, 1));
  });

  it("advances both groups when the twenty-first match arrives", () => {
    const history = normalizeEligibleMatches(snapshot(FX02.matches));
    const windows = buildWindows(history, scope);

    expect(windows.current.map((match) => match.matchId).sort()).toEqual(FX02.expected.currentIds);
    expect(windows.previous.map((match) => match.matchId).sort()).toEqual(FX02.expected.previousIds);
  });

  it("isolates mixed queues and roles instead of filling gaps across scopes", () => {
    const soloMid: ScopeKey = { ...scope, role: "mid" };
    const flexSupport: ScopeKey = { ...scope, queue: "flex", role: "support" };
    const soloMidSnapshot = snapshot(FX03.matches, soloMid);
    const flexSupportSnapshot = snapshot(FX03.matches, flexSupport);

    expect(normalizeEligibleMatches(soloMidSnapshot).matches.every((match) => match.queue === "solo" && match.participant.role === "mid")).toBe(true);
    expect(normalizeEligibleMatches(flexSupportSnapshot).matches.every((match) => match.queue === "flex" && match.participant.role === "support")).toBe(true);
  });

  it("isolates a champion filter instead of mixing champions into the window", () => {
    const championScope: ScopeKey = { ...scope, championId: "ahri" };
    const history = normalizeEligibleMatches(snapshot([
      makeMatch(1, { championId: "Ahri" }),
      makeMatch(2, { championId: "Garen" }),
      makeMatch(3, { championId: "AHRI" }),
    ], championScope));

    expect(history.matches.map((match) => match.championId)).toEqual(["AHRI", "Ahri"]);
    expect(buildWindows(history, championScope).current.map((match) => match.championId)).toEqual(["AHRI", "Ahri"]);
  });

  it("withholds an unqualified latest-ten claim when discovery is unresolved", () => {
    const history = normalizeEligibleMatches(snapshot(FX06.matches, scope, "unresolved"));
    const windows = buildWindows(history, scope);

    expect(history.discovery).toBe("unresolved");
    expect(windows.discovery).toBe("unresolved");
  });

  it("deduplicates source responses and rejects structural ineligibility", () => {
    const malformed = makeMatch(30, { matchId: "bad", status: "uncertain" });
    const history = normalizeEligibleMatches(snapshot([...FX09.matches, malformed]));
    const ids = history.matches.map((match) => match.matchId);

    expect(ids.filter((id) => id === "A01")).toHaveLength(1);
    expect(ids).not.toContain("bad");
    expect(history.excluded).toContainEqual({ matchId: "bad", reason: "uncertain-match-status" });
  });

  it("uses game-start order and a stable match-id tie-break", () => {
    const first = makeMatch(1, { matchId: "TIE-B", gameStartMs: 10_000 });
    const second = makeMatch(2, { matchId: "TIE-A", gameStartMs: 10_000 });
    const history = normalizeEligibleMatches(snapshot([first, second]));

    expect(history.matches.map((match) => match.matchId)).toEqual(["TIE-A", "TIE-B"]);
  });

  it("uses only matches preceding a reviewed match as historical reference", () => {
    const history = normalizeEligibleMatches(snapshot(FX02.matches));
    const reference = historicalReference(history, "A15");

    expect(reference).toHaveLength(10);
    expect(reference.map((match) => match.matchId)).not.toContain("A15");
    expect(reference.map((match) => match.matchId)).not.toContain("A16");
    expect(reference.map((match) => match.matchId)).not.toContain("A21");
  });
});
