"use client";

import Link from "next/link";
import { CoverageSummary } from "@/src/components/CoverageSummary";
import { DesignSwitcher } from "@/src/components/DesignSwitcher";
import { EventList } from "@/src/components/EventList";
import { EvidencePanel } from "@/src/components/EvidencePanel";
import { FindingCard } from "@/src/components/FindingCard";
import { FocusPanel } from "@/src/components/FocusPanel";
import { ChampionPortrait, SummaryIcon } from "@/src/components/GameArt";
import { MatchList } from "@/src/components/MatchList";
import { ScopeControls } from "@/src/components/ScopeControls";
import { SourceState } from "@/src/components/SourceState";
import { StatusBanner } from "@/src/components/StatusBanner";
import { TeamComparison } from "@/src/components/TeamComparison";
import { queueLabel, roleLabel, scopeId, SERVERS } from "@/src/domain/scope";
import type { DesignChrome, DesignPageModel, ProgressScreenModel } from "./types";
import styles from "./RiftHybridDesign.module.css";

function Lookup({ chrome }: { chrome: DesignChrome }) {
  const { lookup, scope } = chrome;
  return <form className={styles.lookup} onSubmit={(event) => {
    event.preventDefault();
    if (lookup.riotId.trim()) lookup.onSearch(lookup.riotId.trim(), lookup.server, scope.queue, scope.role, scope.championId.trim());
  }}>
    <label>Riot ID<input aria-describedby="hybrid-riot-help" placeholder="GameName#TagLine" pattern="[^#]+#[^#]+" required value={lookup.riotId} onChange={(event) => lookup.onRiotIdChange(event.target.value)} /><small id="hybrid-riot-help">Örn. Mira#TR1</small></label>
    <label>Sunucu<select value={lookup.server} onChange={(event) => lookup.onServerChange(event.target.value)}>{SERVERS.map((server) => <option key={server}>{server}</option>)}</select></label>
    <button className="primary-button" type="submit">Analizi başlat</button>
  </form>;
}

function ProgressPlaceholder() {
  return <section className={styles.hero}><h1>İlerleme seçiminize bağlı kalır.</h1><p>Yerel odak takipçisi hazırlanıyor. Güncel form ile bu odağı seçtiğinizden beri görünümü ayrı kalacak.</p></section>;
}

function Progress({ chrome, progress }: { chrome: DesignChrome; progress: ProgressScreenModel }) {
  const { activeFocus, sinceStart } = progress;
  const unit = activeFocus?.metricId === "M01.lane-farm" ? " CS" : "";
  return <>
    <section className={styles.hero}><h1>Başlangıç çizgisini sabit tutun.</h1><p>Güncel form pencereyle birlikte değişir. Seçtiğiniz odak ise dondurulmuş bir bazdan başlar.</p><small>{activeFocus ? `Seçimden beri ${sinceStart.eligibleMatchCount} uygun maç` : "Aktif odak yok"}. Yalnızca bu tarayıcıya kaydedilir.</small></section>
    <FocusPanel {...chrome.scope} design={chrome.design} mode={chrome.mode} riotId={chrome.lookup.riotId} server={chrome.lookup.server} {...progress} />
    <section className={`${styles.progress} progress-grid`} aria-label="Odak ölçümleri">
      <article className={styles.baseline}><h2>Bu odağı seçtiğinizden beri</h2><h3>{activeFocus?.topic ?? "Henüz baz yok"}</h3>{activeFocus ? <>
        <p data-testid="hybrid-baseline">Başlangıç bazı: <strong>{activeFocus.baseline.value === undefined ? "Baz henüz kullanılamıyor" : `${activeFocus.baseline.value}${unit}`}</strong>; {activeFocus.baseline.validObservationCount} geçerli değer.</p>
        <p data-testid="hybrid-since-start">Seçim sonrası güncel medyan: <strong>{sinceStart.value === undefined ? "Yeterli veri yok" : `${sinceStart.value}${unit}`}</strong>; {sinceStart.validObservationCount} geçerli değer, {sinceStart.eligibleMatchCount} uygun maç.</p>
        <p className="limitation">Sayısal bir değişim, genel gelişimi veya bu uygulamanın etkisini kanıtlamaz.</p>
      </> : <p>Hazır olduğunuzda bir çalışma kartı seçin. Kartı açmak takibi başlatmaz.</p>}</article>
      <article><h2>Hareketli pencere</h2><p>Güncel on dakikalık farm medyanı: <strong>{progress.currentFarm.value === undefined ? "Kullanılamıyor" : `${progress.currentFarm.value} CS`}</strong> ({progress.currentFarm.validObservationCount} geçerli değer).</p><p>Önceki medyan: <strong>{progress.previousFarm.value === undefined ? "Kullanılamıyor" : `${progress.previousFarm.value} CS`}</strong> ({progress.previousFarm.validObservationCount} geçerli değer).</p><p className="limitation">Bu görünüm, maçlar iki pencereye girip çıktıkça değişir.</p></article>
    </section>
  </>;
}

