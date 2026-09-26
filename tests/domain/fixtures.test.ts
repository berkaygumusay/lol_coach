import { describe, expect, it } from "vitest";
import {
  FIXTURE_IDS,
  FIXTURES,
  FX01,
  FX02,
  FX03,
  FX09,
} from "@/src/demo/fixtures";

describe("synthetic fixture library", () => {
  it("contains the complete FX01-FX15 catalog", () => {
    expect(FIXTURE_IDS).toHaveLength(15);
    expect(Object.keys(FIXTURES)).toEqual(FIXTURE_IDS);
  });

  it("keeps the twenty-match window fixtures deterministic", () => {
    expect(FX01.matches).toHaveLength(20);
    expect(FX01.expected.currentIds).toEqual(
      Array.from({ length: 10 }, (_, index) => `A${String(index + 11).padStart(2, "0")}`),
    );
    expect(FX01.expected.previousIds).toEqual(
      Array.from({ length: 10 }, (_, index) => `A${String(index + 1).padStart(2, "0")}`),
    );
    expect(FX02.matches).toHaveLength(21);
    expect(FX02.expected.currentIds?.at(-1)).toBe("A21");
    expect(FX02.expected.previousIds?.at(-1)).toBe("A11");
  });

  it("includes both queues and all five roles in mixed scope data", () => {
    const queues = new Set(FX03.matches.map((match) => match.queue));
    const roles = new Set(FX03.matches.map((match) => match.participant.role));

    expect(queues).toEqual(new Set(["solo", "flex"]));
    expect(roles).toEqual(new Set(["top", "jungle", "mid", "bot", "support"]));
  });

  it("can represent duplicate source responses without changing fixture identity", () => {
    expect(FX09.matches.some((match, index) =>
      FX09.matches.slice(index + 1).some((other) => other.matchId === match.matchId),
    )).toBe(true);
    expect(FX09.provenance.mode).toBe("demo");
  });
});
