import { describe, expect, it } from "vitest";
import { FX01 } from "@/src/demo/fixtures";
import type { TimelineEvent } from "@/src/domain/types";
import { deduplicateEvents, eventTitle, filterEvents, mapPositionPercent, objectiveLabel, sortEvents } from "@/src/domain/events";

describe("supported event list", () => {
  it("gives every normalized timeline family a Turkish title and unknown events a neutral title", () => {
    const families: Array<[string, TimelineEvent["type"], string | undefined, string]> = [
      ["CHAMPION_KILL", "player-death", undefined, "Ölüm"],
      ["CHAMPION_KILL", "other", undefined, "Şampiyon çatışması"],
      ["CHAMPION_SPECIAL_KILL", "other", undefined, "Özel şampiyon olayı"],
      ["ELITE_MONSTER_KILL", "major-objective", "fire_dragon", "Cehennem Ejderhası"],
      ["BUILDING_KILL", "major-objective", "tower_building", "Kule · Orta koridor · Dış kule"],
      ["TURRET_PLATE_DESTROYED", "major-objective", "TURRET_PLATE_DESTROYED", "Kule · Orta koridor · Dış kule"],
      ["DRAGON_SOUL_GIVEN", "major-objective", "DRAGON_SOUL_GIVEN", "Ejder ruhu olayı"],
      ["ITEM_PURCHASED", "other", undefined, "Eşya satın alındı"],
      ["ITEM_SOLD", "other", undefined, "Eşya satıldı"],
      ["ITEM_DESTROYED", "other", undefined, "Eşya kullanıldı veya yok edildi"],
      ["ITEM_UNDO", "other", undefined, "Eşya işlemi geri alındı"],
      ["WARD_PLACED", "other", undefined, "Totem yerleştirildi"],
      ["WARD_KILL", "other", undefined, "Totem yok edildi"],
      ["LEVEL_UP", "other", undefined, "Seviye atlandı"],
      ["SKILL_LEVEL_UP", "other", undefined, "Yetenek geliştirildi"],
      ["GAME_END", "other", undefined, "Maç sona erdi"],
    ];

    for (const [sourceType, type, objectiveType, title] of families) {
      expect(eventTitle({ eventId: sourceType, timestampSec: 1, type, sourceType, objectiveType, laneType: "MID_LANE", towerType: "OUTER_TURRET", sourceOrder: 0, supported: true })).toBe(title);
    }
    expect(eventTitle({ eventId: "unknown", timestampSec: 1, type: "other", sourceType: "SAFE_UNKNOWN", sourceOrder: 0, supported: true })).toBe("Diğer zaman çizelgesi olayı");
  });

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
    expect(eventTitle({ eventId: "unknown", timestampSec: 12, type: "other", title: "SAFE_UNKNOWN", sourceType: "SAFE_UNKNOWN", sourceOrder: 0, supported: true })).toBe("Diğer zaman çizelgesi olayı");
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
