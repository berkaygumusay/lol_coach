import { describe, expect, it } from "vitest";
import { FX01 } from "@/src/demo/fixtures";
import type { TimelineEvent } from "@/src/domain/types";
import { deduplicateEvents, eventTitle, filterEvents, mapPositionPercent, objectiveLabel, sortEvents } from "@/src/domain/events";

describe("supported event list", () => {
  it("deduplicates retries and keeps an ordered event list", () => {
    const events: TimelineEvent[] = [
      { eventId: "death-1", timestampSec: 600, type: "player-death", sourceOrder: 2, supported: true },
      { eventId: "objective-1", timestampSec: 600, type: "major-objective", sourceOrder: 1, supported: true },
      { eventId: "death-1", timestampSec: 600, type: "player-death", sourceOrder: 2, supported: true },
    ];

    expect(deduplicateEvents(events)).toHaveLength(2);
    expect(sortEvents(events).map((event) => event.eventId)).toEqual(["objective-1", "death-1", "death-1"]);
  });

  it("supports the three requested filters", () => {
    const events = FX01.matches[0].events;

    expect(filterEvents(events, "all").length).toBe(events.length);
    expect(filterEvents(events, "deaths").every((event) => event.type === "player-death")).toBe(true);
    expect(filterEvents(events, "objectives").every((event) => event.type === "major-objective")).toBe(true);
  });

  it("does not invent unsupported events or attribution", () => {
    const events: TimelineEvent[] = [{ eventId: "unknown", timestampSec: 10, type: "other", sourceOrder: 0, supported: false }];

    expect(filterEvents(events, "all")).toEqual([]);
  });

  it("shows safe source titles for retained unknown events", () => {
    expect(eventTitle({ eventId: "unknown", timestampSec: 12, type: "other", title: "SAFE_UNKNOWN", sourceOrder: 0, supported: true })).toBe("SAFE_UNKNOWN");
  });

  it("names Riot objective variants instead of using a generic label", () => {
    expect(objectiveLabel("BARON_NASHOR")).toBe("Baron Nashor");
    expect(objectiveLabel("TOWER_BUILDING")).toBe("Kule");
    expect(objectiveLabel("HORDE")).toBe("Void Grubu");
    expect(objectiveLabel("FIRE_DRAGON")).toBe("Cehennem Ejderhası");
    expect(objectiveLabel("RIFTHERALD")).toBe("Vadinin Alameti");
  });

  it("describes a tower with its concrete lane and tower type", () => {
    expect(eventTitle({
      eventId: "tower-1",
      timestampSec: 900,
      type: "major-objective",
      objectiveType: "tower_building",
      laneType: "mid_lane",
      towerType: "outer_turret",
      sourceOrder: 1,
      supported: true,
    })).toBe("Kule · Orta koridor · Dış kule");
  });

  it("projects Riot map coordinates onto the minimap and clamps the edges", () => {
    expect(mapPositionPercent({ x: 5_000, y: 5_000 })).toEqual({ left: 33.333, top: 66.667 });
    expect(mapPositionPercent({ x: -1, y: 15_001 })).toEqual({ left: 0, top: 0 });
  });
});