function Screen({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  const matchProps = { design: chrome.design, mode: chrome.mode, riotId: chrome.lookup.riotId, server: chrome.lookup.server };
  switch (model.kind) {
    case "landing": return <section className={styles.landing}>
      <div><h1>Maçlarını daha net gör.</h1><p>Son maçlarını sade, görsel ve kanıta dayalı bir akışta incele.</p></div>
      <div className={styles.searchPanel}><Lookup chrome={chrome} /><details><summary>Analiz kapsamı: {queueLabel(chrome.scope.queue)} · {roleLabel(chrome.scope.role)}</summary><ScopeControls key={chrome.scope.championId} {...chrome.scope} /></details><button type="button" onClick={chrome.lookup.onDemo}>Demo veriyi aç</button><p className="limitation">Riot ID yalnızca bu aramayı başlatmak için kullanılır. Hesap girişine gerek yoktur.</p></div>
    </section>;
    case "loading": return <><section className={styles.hero} role="status"><h1>{model.mode === "live" ? "Maç geçmişi taranıyor." : "Maç masası hazırlanıyor."}</h1><p>Son maçlar, roller ve olaylar tek bir görünümde birleştiriliyor.</p></section>{model.progressPlaceholder && <ProgressPlaceholder />}</>;
    case "error": return <section className={styles.hero}><h1>Analiz kullanılamıyor.</h1><StatusBanner tone="error">{model.message}</StatusBanner><Link href={chrome.navigation.landingHref}>Oyuncu aramaya dön</Link></section>;
    case "progress-placeholder": return <ProgressPlaceholder />;
    case "progress": return <Progress chrome={chrome} progress={model.progress} />;
    case "overview": {
      const { analysis } = model;
      const coverageMessage = analysis.coverage.previousCount === 0 ? "Bu kapsamda önceki karşılaştırma maçı bulunamadı. Sonuçlar yalnızca güncel geçmişi gösteriyor." : analysis.coverage.currentCount < 10 ? `Bu kapsamda ${analysis.coverage.currentCount} uygun güncel maç bulundu; son on maç karşılaştırması henüz tamamlanmadı.` : analysis.coverage.discovery !== "complete" ? "Maç keşfi henüz kesinleşmedi; bu ekran son on maç iddiasını geçici olarak gösteriyor." : undefined;
      return <>
        <section className={styles.hero}><h1>{queueLabel(analysis.scope.queue)} · {roleLabel(analysis.scope.role)}</h1><p>Bir bulguyu açarak arkasındaki değerleri ve sınırlamaları görün.</p></section>
        <section className={styles.observations} aria-labelledby="hybrid-observations"><h2 id="hybrid-observations">Önemli gözlemler</h2><div className={`${styles.findings} finding-list`}>{analysis.findings.length ? analysis.findings.map((finding) => <FindingCard key={finding.id} finding={finding} onEvidence={(button) => model.onEvidence(finding, button)} />) : <p>Bu karşılaştırma için kişiselleştirilmiş odak önerisi yok. Boş liste bir zayıflık çıkarımı değildir.</p>}</div></section>
        <CoverageSummary coverage={analysis.coverage} championId={analysis.scope.championId} />
        <section aria-label="Metrik karşılaştırması" className={styles.metrics}>
          <h2>Erken oyun</h2>
          <dl>
            <div><dt>Güncel farm medyanı</dt><dd>{analysis.metrics.farm.current.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.current.value} CS`}<small>{analysis.metrics.farm.current.count} geçerli değer</small></dd></div>
            <div><dt>Önceki farm medyanı</dt><dd>{analysis.metrics.farm.previous.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.previous.value} CS`}<small>{analysis.metrics.farm.previous.count} geçerli değer</small></dd></div>
            <div><dt>On dakikadan önce ölüm</dt><dd>{analysis.metrics.earlyDeath.currentValid ? `${analysis.metrics.earlyDeath.currentCount} / ${analysis.metrics.earlyDeath.currentValid}` : "Kullanılamıyor"}<small>Güncel: ölüm kaydedilen / geçerli maç</small></dd></div>
            <div><dt>Önceki erken ölüm</dt><dd>{analysis.metrics.earlyDeath.previousValid ? `${analysis.metrics.earlyDeath.previousCount} / ${analysis.metrics.earlyDeath.previousValid}` : "Kullanılamıyor"}<small>Önceki: ölüm kaydedilen / geçerli maç</small></dd></div>
          </dl>
        </section>
        {coverageMessage && <StatusBanner tone="warning">{coverageMessage} <button type="button" onClick={model.onRetry}>Tekrar dene</button></StatusBanner>}
        {analysis.limitations.map((text) => <StatusBanner key={text} tone="warning">{text}</StatusBanner>)}
        {chrome.mode === "live" && <StatusBanner tone="info">Canlı otomatik koçluk önerileri henüz etkin değil; bu ekran ölçümleri ve maç geçmişini gösterir.</StatusBanner>}
        {analysis.focusOptions.length > 0 && <details className={styles.study}><summary>Çalışma önerilerini göster ({analysis.focusOptions.length})</summary><div className="study-options">{analysis.focusOptions.map((option) => {
          const [path, query = ""] = chrome.navigation.progressHref.split("?");
          const params = new URLSearchParams(query);
          params.set("study", option.contentId);
          return <Link className="study-option" key={option.id} href={`${path}?${params}`}><strong>{option.title}</strong><span>{option.generic ? "Genel çalışma seçeneği" : "Demo kural önerisi"}</span><small>{option.reason}</small></Link>;
        })}</div></details>}
        <MatchList {...matchProps} {...analysis.scope} matches={analysis.recentMatches} />
        {model.selectedFinding && <EvidencePanel finding={model.selectedFinding} scopeId={scopeId(analysis.scope)} onClose={model.onCloseEvidence} />}
      </>;
    }
    case "review": {
      const { review } = model;
      const { match } = review;
      const duration = Math.floor((match.gameEndMs - match.gameStartMs) / 60_000);
      return <>
        <section className={styles.matchHero} aria-label="Profesyonel maç özeti"><ChampionPortrait championId={match.championId} size={96} /><div><h1>{match.championId} · {match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</h1><p>{duration} dakikalık maç · {queueLabel(review.scope.queue)} · {roleLabel(review.scope.role)}</p><p>Maçın akışını dakikalar üzerinden takip et.</p></div></section>
        <section className={`${styles.scoreboard} match-summary-strip`} aria-label="Maç özeti istatistikleri">
          <div><SummaryIcon kind="result" outcome={match.result} /><span>Sonuç</span><strong>{match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</strong></div>
          <div><SummaryIcon kind="duration" /><span>Süre</span><strong>{duration} dk</strong></div>
          <div><SummaryIcon kind="score" /><span>Skor</span><strong>{match.participant.stats.kills} / {match.participant.stats.deaths} / {match.participant.stats.assists}</strong><small>K / Ö / A</small></div>
          <div><SummaryIcon kind="early" /><span>Erken oyun</span><strong>{review.farm.state === "observed" && review.farm.value !== undefined ? `${review.farm.value} CS` : "Kullanılamıyor"}</strong><small>{review.farm.sampleTimeSec !== undefined ? `${Math.floor(review.farm.sampleTimeSec / 60)}. dakika örneği` : "Örnek zamanı yok"}</small></div>
        </section>
        {review.limitations.map((text) => <StatusBanner key={text} tone="warning">{text}</StatusBanner>)}
        <TeamComparison match={match} />
        <EventList events={review.events} completeness={match.timelineCompleteness} playerTeamId={match.participant.teamId} playerChampionId={match.championId} selectedEventId={model.selectedEventId} onSelectedEventChange={model.onSelectedEventChange} />
        <section className={styles.reviewNotes}><div><h2>Kayıtlı değerler</h2><p>{review.farm.state === "observed" && review.farm.value !== undefined ? (review.farm.sampleTimeSec !== undefined ? `${Math.floor(review.farm.sampleTimeSec / 60)}. dakikada ${review.farm.value} CS.` : `Örnek zamanı bilinmeyen ölçüm: ${review.farm.value} CS.`) : "Bu maçta erken farm kullanılamıyor."}</p><p>{review.earlyDeath.state === "observed" ? review.earlyDeath.value ? "On dakikadan önce doğrulanmış bir ölüm kaydedildi." : "On dakikadan önce doğrulanmış bir ölüm kaydedilmedi." : "Erken ölüm kapsamı kullanılamıyor."}</p><p className="limitation">Ölçüm ne kaydedildiğini açıklar; nedenini belirlemez.</p></div><div><h2>{review.referenceMatches.length} önceki maç</h2><p>İncelenen maç ve sonraki maçlar bu karşılaştırmaya dahil değildir.</p></div></section>
        <details className={styles.study}><summary>Önceki maçları göster ({review.referenceMatches.length})</summary><MatchList {...matchProps} {...review.scope} matches={review.referenceMatches} title="Önceki maçlar" /></details>
        <Link href={chrome.navigation.overviewHref}>Genel bakışa dön</Link>
      </>;
    }
  }
}

export function RiftHybridDesign({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  return <main className={styles.root} data-design="hybrid">
    <header className={styles.header}><Link className={styles.brand} href={chrome.navigation.landingHref}>League Coach</Link><DesignSwitcher value={chrome.design} onChange={chrome.onDesignChange} /></header>
    <div className={styles.source}><SourceState mode={chrome.mode} state={chrome.sourceState} /></div>
    {model.kind !== "landing" && <>
      <section className={styles.context} aria-label="Oyuncu ve kapsam"><div><strong>{chrome.player.label}</strong><small>{chrome.player.server} · {chrome.player.routingLabel} yönlendirmesi</small></div><ScopeControls key={chrome.scope.championId} {...chrome.scope} /></section>
      <nav className={styles.nav} aria-label="Ana menü"><Link href={chrome.navigation.overviewHref} aria-current={chrome.activePage === "overview" ? "page" : undefined}>Genel bakış</Link>{chrome.activePage === "review" && <span aria-current="page">Maç incelemesi</span>}<Link href={chrome.navigation.progressHref} aria-current={chrome.activePage === "progress" ? "page" : undefined}>İlerleme</Link></nav>
      <details className={styles.searchDrawer}><summary>Başka oyuncu ara</summary><Lookup chrome={chrome} /></details>
    </>}
    {chrome.notice && <StatusBanner tone={chrome.notice.tone}>{chrome.notice.message}</StatusBanner>}
    <Screen model={model} />
  </main>;
}
