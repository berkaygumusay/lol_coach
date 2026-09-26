import type { EventFilter, TimelineEvent, TimelinePosition } from "@/src/domain/types";

const SUMMONERS_RIFT_COORDINATE_MAX = 15_000;
const EVENT_TITLES: Record<string, string> = {
  CHAMPION_KILL: "Şampiyon çatışması",
  CHAMPION_SPECIAL_KILL: "Özel şampiyon olayı",
  ELITE_MONSTER_KILL: "Epik canavar olayı",
  BUILDING_KILL: "Yapı olayı",
  TURRET_PLATE_DESTROYED: "Kule plakası olayı",
  DRAGON_SOUL_GIVEN: "Ejder ruhu olayı",
  ITEM_PURCHASED: "Eşya satın alındı",
  ITEM_SOLD: "Eşya satıldı",
  ITEM_DESTROYED: "Eşya kullanıldı veya yok edildi",
  ITEM_UNDO: "Eşya işlemi geri alındı",
  WARD_PLACED: "Totem yerleştirildi",
  WARD_KILL: "Totem yok edildi",
  LEVEL_UP: "Seviye atlandı",
  SKILL_LEVEL_UP: "Yetenek geliştirildi",
  GAME_END: "Maç sona erdi",
};

export function objectiveLabel(objectiveType?: string): string {
  const key = objectiveType?.toLowerCase().replace(/[\s-]+/g, "_") ?? "";
  if (key.includes("chemtech")) return "Kimyasal Ejderha";
  if (key.includes("cloud") || key.includes("air")) return "Bulut Ejderhası";
  if (key.includes("elder")) return "Kadim Ejderha";
  if (key.includes("hextech")) return "Hextech Ejderhası";
  if (key.includes("infernal") || key.includes("fire")) return "Cehennem Ejderhası";
  if (key.includes("mountain") || key.includes("earth")) return "Dağ Ejderhası";
  if (key.includes("ocean") || key.includes("water")) return "Okyanus Ejderhası";
  if (key.includes("dragon")) return "Ejderha";
  if (key.includes("baron")) return "Baron Nashor";
  if (key.includes("herald")) return "Vadinin Alameti";
  if (key.includes("grub") || key.includes("horde")) return "Void Grubu";
  if (key.includes("turret") || key.includes("tower")) return "Kule";
  if (key.includes("inhibitor")) return "İnhibitör";
  if (key.includes("nexus")) return "Nexus";
  return "Büyük hedef";
}

export function laneLabel(laneType?: string): string | undefined {
  const key = laneType?.toLowerCase() ?? "";
  if (key.includes("top")) return "Üst koridor";
  if (key.includes("mid") || key.includes("middle")) return "Orta koridor";
  if (key.includes("bot") || key.includes("bottom")) return "Alt koridor";
  return undefined;
}

export function towerTypeLabel(towerType?: string): string | undefined {
  const key = towerType?.toLowerCase() ?? "";
  if (key.includes("outer")) return "Dış kule";
  if (key.includes("inner")) return "İç kule";
  if (key.includes("base")) return "Üs kulesi";
  if (key.includes("nexus")) return "Nexus kulesi";
  return undefined;
}

export function eventTitle(event: TimelineEvent): string {
  if (event.type === "player-death") return "Ölüm";
  if (event.sourceType === "DRAGON_SOUL_GIVEN") return EVENT_TITLES.DRAGON_SOUL_GIVEN;
  if (event.type !== "major-objective") return EVENT_TITLES[event.sourceType ?? ""] ?? "Diğer zaman çizelgesi olayı";

  const label = objectiveLabel(event.objectiveType);
  const lane = laneLabel(event.laneType);
  const tower = towerTypeLabel(event.towerType);
  if (label === "Kule" && (lane || tower)) return [label, lane, tower].filter(Boolean).join(" · ");
  if ((label === "İnhibitör" || label === "Nexus") && lane) return [label, lane].join(" · ");
  return label;
}

export function mapPositionPercent(position: TimelinePosition) {
  const percent = (value: number) => Math.min(100, Math.max(0, (value / SUMMONERS_RIFT_COORDINATE_MAX) * 100));
  return {
    left: Number(percent(position.x).toFixed(3)),
    top: Number(percent(SUMMONERS_RIFT_COORDINATE_MAX - position.y).toFixed(3)),
  };
}

function eventKey(event: TimelineEvent): string {
  return event.eventId || [event.timestampSec, event.type, event.participantId, event.teamId, event.objectiveType].join("|");
}

export function sortEvents(events: TimelineEvent[]): TimelineEvent[] {
  return [...events].sort((left, right) => left.timestampSec - right.timestampSec || left.sourceOrder - right.sourceOrder);
}

export function deduplicateEvents(events: TimelineEvent[]): TimelineEvent[] {
  const seen = new Set<string>();
  return sortEvents(events).filter((event) => {
    const key = eventKey(event);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function filterEvents(events: TimelineEvent[], filter: EventFilter): TimelineEvent[] {
  const supported = deduplicateEvents(events).filter((event) => event.supported);
  if (filter === "deaths") return supported.filter((event) => event.type === "player-death");
  if (filter === "objectives") return supported.filter((event) => event.type === "major-objective");
  return supported;
}
