"use client";

import Link from "next/link";
import { CoverageSummary } from "@/src/components/CoverageSummary";
import { DesignSwitcher } from "@/src/components/DesignSwitcher";
import { EvidencePanel } from "@/src/components/EvidencePanel";
import { EventList } from "@/src/components/EventList";
import { FindingCard } from "@/src/components/FindingCard";
import { FocusPanel } from "@/src/components/FocusPanel";
import { ChampionPortrait, SummaryIcon } from "@/src/components/GameArt";
import { MatchList } from "@/src/components/MatchList";
import { ScopeControls } from "@/src/components/ScopeControls";
import { SourceState } from "@/src/components/SourceState";
import { StatusBanner } from "@/src/components/StatusBanner";
import { TeamComparison } from "@/src/components/TeamComparison";
import { queueLabel, roleLabel, scopeId, SERVERS } from "@/src/domain/scope";
import type { DesignChrome, DesignPageModel } from "./types";
import styles from "./WorkbenchDesign.module.css";

function Lookup({ chrome, landing = false }: { chrome: DesignChrome; landing?: boolean }) {
  const { lookup, scope } = chrome;
  return <form className={styles.lookup} aria-label="Oyuncu arama" onSubmit={(event) => {
    event.preventDefault();
    if (lookup.riotId.trim()) lookup.onSearch(lookup.riotId.trim(), lookup.server, scope.queue, scope.role, scope.championId.trim());
  }}>
    <label>Riot ID<input required pattern="[^#]+#[^#]+" title="Riot ID şu formatta olmalı: GameName#TagLine" placeholder="GameName#TagLine" value={lookup.riotId} onChange={(event) => lookup.onRiotIdChange(event.target.value)} /></label>
    <label>Sunucu<select value={lookup.server} onChange={(event) => lookup.onServerChange(event.target.value)}>{SERVERS.map((server) => <option key={server}>{server}</option>)}</select></label>
    <button className={styles.primary} type="submit">Analizi başlat</button>
    {landing && <button type="button" onClick={lookup.onDemo}>Demo veriyi aç</button>}
  </form>;
}

function Placeholder() {
  return <section className={styles.empty}><h1>İlerleme seçiminize bağlı kalır.</h1><p>Yerel odak takipçisi hazırlanıyor. Güncel form ile bu odağı seçtiğinizden beri görünümü ayrı kalacak.</p></section>;
}

