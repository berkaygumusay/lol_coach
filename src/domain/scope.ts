import type { Queue, Role, ScopeKey } from "@/src/domain/types";

export const QUEUES = ["solo", "flex"] as const satisfies readonly Queue[];
export const ROLES = ["top", "jungle", "mid", "bot", "support"] as const satisfies readonly Role[];
export const SERVERS = ["BR1", "EUN1", "EUW1", "JP1", "KR", "LA1", "LA2", "NA1", "OC1", "PH2", "RU", "SG2", "TH2", "TR1", "TW2", "VN2"] as const;

export function parseQueue(value: unknown): Queue {
  if (value === "solo" || value === "flex") return value;
  throw new Error(`Desteklenmeyen kuyruk: ${String(value)}`);
}

export function parseRole(value: unknown): Role {
  if (value === "top" || value === "jungle" || value === "mid" || value === "bot" || value === "support") {
    return value;
  }
  throw new Error(`Desteklenmeyen rol: ${String(value)}`);
}

export function scopeId(scope: ScopeKey): string {
  return [scope.playerId, scope.routingContext, scope.queue, scope.role, scope.championId?.toLowerCase() ?? "all"].join("::");
}

export function sameScope(left: ScopeKey, right: ScopeKey): boolean {
  return scopeId(left) === scopeId(right);
}

export function queueLabel(queue: Queue): string {
  return queue === "solo" ? "Dereceli Solo/Duo" : "Dereceli Flex";
}

export function roleLabel(role: Role): string {
  return { top: "Üst", jungle: "Orman", mid: "Orta", bot: "Alt", support: "Destek" }[role];
}
