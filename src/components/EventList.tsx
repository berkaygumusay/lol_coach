"use client";

import Image from "next/image";
import { useState } from "react";
import { ChampionPortrait, EventIcon } from "@/src/components/GameArt";
import { eventTitle, filterEvents, laneLabel, mapPositionPercent, objectiveLabel, towerTypeLabel } from "@/src/domain/events";
import type { EventFilter, TimelineEvent } from "@/src/domain/types";

const SUMMONERS_RIFT_MAP_SRC = "https://raw.communitydragon.org/11.19/game/assets/maps/info/map11/2dlevelminimap_srx_mountain.png";

function timeLabel(timestampSec: number) {
  return `${Math.floor(timestampSec / 60)}:${String(Math.floor(timestampSec % 60)).padStart(2, "0")}`;
}

function detailId(eventId: string) {
  return `event-detail-${eventId.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

function teamLabel(event: TimelineEvent, playerTeamId?: string) {
  if (!event.teamId) return "Takım bilgisi yok";
  if (event.teamId === "red") return "Rakip takım";
  if (event.teamId === "blue") return "Senin takımın";
  if (playerTeamId) return event.teamId === playerTeamId ? "Senin takımın" : "Rakip takım";
  return "Takım bilgisi yok";
}

function positionLabel(event: TimelineEvent) {
  if (!event.position) return undefined;
  const format = (value: number) => Math.round(value).toLocaleString("tr-TR");
  return `X: ${format(event.position.x)} · Y: ${format(event.position.y)}`;
}

function eventCopy(event: TimelineEvent, playerTeamId?: string) {
  if (event.type === "player-death") {
    const assists = event.assistingChampionIds?.length ? ` Destek: ${event.assistingChampionIds.join(", ")}.` : "";
    return {
      title: "Ölüm",
      detail: event.killerChampionId ? `${event.killerChampionId} tarafından düşürüldün.${assists}` : `Oyuncu bu anda savaş dışı kaldı.${assists}`,
    };
  }
  if (event.type === "major-objective") {
    const team = teamLabel(event, playerTeamId);
    return { title: eventTitle(event), detail: team === "Takım bilgisi yok" ? "Alan takım bilgisi bulunmuyor." : `${team} aldı.` };
  }
  return { title: "Desteklenen olay", detail: "Maç zaman çizelgesinde kaydedildi." };
}

function ChampionPair({ event, playerChampionId, version }: { event: TimelineEvent; playerChampionId?: string; version?: string }) {
  return (
    <div className="event-visual event-death-visual" aria-label="Katil ve kurban şampiyonları">
      {event.killerChampionId ? <ChampionPortrait championId={event.killerChampionId} size={40} version={version} /> : <span className="event-unknown">?</span>}
      <span className="event-arrow" aria-hidden="true">→</span>
      {event.victimChampionId ?? playerChampionId ? <ChampionPortrait championId={event.victimChampionId ?? playerChampionId ?? ""} size={40} version={version} /> : <span className="event-unknown">?</span>}
    </div>
  );
}

function AssistingChampions({ championIds, version }: { championIds: string[]; version?: string }) {
  if (championIds.length === 0) return null;
  return (
    <div className="event-assist-visual" aria-label="Destekleyen şampiyonlar">
      <span className="event-assist-label">Destek</span>
      {championIds.map((championId) => <ChampionPortrait key={championId} championId={championId} size={32} version={version} />)}
    </div>
  );
}

function EventMap({ event }: { event: TimelineEvent }) {
  const [mapFailed, setMapFailed] = useState(false);
  const marker = event.position ? mapPositionPercent(event.position) : undefined;
  return (
    <figure className="event-map">
      <figcaption className="event-map-heading">
        <strong>Harita konumu</strong>
        <small>{positionLabel(event) ?? "Konum verisi yok"}</small>
      </figcaption>
      <div className="event-map-stage">
        {mapFailed ? <span className="event-map-fallback" role="img" aria-label="LoL haritası">Sihirdar Vadisi haritası</span> : <Image className="event-map-image" src={SUMMONERS_RIFT_MAP_SRC} alt="LoL haritası" width={512} height={512} unoptimized onError={() => setMapFailed(true)} />}
        {marker ? (
          <span
            className="event-map-marker"
            role="img"
            aria-label="Seçili olay konumu"
            style={{ left: `${marker.left}%`, top: `${marker.top}%` }}
          />
        ) : <span className="event-map-empty">Bu olay için Riot konum verisi yok.</span>}
      </div>
      <small className="event-map-note">Seçili zaman notunun kaydedilen konumu</small>
    </figure>
  );
}

function EventDetail({ event, copy, playerTeamId, playerChampionId, version }: { event: TimelineEvent; copy: ReturnType<typeof eventCopy>; playerTeamId?: string; playerChampionId?: string; version?: string }) {
  const objective = objectiveLabel(event.objectiveType);
  const lane = laneLabel(event.laneType);
  const tower = towerTypeLabel(event.towerType);
  const position = positionLabel(event);
  return (
    <div id={detailId(event.eventId)} className="event-detail" role="region" aria-label={`${copy.title} ayrıntısı`}>
      <div className="event-detail-layout">
        <div className="event-detail-copy">
          <p className="event-detail-kicker">Olay ayrıntısı · {timeLabel(event.timestampSec)}</p>
          <div className="event-detail-visual">
            {event.type === "player-death" ? (
              <>
                <ChampionPair event={event} playerChampionId={playerChampionId} version={version} />
                <AssistingChampions championIds={event.assistingChampionIds ?? []} version={version} />
              </>
            ) : (
              <>
                <span className="event-icon"><EventIcon event={event} /></span>
                {event.killerChampionId && <ChampionPortrait championId={event.killerChampionId} size={44} version={version} />}
              </>
            )}
          </div>
          <strong>{copy.title}</strong>
          <p>{copy.detail}</p>
          <dl className="event-detail-facts">
            {event.type === "player-death" ? (
              <>
                <div><dt>Katil şampiyon</dt><dd>{event.killerChampionId ?? "Bilinmiyor"}</dd></div>
                <div><dt>Kurban şampiyon</dt><dd>{event.victimChampionId ?? playerChampionId ?? "Bilinmiyor"}</dd></div>
                {event.assistingChampionIds && event.assistingChampionIds.length > 0 && <div><dt>Destekleyenler</dt><dd>{event.assistingChampionIds.join(", ")}</dd></div>}
                {position && <div><dt>Harita konumu</dt><dd>{position}</dd></div>}
              </>
            ) : event.type === "major-objective" ? (
              <>
                <div><dt>Hedef</dt><dd>{objective}</dd></div>
                <div><dt>Alan takım</dt><dd>{teamLabel(event, playerTeamId)}</dd></div>
                {event.killerChampionId && <div><dt>Son vuruş</dt><dd>{event.killerChampionId}</dd></div>}
                {lane && <div><dt>Koridor</dt><dd>{lane}</dd></div>}
                {tower && <div><dt>Kule türü</dt><dd>{tower}</dd></div>}
                {position && <div><dt>Harita konumu</dt><dd>{position}</dd></div>}
              </>
            ) : (
              <>
                <div><dt>Olay türü</dt><dd>{copy.title}</dd></div>
                {position && <div><dt>Harita konumu</dt><dd>{position}</dd></div>}
              </>
            )}
          </dl>
          <small className="event-detail-note">Bu not, Riot zaman çizelgesinde desteklenen olaylardan oluşturuldu.</small>
        </div>
        <EventMap event={event} />
      </div>
    </div>
  );
}

export function EventList({ events, completeness, playerTeamId, playerChampionId, version, selectedEventId, onSelectedEventChange }: { events: TimelineEvent[]; completeness: string; playerTeamId?: string; playerChampionId?: string; version?: string; selectedEventId?: string; onSelectedEventChange?: (eventId?: string) => void }) {
  const [filter, setFilter] = useState<EventFilter>("all");
  const [internalSelectedEventId, setInternalSelectedEventId] = useState<string>();
  const selectedEvent = onSelectedEventChange ? selectedEventId : internalSelectedEventId;
  const selectEvent = onSelectedEventChange ?? setInternalSelectedEventId;
  const visible = filterEvents(events, filter);

  return (
    <section className="event-section" aria-labelledby="events-title">
      <div className="section-heading">
        <div><p className="card-kicker">Maç akışı</p><h2 id="events-title">Zaman notları</h2></div>
        <span className="state-label">{completeness === "complete" ? "Tam desteklenen kapsam" : "Kısmi kapsam"}</span>
      </div>
      <p className="timeline-intro">Bir zaman notunu seçerek o dakikadaki önemli olayı ve ilgili oyun görsellerini aç.</p>
      <div className="filter-row" role="group" aria-label="Olay filtreleri">
        <button type="button" aria-pressed={filter === "all"} className={filter === "all" ? "filter-active" : ""} onClick={() => setFilter("all")}>Tüm notlar ({filterEvents(events, "all").length})</button>
        <button type="button" aria-pressed={filter === "deaths"} className={filter === "deaths" ? "filter-active" : ""} onClick={() => setFilter("deaths")}>Ölümler ({filterEvents(events, "deaths").length})</button>
        <button type="button" aria-pressed={filter === "objectives"} className={filter === "objectives" ? "filter-active" : ""} onClick={() => setFilter("objectives")}>Hedefler ({filterEvents(events, "objectives").length})</button>
      </div>
      {completeness !== "complete" && <p className="limitation">Bu maçın olay ayrıntıları eksik. Listede görünmemesi bir olayın yaşanmadığını kanıtlamaz.</p>}
      <ul className="event-list">
        {visible.length === 0 ? <li className="empty-row">Bu türde desteklenen bir olay kaydedilmedi.</li> : visible.map((event) => {
          const copy = eventCopy(event, playerTeamId);
          const selected = selectedEvent === event.eventId;
          return (
            <li className={`event-row event-${event.type}`} key={event.eventId}>
              <button
                type="button"
                className="event-card"
                aria-expanded={selected}
                aria-controls={detailId(event.eventId)}
                aria-label={`Zaman notu ${timeLabel(event.timestampSec)}: ${copy.title}`}
                onClick={() => selectEvent(selected ? undefined : event.eventId)}
              >
                <time dateTime={`PT${Math.round(event.timestampSec)}S`}>{timeLabel(event.timestampSec)}</time>
                {event.type === "player-death" ? <ChampionPair event={event} playerChampionId={playerChampionId} version={version} /> : <span className="event-icon"><EventIcon event={event} /></span>}
                <span className="event-copy"><strong>{copy.title}</strong><small>{copy.detail}</small></span>
                <span className="event-open-label">{selected ? "Kapat" : "Aç"}</span>
              </button>
              {selected && <EventDetail event={event} copy={copy} playerTeamId={playerTeamId} playerChampionId={playerChampionId} version={version} />}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
