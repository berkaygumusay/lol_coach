"use client";

import Image from "next/image";
import { useState } from "react";
import { eventTitle, objectiveLabel } from "@/src/domain/events";
import type { TimelineEvent } from "@/src/domain/types";

const COMMUNITY_DRAGON_ASSET_BASE = "https://raw.communitydragon.org/latest/game/assets/ux/minimap/icons";

export function dataDragonVersion(gameVersion?: string) {
  const patch = gameVersion?.match(/^(\d+\.\d+)/)?.[1];
  return patch ? `${patch}.1` : undefined;
}

function assetId(championId: string) {
  const clean = championId.trim();
  if (clean === "Nunu & Willump") return "Nunu";
  return clean.replace(/[^a-zA-Z0-9]/g, "");
}

export function ChampionPortrait({ championId, size = 56, version }: { championId: string; size?: number; version?: string }) {
  const [failed, setFailed] = useState(false);
  const label = championId.trim() || "?";
  const patch = dataDragonVersion(version);
  const src = patch && `https://ddragon.leagueoflegends.com/cdn/${patch}/img/champion/${assetId(label)}.png`;

  return (
    <span className="champion-portrait" aria-label={`${label} şampiyon görseli`} role="img" style={{ width: size, height: size }}>
      {failed || !src ? <span>{label}</span> : <Image src={src} alt="" width={size} height={size} onError={() => setFailed(true)} />}
    </span>
  );
}

function DragonAsset({ src, alt, fallback, size = 32, className }: { src?: string; alt: string; fallback: string; size?: number; className?: string }) {
  const [failed, setFailed] = useState(false);
  return <span className={`game-asset ${className ?? ""}`} {...(!src || failed ? { role: "img", "aria-label": alt } : {})} title={alt} style={{ width: size, height: size }}>
    {!src || failed ? <span>{fallback}</span> : <Image src={src} alt={alt} width={size} height={size} onError={() => setFailed(true)} />}
  </span>;
}

export function ProfileIcon({ iconId, version, playerName }: { iconId?: number; version?: string; playerName: string }) {
  const patch = dataDragonVersion(version);
  return <DragonAsset className="profile-icon" src={iconId !== undefined && patch ? `https://ddragon.leagueoflegends.com/cdn/${patch}/img/profileicon/${iconId}.png` : undefined} alt={`${playerName} profil simgesi`} fallback={playerName.slice(0, 1).toUpperCase()} size={64} />;
}

export function ItemIcon({ itemId, version }: { itemId: number; version?: string }) {
  const patch = dataDragonVersion(version);
  return <DragonAsset src={patch ? `https://ddragon.leagueoflegends.com/cdn/${patch}/img/item/${itemId}.png` : undefined} alt={`Eşya görseli ${itemId}`} fallback={String(itemId)} />;
}

const SPELL_ASSETS: Record<number, string> = {
  1: "SummonerBoost", 3: "SummonerExhaust", 4: "SummonerFlash", 6: "SummonerHaste", 7: "SummonerHeal",
  11: "SummonerSmite", 12: "SummonerTeleport", 13: "SummonerMana", 14: "SummonerDot", 21: "SummonerBarrier",
};

export function SummonerSpellIcon({ spellId, version }: { spellId: number; version?: string }) {
  const patch = dataDragonVersion(version);
  const asset = SPELL_ASSETS[spellId];
  return <DragonAsset src={patch && asset ? `https://ddragon.leagueoflegends.com/cdn/${patch}/img/spell/${asset}.png` : undefined} alt={`Büyü görseli ${spellId}`} fallback={String(spellId)} />;
}

const RUNE_ASSETS: Record<number, string> = {
  8005: "Precision/PressTheAttack/PressTheAttack", 8008: "Precision/LethalTempo/LethalTempoTemp", 8010: "Precision/Conqueror/Conqueror", 8021: "Precision/FleetFootwork/FleetFootwork",
  8112: "Domination/Electrocute/Electrocute", 8128: "Domination/DarkHarvest/DarkHarvest", 9923: "Domination/HailOfBlades/HailOfBlades",
  8214: "Sorcery/SummonAery/SummonAery", 8229: "Sorcery/ArcaneComet/ArcaneComet", 8230: "Sorcery/PhaseRush/StormraidersSurgeRuneIcon2", 8992: "Sorcery/DeathfireTouch/DEATHFIRE_TOUCH_KEYSTONE",
  8351: "Inspiration/GlacialAugment/GlacialAugment", 8360: "Inspiration/UnsealedSpellbook/UnsealedSpellbook", 8369: "Inspiration/FirstStrike/FirstStrike",
  8437: "Resolve/GraspOfTheUndying/GraspOfTheUndying", 8439: "Resolve/VeteranAftershock/VeteranAftershock", 8465: "Resolve/Guardian/Guardian",
};

export function PrimaryRuneIcon({ runeId }: { runeId: number }) {
  const asset = RUNE_ASSETS[runeId];
  return <DragonAsset src={asset ? `https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/${asset}.png` : undefined} alt={`Rün görseli ${runeId}`} fallback={String(runeId)} />;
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

export function EventIcon({ event, version }: { event: TimelineEvent; version?: string }) {
  const [failed, setFailed] = useState(false);
  if (event.type !== "major-objective") {
    if (event.itemId !== undefined) return <ItemIcon itemId={event.itemId} version={version} />;
    const title = eventTitle(event);
    return <span className="event-glyph-fallback" role="img" aria-label={title}>{title}</span>;
  }
  const objectiveType = event.objectiveType?.toLowerCase();
  const label = `${objectiveLabel(event.objectiveType)} görseli`;
  const src = `${COMMUNITY_DRAGON_ASSET_BASE}/${objectiveAsset(objectiveType)}`;
  return (
    failed ? <span className="event-glyph-fallback" role="img" aria-label={label}>{objectiveLabel(event.objectiveType)}</span> : <Image className="event-glyph" src={src} alt={label} width={32} height={32} unoptimized onError={() => setFailed(true)} />
  );
}
