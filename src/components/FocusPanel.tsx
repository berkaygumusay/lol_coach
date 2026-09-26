"use client";

import Link from "next/link";
import type { FocusOption, StudyCard as StudyCardData } from "@/src/domain/registry";
import type { FocusRecord, Queue, Role } from "@/src/domain/types";
import { StudyCard } from "@/src/components/StudyCard";
import { pageQuery, type DesignVariant } from "@/src/presentation/design";

type FocusPanelProps = {
  queue: Queue;
  role: Role;
  championId?: string;
  mode?: "demo" | "live";
  riotId?: string;
  server?: string;
  design: DesignVariant;
  options: FocusOption[];
  selectedOption?: FocusOption;
  selectedCard?: StudyCardData;
  activeFocus?: FocusRecord;
  onStart: (option: FocusOption) => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onReset: () => void;
};

export function FocusPanel({ queue, role, championId, mode = "demo", riotId, server, design, options, selectedOption, selectedCard, activeFocus, onStart, onPause, onResume, onEnd, onReset }: FocusPanelProps) {
  return (
    <section className="focus-panel" aria-labelledby="focus-title">
      <div className="section-heading"><div><p className="card-kicker">Tek seferde bir seçim</p><h2 id="focus-title">Odak takibi</h2></div><span className="state-label">Bu tarayıcıya özel</span></div>
      {activeFocus ? <div className="active-focus-line"><div><strong>{activeFocus.topic}</strong><span>{activeFocus.state === "active" ? "Takip aktif" : activeFocus.state === "paused" ? "Takip duraklatıldı" : "İnceleme gerekli"}</span></div><div className="focus-actions">{activeFocus.state === "active" && <button type="button" onClick={onPause}>Takibi duraklat</button>}{activeFocus.state === "paused" && <button type="button" onClick={onResume}>Takibe devam et</button>}{activeFocus.state !== "ended" && <button type="button" onClick={onEnd}>Odağı bitir</button>}</div></div> : <p className="empty-copy">Aktif bir odak yok. Kartı okumak takip başlatmaz.</p>}
      {selectedOption && selectedCard ? <div className="focus-selection"><StudyCard card={selectedCard} generic={selectedOption.generic} /><div className="selection-summary"><p><strong>{selectedOption.generic ? "Genel çalışma seçeneği" : "Demo kural önerisi"}</strong></p><p>{selectedOption.reason}</p><button type="button" className="primary-button" onClick={() => onStart(selectedOption)}>Bu odağı takip etmeye başla</button></div></div> : <div className="study-options">{options.map((option) => { const params = new URLSearchParams({ queue, role, study: option.contentId }); if (championId?.trim()) params.set("champion", championId.trim()); if (mode === "live" && riotId && server) { params.set("mode", "live"); params.set("riotId", riotId); params.set("server", server); } return <Link key={option.id} href={`/progress?${pageQuery(params.toString(), design)}`} className="study-option"><strong>{option.title}</strong><span>{option.generic ? "Genel çalışma seçeneği" : "Demo kural önerisi"}</span><small>Çalışma kartını seçmeden önce aç.</small></Link>; })}</div>}
      <button type="button" className="quiet-button reset-button" onClick={onReset}>Yerel odak geçmişini sıfırla</button>
    </section>
  );
}
