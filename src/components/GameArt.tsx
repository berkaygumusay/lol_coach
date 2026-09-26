"use client";

import Image from "next/image";
import { useState } from "react";
import { objectiveLabel } from "@/src/domain/events";
import type { TimelineEvent } from "@/src/domain/types";

const DATA_DRAGON_VERSION = "16.18.1";
const COMMUNITY_DRAGON_ASSET_BASE = "https://raw.communitydragon.org/latest/game/assets/ux/minimap/icons";

function assetId(championId: string) {
  const clean = championId.trim();
  if (clean === "Nunu & Willump") return "Nunu";
  return clean.replace(/[^a-zA-Z0-9]/g, "");
}

export function ChampionPortrait({ championId, size = 56 }: { championId: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const label = championId.trim() || "?";
  const src = `https://ddragon.leagueoflegends.com/cdn/${DATA_DRAGON_VERSION}/img/champion/${assetId(label)}.png`;

  return (
    <span className="champion-portrait" style={{ width: size, height: size }}>
      {failed ? <span aria-hidden="true">{label.slice(0, 2).toUpperCase()}</span> : <Image src={src} alt={`${label} şampiyon görseli`} width={size} height={size} onError={() => setFailed(true)} />}
    </span>
  );
}

type SummaryIconKind = "result" | "duration" | "score" | "early";

export function SummaryIcon({ kind, outcome }: { kind: SummaryIconKind; outcome?: "win" | "loss" }) {
  const label = kind === "result" ? "Maç sonucu görseli" : kind === "duration" ? "Maç süresi görseli" : kind === "score" ? "Skor görseli" : "Erken oyun görseli";
  const className = `summary-icon summary-icon-${kind}${outcome ? ` summary-icon-${outcome}` : ""}`;
  return (
    <svg className={className} viewBox="0 0 24 24" role="img" aria-label={label} focusable="false">
      {kind === "result" && <><path d="M7 4h10v3.5A5 5 0 0 1 12 12a5 5 0 0 1-5-4.5V4Z" /><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 12v4M8.5 20h7M10 16h4" /></>}
      {kind === "duration" && <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>}
      {kind === "score" && <><path d="m8 4-3 8 3 8M16 4l3 8-3 8M13.5 5 10.5 19" /></>}
      {kind === "early" && <><path d="M4 18h16M6 15l3-4 3 2 5-7" /><path d="M14 6h3v3" /></>}
    </svg>
  );
}

function objectiveAsset(objectiveType?: string) {
  const key = objectiveType?.toLowerCase() ?? "";
  if (key.includes("chemtech")) return "dragon_chemtech.png";
  if (key.includes("cloud") || key.includes("air")) return "dragon_cloud.png";
  if (key.includes("elder")) return "dragon_elder.png";
  if (key.includes("hextech")) return "dragon_hextech.png";
  if (key.includes("infernal") || key.includes("fire")) return "dragon_infernal.png";
  if (key.includes("mountain") || key.includes("earth")) return "dragon_mountain.png";
  if (key.includes("ocean") || key.includes("water")) return "dragon_ocean.png";
  if (key.includes("dragon")) return "dragon.png";
  if (key.includes("baron")) return "baron.png";
  if (key.includes("herald")) return "riftherald.png";
  if (key.includes("grub") || key.includes("horde")) return "grub.png";
  if (key.includes("turret") || key.includes("tower")) return "icon_ui_tower_minimap.png";
  if (key.includes("inhibitor")) return "inhibitor.png";
  if (key.includes("nexus")) return "nexus.png";
  return "camp.png";
}

export function EventIcon({ event }: { event: TimelineEvent }) {
  const objectiveType = event.objectiveType?.toLowerCase();
  const label = event.type === "player-death" ? "Ölüm görseli" : `${objectiveLabel(event.objectiveType)} görseli`;
  const src = `${COMMUNITY_DRAGON_ASSET_BASE}/${objectiveAsset(objectiveType)}`;
  return (
    <Image className="event-glyph" src={src} alt={label} width={32} height={32} unoptimized />
  );
}