function Screen({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  const shared = { ...chrome.scope, design: chrome.design, mode: chrome.mode, riotId: chrome.lookup.riotId, server: chrome.lookup.server };
  switch (model.kind) {
    case "landing":
      return <section className={styles.landing}>
        <h1>Maçlarını daha net gör.</h1>
        <p>Son maçlarını sade, görsel ve kanıta dayalı bir akışta incele. Oyuncu adını yaz, gerisini League Coach hazırlasın.</p>
        <Lookup chrome={chrome} landing />
        <details><summary>Analiz kapsamı: {queueLabel(chrome.scope.queue)} · {roleLabel(chrome.scope.role)}</summary><ScopeControls key={chrome.scope.championId} {...chrome.scope} /></details>
        <p className={styles.muted}>Riot ID yalnızca bu aramayı başlatmak için kullanılır. Hesap girişine gerek yoktur.</p>
      </section>;
    case "loading":
      return <><section className={styles.empty} role="status" aria-live="polite"><h1>{model.mode === "live" ? "Maç geçmişi taranıyor." : "Maç masası hazırlanıyor."}</h1><p>Son maçlar, roller ve olaylar tek bir görünümde birleştiriliyor.</p></section>{model.progressPlaceholder && <Placeholder />}</>;
    case "progress-placeholder":
      return <Placeholder />;
    case "error":
      return <section className={styles.empty}><h1>Kaynak kullanılamıyor</h1><StatusBanner tone="error">{model.message}</StatusBanner><Link href={chrome.navigation.landingHref}>Başka oyuncu ara</Link></section>;
    case "overview": {
      const { analysis } = model;
      const coverageMessage = analysis.coverage.previousCount === 0
        ? "Bu kapsamda önceki karşılaştırma maçı bulunamadı. Sonuçlar yalnızca güncel geçmişi gösteriyor."
        : analysis.coverage.currentCount < 10
          ? `Bu kapsamda ${analysis.coverage.currentCount} uygun güncel maç bulundu; son on maç karşılaştırması henüz tamamlanmadı.`
          : analysis.coverage.discovery !== "complete" ? "Maç keşfi henüz kesinleşmedi; bu ekran son on maç iddiasını geçici olarak gösteriyor." : undefined;
      return <>
        <header className={styles.pageHeading}><div><p>Son maçların</p><h1>{queueLabel(analysis.scope.queue)} · {roleLabel(analysis.scope.role)}</h1></div><Link href={chrome.navigation.progressHref}>Odak takibi</Link></header>
        <CoverageSummary coverage={analysis.coverage} championId={analysis.scope.championId} />
        {coverageMessage && <StatusBanner tone="warning">{coverageMessage} <button type="button" onClick={model.onRetry}>Tekrar dene</button></StatusBanner>}
        {analysis.limitations.map((limitation) => <StatusBanner key={limitation} tone="warning">{limitation}</StatusBanner>)}
        {chrome.mode === "live" && <StatusBanner tone="info">Canlı otomatik koçluk önerileri henüz etkin değil; bu ekran ölçümleri ve maç geçmişini gösterir.</StatusBanner>}
        <div className={styles.overview}>
          <section data-workbench="findings" aria-labelledby="workbench-findings-title">
            <h2 id="workbench-findings-title">Önemli gözlemler</h2>
            <div className="finding-list">{analysis.findings.map((finding) => <FindingCard key={finding.id} finding={finding} onEvidence={(button) => model.onEvidence(finding, button)} />)}</div>
            {analysis.findings.length === 0 && <div className={styles.empty}><h3>Bu karşılaştırma için kişiselleştirilmiş odak önerisi yok.</h3><p>Boş liste bir zayıflık çıkarımı değildir.</p></div>}
            {analysis.focusOptions.length > 0 && <details className={styles.studies}><summary>Çalışma önerilerini göster ({analysis.focusOptions.length})</summary><div className="study-options">{analysis.focusOptions.map((option) => {
              const [path, query = ""] = chrome.navigation.progressHref.split("?");
              const params = new URLSearchParams(query);
              params.set("study", option.contentId);
              return <Link className="study-option" key={option.id} href={`${path}?${params}`}><strong>{option.title}</strong><span>{option.generic ? "Genel çalışma seçeneği" : "Demo kural önerisi"}</span><small>{option.reason}</small></Link>;
            })}</div></details>}
          </section>
          <aside aria-label="Metrik karşılaştırması" className={styles.metrics}><h2>Erken oyun</h2><dl>
            <div><dt>Güncel farm medyanı</dt><dd>{analysis.metrics.farm.current.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.current.value} CS`}<small>{analysis.metrics.farm.current.count} geçerli değer</small></dd></div>
            <div><dt>Önceki farm medyanı</dt><dd>{analysis.metrics.farm.previous.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.previous.value} CS`}<small>{analysis.metrics.farm.previous.count} geçerli değer</small></dd></div>
            <div><dt>On dakikadan önce ölüm</dt><dd>{analysis.metrics.earlyDeath.currentValid ? `${analysis.metrics.earlyDeath.currentCount} / ${analysis.metrics.earlyDeath.currentValid}` : "Kullanılamıyor"}<small>Güncel: ölüm kaydedilen / geçerli maç</small></dd></div>
            <div><dt>Önceki erken ölüm</dt><dd>{analysis.metrics.earlyDeath.previousValid ? `${analysis.metrics.earlyDeath.previousCount} / ${analysis.metrics.earlyDeath.previousValid}` : "Kullanılamıyor"}<small>Önceki: ölüm kaydedilen / geçerli maç</small></dd></div>
          </dl></aside>
        </div>
        <MatchList {...shared} matches={analysis.recentMatches} />
        {model.selectedFinding && <div className={styles.inspector}><EvidencePanel finding={model.selectedFinding} scopeId={scopeId(analysis.scope)} onClose={model.onCloseEvidence} /></div>}
      </>;
    }
    case "review": {
      const { review } = model;
      const { match } = review;
      const stats = match.participant.stats;
      return <>
        <header className={styles.pageHeading}><div className={styles.matchIdentity}><ChampionPortrait championId={match.championId} size={48} /><div><h1>{match.championId} · {match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</h1><p>Maçın akışını dakikalar üzerinden takip et.</p></div></div><Link href={chrome.navigation.overviewHref}>Genel bakışa dön</Link></header>
        {review.limitations.map((limitation) => <StatusBanner key={limitation} tone="warning">{limitation}</StatusBanner>)}
        <dl className={`${styles.summary} match-summary-strip`} aria-label="Maç özeti istatistikleri">
          <div><SummaryIcon kind="result" outcome={match.result} /><dt>Sonuç</dt><dd>{match.result === "win" ? "Galibiyet" : "Mağlubiyet"}<small>{queueLabel(review.scope.queue)}</small></dd></div>
          <div><SummaryIcon kind="duration" /><dt>Süre</dt><dd>{Math.floor((match.gameEndMs - match.gameStartMs) / 60_000)} dk<small>{roleLabel(review.scope.role)}</small></dd></div>
          <div><SummaryIcon kind="score" /><dt>Skor</dt><dd>{stats.kills} / {stats.deaths} / {stats.assists}<small>K / Ö / A</small></dd></div>
          <div><SummaryIcon kind="early" /><dt>Erken oyun</dt><dd>{review.farm.state === "observed" && review.farm.value !== undefined ? `${review.farm.value} CS` : "—"}<small>{review.farm.state === "observed" && review.farm.sampleTimeSec !== undefined ? `${Math.floor(review.farm.sampleTimeSec / 60)}. dakika örneği` : "Kapsam dışı"} · Ölüm: {review.earlyDeath.state === "observed" ? (review.earlyDeath.value ? "Kaydedildi" : "Yok") : "Belirsiz"}</small></dd></div>
        </dl>
        <TeamComparison match={match} />
        <EventList events={review.events} completeness={match.timelineCompleteness} playerTeamId={match.participant.teamId} playerChampionId={match.championId} selectedEventId={model.selectedEventId} onSelectedEventChange={model.onSelectedEventChange} />
        <section className={styles.notes}><h2>Kayıtlı değerler</h2><p>{review.earlyDeath.state === "observed" ? (review.earlyDeath.value ? "On dakikadan önce doğrulanmış bir ölüm kaydedildi." : "On dakikadan önce doğrulanmış bir ölüm kaydedilmedi.") : "Erken ölüm kapsamı kullanılamıyor."}</p><p className={styles.muted}>Ölçüm ne kaydedildiğini açıklar; nedenini belirlemez.</p></section>
        <details className={styles.studies}><summary>Önceki maçları göster ({review.referenceMatches.length})</summary><p>İncelenen maç ve sonraki maçlar bu karşılaştırmaya dahil değildir.</p><MatchList {...shared} matches={review.referenceMatches} title="Önceki maçlar" /></details>
      </>;
    }
    case "progress": {
      const { progress } = model;
      const { activeFocus, sinceStart } = progress;
      return <>
        <header className={styles.pageHeading}><div><p>İlerleme</p><h1>Başlangıç çizgisini sabit tutun.</h1></div><span className={styles.muted}>Yalnızca bu tarayıcıya kaydedilir.</span></header>
        <div className={`${styles.progress} progress-grid`}>
          <section className={styles.metrics}><p className="card-kicker">Güncel form</p><h2>Hareketli pencere</h2><p>Güncel on dakikalık farm medyanı: <strong>{progress.currentFarm.value ?? "Kullanılamıyor"} CS</strong> ({progress.currentFarm.validObservationCount} geçerli değer).</p><p>Önceki medyan: <strong>{progress.previousFarm.value ?? "Kullanılamıyor"} CS</strong> ({progress.previousFarm.validObservationCount} geçerli değer).</p><p className={styles.muted}>Bu görünüm, maçlar iki pencereye girip çıktıkça değişir.</p></section>
          <section className={styles.metrics} data-workbench="baseline"><p className="card-kicker">Bu odağı seçtiğinizden beri</p><h2>{activeFocus ? activeFocus.topic : "Henüz baz yok"}</h2>{activeFocus ? <><p>Başlangıç bazı: <strong>{activeFocus.baseline.value ?? "Baz henüz kullanılamıyor"}{activeFocus.baseline.value === undefined ? "" : " CS"}</strong>; {activeFocus.baseline.validObservationCount} geçerli değer.</p><p>Seçim sonrası güncel medyan: <strong>{sinceStart.value ?? "Yeterli veri yok"}{sinceStart.value === undefined ? "" : " CS"}</strong>; {sinceStart.validObservationCount} geçerli değer, {sinceStart.eligibleMatchCount} uygun maç.</p><p className={styles.muted}>Sayısal bir değişim, genel gelişimi veya bu uygulamanın etkisini kanıtlamaz.</p></> : <p className={styles.muted}>Hazır olduğunuzda bir çalışma kartı seçin. Kartı açmak takibi başlatmaz.</p>}</section>
        </div>
        <FocusPanel {...shared} {...progress} />
      </>;
    }
  }
}

export function WorkbenchDesign({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  return <div data-design="linear" className={styles.root}>
    <a className={styles.skip} href="#workbench-content">İçeriğe geç</a>
    <aside className={styles.rail} data-workbench="rail">
      <Link className={styles.brand} href={chrome.navigation.landingHref}>League Coach</Link>
      <span className={styles.workspace}>Çalışma Alanı</span>
      <nav aria-label="Çalışma alanı menüsü">
        <Link href={chrome.navigation.overviewHref} aria-current={chrome.activePage === "overview" ? "page" : undefined}>Genel bakış</Link>
        {chrome.activePage === "review" && <span aria-current="page">Maç incelemesi</span>}
        <Link href={chrome.navigation.progressHref} aria-current={chrome.activePage === "progress" ? "page" : undefined}>İlerleme</Link>
        <Link href={chrome.navigation.landingHref} aria-current={chrome.activePage === "landing" ? "page" : undefined}>Oyuncu ara</Link>
      </nav>
      <p className={styles.railNote}>Yalnızca kişisel geçmiş</p>
    </aside>
    <div className={styles.canvas}>
      <header className={styles.context} data-workbench="context">
        <div className={styles.identity}><strong>{chrome.player.label}</strong><small>{chrome.player.server} · {chrome.player.routingLabel} yönlendirmesi</small><SourceState mode={chrome.mode} state={chrome.sourceState} /></div>
        <DesignSwitcher value={chrome.design} onChange={chrome.onDesignChange} />
      </header>
      {model.kind !== "landing" && <div className={styles.controls}><ScopeControls key={chrome.scope.championId} {...chrome.scope} /><details><summary>Başka oyuncu ara</summary><Lookup chrome={chrome} /></details></div>}
      <main className={styles.content} id="workbench-content" tabIndex={-1}>
        {chrome.notice && <StatusBanner tone={chrome.notice.tone}>{chrome.notice.message}</StatusBanner>}
        <Screen model={model} />
      </main>
    </div>
  </div>;
}
