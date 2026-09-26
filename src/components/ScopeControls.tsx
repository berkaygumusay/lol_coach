"use client";

import { QUEUES, ROLES, queueLabel, roleLabel } from "@/src/domain/scope";
import type { Queue, Role } from "@/src/domain/types";
import { useState } from "react";

type ScopeControlsProps = {
  queue: Queue;
  role: Role;
  championId?: string;
  onQueueChange: (queue: Queue) => void;
  onRoleChange: (role: Role) => void;
  onChampionChange?: (championId: string) => void;
};

export function ScopeControls({ queue, role, championId = "", onQueueChange, onRoleChange, onChampionChange }: ScopeControlsProps) {
  const [draftChampion, setDraftChampion] = useState(championId);

  return (
    <div className="scope-controls" aria-label="Analiz kapsamı">
      <label>
        Kuyruk
        <select aria-label="Kuyruk" value={queue} onChange={(event) => onQueueChange(event.target.value as Queue)}>
          {QUEUES.map((option) => <option key={option} value={option}>{queueLabel(option)}</option>)}
        </select>
      </label>
      <label>
        Rol
        <select aria-label="Rol" value={role} onChange={(event) => onRoleChange(event.target.value as Role)}>
          {ROLES.map((option) => <option key={option} value={option}>{roleLabel(option)}</option>)}
        </select>
      </label>
      {onChampionChange && <label className="champion-control">
        Şampiyon
        <input key={championId} aria-label="Şampiyon (opsiyonel)" placeholder="Tümü · örn. Ahri" value={draftChampion} onChange={(event) => setDraftChampion(event.target.value)} onBlur={() => onChampionChange(draftChampion.trim())} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onChampionChange(draftChampion.trim()); } }} />
      </label>}
    </div>
  );
}
