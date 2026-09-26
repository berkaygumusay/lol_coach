import { describe, expect, it } from "vitest";
import type { MetricObservation, ScopeKey } from "@/src/domain/types";
import {
  QUEUES,
  ROLES,
  parseQueue,
  parseRole,
  sameScope,
  scopeId,
} from "@/src/domain/scope";

describe("domain contracts", () => {
  it("exposes only the supported queues and roles", () => {
    expect(QUEUES).toEqual(["solo", "flex"]);
    expect(ROLES).toEqual(["top", "jungle", "mid", "bot", "support"]);
    expect(parseQueue("solo")).toBe("solo");
    expect(parseRole("support")).toBe("support");
    expect(() => parseQueue("aram")).toThrow();
    expect(() => parseRole("adc")).toThrow();
  });

  it("builds scope identity from durable dimensions only", () => {
    const scope: ScopeKey = {
      playerId: "puuid-1",
      routingContext: "europe",
      queue: "solo",
      role: "mid",
    };
    const same: ScopeKey = { ...scope };
    const otherQueue: ScopeKey = { ...scope, queue: "flex" };

    expect(scopeId(scope)).toBe("puuid-1::europe::solo::mid::all");
    expect(scopeId({ ...scope, championId: "Ahri" })).toBe("puuid-1::europe::solo::mid::ahri");
    expect(sameScope(scope, same)).toBe(true);
    expect(sameScope(scope, otherQueue)).toBe(false);
  });

  it("requires explicit state when a metric has no value", () => {
    const missing: MetricObservation<number> = {
      matchId: "A01",
      metricId: "M01",
      state: "source-unavailable",
      reason: "Timeline request failed",
      version: "metric-v1",
      provenance: {
        mode: "demo",
        source: "synthetic-demo",
        snapshotId: "fixture",
        configurationVersion: "demo-v1",
      },
    };

    expect(missing.value).toBeUndefined();
    expect(missing.state).toBe("source-unavailable");
  });
});
