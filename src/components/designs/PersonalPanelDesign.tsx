"use client";

import Link from "next/link";
import { CoverageSummary } from "@/src/components/CoverageSummary";
import { EventList } from "@/src/components/EventList";
import { EvidencePanel } from "@/src/components/EvidencePanel";
import { FindingCard } from "@/src/components/FindingCard";
import { FocusPanel } from "@/src/components/FocusPanel";
import { ChampionPortrait, ProfileIcon, SummaryIcon } from "@/src/components/GameArt";
import { MatchList } from "@/src/components/MatchList";
import { ScopeControls } from "@/src/components/ScopeControls";
import { SourceState } from "@/src/components/SourceState";
import { StatusBanner } from "@/src/components/StatusBanner";
import { TeamComparison } from "@/src/components/TeamComparison";
import { queueLabel, roleLabel, scopeId, SERVERS } from "@/src/domain/scope";
import type { Completeness, PlayerProfile, RankEntry } from "@/src/domain/types";
import type { DesignChrome, DesignPageModel } from "./types";
import styles from "./PersonalPanelDesign.module.css";

function rankLabel(rank: RankEntry) {
  const tiers: Record<string, string> = { IRON: "Demir", BRONZE: "Bronz", SILVER: "Gümüş", GOLD: "Altın", PLATINUM: "Platin", EMERALD: "Zümrüt", DIAMOND: "Elmas", MASTER: "Usta", GRANDMASTER: "Üstat", CHALLENGER: "Şampiyon" };
  const queue = rank.queueType.includes("FLEX") ? "Flex" : rank.queueType.includes("SOLO") ? "Solo/Duo" : rank.queueType;
  return { queue, tier: `${tiers[rank.tier] ?? rank.tier}${rank.rank ? ` ${rank.rank}` : ""}` };
}

function completenessLabel(value: Completeness) {
  return value === "complete" ? "Tam" : value === "partial" ? "Kısmi" : value === "stale" ? "Eski" : value === "unresolved" ? "Belirsiz" : "Kullanılamıyor";
}

function ProfileStrip({ profile, version, playerName }: { profile?: PlayerProfile; version?: string; playerName: string }) {
  const ranks = profile?.ranks.state === "observed" ? profile.ranks.data.filter((rank) => rank.queueType === "RANKED_SOLO_5x5" || rank.queueType === "RANKED_FLEX_SR") : undefined;
  const masteries = profile?.masteries.state === "observed" ? profile.masteries.data : undefined;
  const challenges = profile?.challenges.state === "observed" ? profile.challenges.data : undefined;
  return <section className={styles.profile} aria-label="Oyuncu profili">
    <ProfileIcon iconId={profile?.iconId} version={version} playerName={playerName} />
    <div className={styles.profileBody}>
      <div className={styles.profileHeading}><div><h2>Profil bilgileri</h2><p>Hesap ve dereceli bağlamı</p></div><strong>{profile?.level === undefined ? "Seviye kullanılamıyor" : `Seviye ${profile.level}`}</strong></div>
      <div className={styles.profileColumns}>
        <div><h3>Dereceler</h3>{ranks?.length ? ranks.map((rank) => {
          const label = rankLabel(rank);
          return <p key={rank.queueType}><strong>{label.queue}</strong><span>{label.tier} · {rank.leaguePoints} LP</span></p>;
        }) : <p>{profile?.ranks.state === "unavailable" ? "Derece verisi kullanılamıyor." : profile?.ranks.state === "observed" ? "Kayıtlı derece yok." : "Derece verisi kullanılamıyor."}</p>}</div>
        <div><h3>En iyi ustalıklar</h3>{masteries?.length ? <ul>{masteries.slice(0, 3).map((mastery) => <li key={mastery.championId}><ChampionPortrait championId={mastery.championId} version={version} size={28} /><span>{mastery.championId} · Seviye {mastery.level} · {mastery.points.toLocaleString("tr-TR")} puan</span></li>)}</ul> : <p>{profile?.masteries.state === "unavailable" ? "Şampiyon ustalığı verisi kullanılamıyor." : profile?.masteries.state === "observed" ? "Kayıtlı şampiyon ustalığı yok." : "Şampiyon ustalığı verisi kullanılamıyor."}</p>}</div>
        <div><h3>Meydan okumalar</h3><p>{challenges ? [challenges.level, challenges.points === undefined ? undefined : `${challenges.points.toLocaleString("tr-TR")} puan`].filter(Boolean).join(" · ") || "Kayıt yok" : profile?.challenges.state === "unavailable" ? "Meydan okuma verisi kullanılamıyor." : "Kullanılamıyor"}</p></div>
      </div>
    </div>
  </section>;
}

function Lookup({ chrome, landing = false }: { chrome: DesignChrome; landing?: boolean }) {
  const { lookup, scope } = chrome;
  return <form className={styles.lookup} aria-label="Oyuncu arama" onSubmit={(event) => {
    event.preventDefault();
    lookup.onSearch(lookup.riotId, lookup.server, scope.queue, scope.role, scope.championId);
  }}>
    <label>Riot ID<input required pattern="[^#]+#[^#]+" placeholder="GameName#TagLine" value={lookup.riotId} onChange={(event) => lookup.onRiotIdChange(event.target.value)} /><small>Örn. Mira#TR1</small></label>
    <label>Sunucu<select value={lookup.server} onChange={(event) => lookup.onServerChange(event.target.value)}>{SERVERS.map((server) => <option key={server}>{server}</option>)}</select></label>
    <button type="submit" className={styles.primary}>Analizi başlat</button>
    {landing && <button type="button" onClick={lookup.onDemo}>Demo veriyi aç</button>}
  </form>;
}

export function PersonalPanelDesign({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  const champion = model.kind === "review" ? model.review.match.championId : chrome.scope.championId || (model.kind === "overview" ? model.analysis.recentMatches[0]?.championId : undefined);
  return <main className={styles.root} data-design="revolut">
    <div className={styles.canvas}>
      <header className={styles.header}>
        <Link className={styles.brand} href={chrome.navigation.landingHref}>League Coach</Link>
      </header>
      <div className={styles.source}><SourceState mode={chrome.mode} state={chrome.sourceState} /></div>
      {model.kind !== "landing" && <>
        <nav className={styles.navigation} aria-label="Ana menü">
          <Link href={chrome.navigation.overviewHref} aria-current={chrome.activePage === "overview" ? "page" : undefined}>Genel bakış</Link>
          {chrome.activePage === "review" && <span aria-current="page">Maç incelemesi</span>}
          <Link href={chrome.navigation.progressHref} aria-current={chrome.activePage === "progress" ? "page" : undefined}>İlerleme</Link>
          <Link href={chrome.navigation.landingHref}>Oyuncu ara</Link>
        </nav>
        <section className={styles.identity} aria-label="Oyuncu ve kapsam">
          {champion && <ChampionPortrait key={champion} championId={champion} size={72} version={model.kind === "review" ? model.review.match.version : model.kind === "overview" ? model.analysis.eligibleMatches[0]?.version : undefined} />}
          <div><strong>{chrome.player.label}</strong><p>{chrome.player.server} · {chrome.player.routingLabel} yönlendirmesi</p>{champion && <small>{model.kind === "overview" && !chrome.scope.championId ? "Son maç: " : "Şampiyon: "}{champion}</small>}</div>
        </section>
        <details className={styles.scope}><summary>Analiz kapsamı: {queueLabel(chrome.scope.queue)} · {roleLabel(chrome.scope.role)}</summary><ScopeControls key={`${chrome.scope.championId}`} {...chrome.scope} /></details>
        <details className={styles.scope}><summary>Başka oyuncu ara</summary><Lookup chrome={chrome} /></details>
      </>}
      {chrome.notice && <StatusBanner tone={chrome.notice.tone}>{chrome.notice.message}</StatusBanner>}
      <Screen model={model} />
    </div>
  </main>;
}

function Screen({ model }: { model: DesignPageModel }) {
  const { chrome } = model;
  const farmLabel = (model.kind === "review" ? model.review.match.participant.role : chrome.scope.role) === "jungle" ? "orman CS" : "koridor/minyon CS";
  const listProps = { ...chrome.scope, design: chrome.design, mode: chrome.mode, riotId: chrome.lookup.riotId, server: chrome.lookup.server };
  switch (model.kind) {
    case "landing":
      return <section className={styles.landing}>
        <div><h1>Maçlarını daha net gör.</h1><p>Son maçlarını sade, görsel ve kanıta dayalı bir akışta incele.</p><p className={styles.muted}>Yalnızca kişisel geçmiş. Hesap girişine gerek yoktur.</p></div>
        <div className={styles.surface}><Lookup chrome={chrome} landing /><details className={styles.scope}><summary>Analiz kapsamı</summary><ScopeControls key={chrome.scope.championId} {...chrome.scope} /></details></div>
      </section>;
    case "loading":
      return <section className={styles.surface} role="status" aria-live="polite"><h1>{model.mode === "live" ? "Maç geçmişi taranıyor." : "Maç masası hazırlanıyor."}</h1><p>Son maçlar, roller ve olaylar tek bir görünümde birleştiriliyor.</p>{model.progressPlaceholder && <p>Güncel form ile bu odağı seçtiğinizden beri görünümü ayrı kalacak.</p>}</section>;
    case "progress-placeholder":
      return <section className={styles.surface}><h1>İlerleme seçiminize bağlı kalır.</h1><p>Yerel odak takipçisi bu görünüm için hazırlanıyor. Güncel form ile bu odağı seçtiğinizden beri görünümü ayrı kalacak.</p></section>;
    case "error":
      return <section className={styles.surface}><h1>Analiz kullanılamıyor.</h1><StatusBanner tone="error">{model.message}</StatusBanner><Link className={styles.action} href={chrome.navigation.landingHref}>Oyuncu ara</Link></section>;
    case "overview": {
      const { analysis } = model;
      const [lead, ...otherFindings] = analysis.findings;
      const coverageMessage = analysis.coverage.previousCount === 0
        ? "Bu kapsamda önceki karşılaştırma maçı bulunamadı. Sonuçlar yalnızca güncel geçmişi gösteriyor."
        : analysis.coverage.currentCount < 10
          ? `Bu kapsamda ${analysis.coverage.currentCount} uygun güncel maç bulundu; son on maç karşılaştırması henüz tamamlanmadı.`
          : analysis.coverage.discovery !== "complete" ? "Maç keşfi henüz kesinleşmedi; bu ekran son on maç iddiasını geçici olarak gösteriyor." : undefined;
      return <>
        <div className={styles.pageTitle}><h1>{queueLabel(analysis.scope.queue)} · {roleLabel(analysis.scope.role)}</h1><p>Bir bulguyu açarak arkasındaki değerleri ve sınırlamaları görün.</p></div>
        <ProfileStrip profile={analysis.profile} version={analysis.eligibleMatches[0]?.version} playerName={chrome.player.label} />
        <div className="finding-list">
        <section className={styles.featured} aria-label="Öne çıkan gözlem">
          <h2>Önemli gözlemler</h2>
          {lead ? <FindingCard finding={lead} onEvidence={(button) => model.onEvidence(lead, button)} /> : <><h3>Bu karşılaştırma için kişiselleştirilmiş odak önerisi yok.</h3><p>Boş liste bir zayıflık çıkarımı değildir.</p></>}
          {analysis.focusOptions.length > 0 && <Link className={styles.action} href={chrome.navigation.progressHref}>Odak seç</Link>}
        </section>
        {otherFindings.length > 0 && <section className={styles.otherFindings} aria-label="Diğer gözlemler">{otherFindings.map((finding) => <FindingCard key={finding.id} finding={finding} onEvidence={(button) => model.onEvidence(finding, button)} />)}</section>}
        </div>
        <CoverageSummary coverage={analysis.coverage} championId={analysis.scope.championId} />
        <dl className={styles.metrics} aria-label="Erken oyun karşılaştırması">
          <div><dt>Güncel {farmLabel} medyanı</dt><dd>{analysis.metrics.farm.current.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.current.value} CS`}<small>{analysis.metrics.farm.current.count} geçerli değer</small></dd></div>
          <div><dt>Önceki {farmLabel} medyanı</dt><dd>{analysis.metrics.farm.previous.value === undefined ? "Kullanılamıyor" : `${analysis.metrics.farm.previous.value} CS`}<small>{analysis.metrics.farm.previous.count} geçerli değer</small></dd></div>
          <div><dt>On dakikadan önce ölüm</dt><dd>{analysis.metrics.earlyDeath.currentValid ? `${analysis.metrics.earlyDeath.currentCount} / ${analysis.metrics.earlyDeath.currentValid}` : "Kullanılamıyor"}<small>Güncel: ölüm kaydedilen / geçerli maç</small></dd></div>
          <div><dt>Önceki erken ölüm</dt><dd>{analysis.metrics.earlyDeath.previousValid ? `${analysis.metrics.earlyDeath.previousCount} / ${analysis.metrics.earlyDeath.previousValid}` : "Kullanılamıyor"}<small>Önceki: ölüm kaydedilen / geçerli maç</small></dd></div>
        </dl>
        {coverageMessage && <StatusBanner tone="warning"><p>{coverageMessage}</p><button type="button" onClick={model.onRetry}>Tekrar dene</button></StatusBanner>}
        {analysis.limitations.map((limitation) => <StatusBanner key={limitation} tone="warning">{limitation}</StatusBanner>)}
        {chrome.mode === "live" && <StatusBanner tone="info">Canlı otomatik koçluk önerileri henüz etkin değil; bu ekran ölçümleri ve maç geçmişini gösterir.</StatusBanner>}
        {analysis.focusOptions.length > 0 && <details className={styles.scope}><summary>Çalışma önerilerini göster ({analysis.focusOptions.length})</summary><div className={styles.options}>{analysis.focusOptions.map((option) => {
          const href = new URL(chrome.navigation.progressHref, "https://league-coach.invalid");
          href.searchParams.set("study", option.contentId);
          return <Link key={option.id} className="study-option" href={`${href.pathname}${href.search}${href.hash}`}><strong>{option.title}</strong><span>{option.generic ? "Genel çalışma seçeneği" : "Demo kural önerisi"}</span><small>{option.reason}</small></Link>;
        })}</div></details>}
        <div className={styles.recap}><MatchList {...listProps} queue={analysis.scope.queue} role={analysis.scope.role} championId={analysis.scope.championId} matches={analysis.recentMatches} /></div>
        {model.selectedFinding && <EvidencePanel finding={model.selectedFinding} scopeId={scopeId(analysis.scope)} onClose={model.onCloseEvidence} />}
      </>;
    }
    case "review": {
      const { review } = model;
      const { match } = review;
      const duration = Math.floor((match.gameEndMs - match.gameStartMs) / 60_000);
      const hasCompleteKda = [match.participant.stats.kills, match.participant.stats.deaths, match.participant.stats.assists].every((value) => value !== undefined);
      return <>
        <section className={styles.result} data-result={match.result}>
          <h1>{match.championId} · {match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</h1>
          <p>Maçın akışını dakikalar üzerinden takip et.</p>
          <p className={styles.matchContext}>{new Date(match.gameStartMs).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })} · Yama: {match.version || "Kullanılamıyor"} · Harita: {match.mapId === 11 ? "Sihirdar Vadisi" : match.mapId === undefined ? "Kullanılamıyor" : `Harita ${match.mapId}`} · Zaman çizelgesi: {completenessLabel(match.timelineCompleteness)}</p>
          <div className={`${styles.stats} match-summary-strip`} aria-label="Maç özeti istatistikleri">
            <div><SummaryIcon kind="result" outcome={match.result} /><span>Sonuç</span><strong>{match.result === "win" ? "Galibiyet" : "Mağlubiyet"}</strong><small>{queueLabel(review.scope.queue)}</small></div>
            <div><SummaryIcon kind="duration" /><span>Süre</span><strong>{duration} dk</strong><small>{roleLabel(review.scope.role)}</small></div>
            <div><SummaryIcon kind="score" /><span>Skor</span><strong>{hasCompleteKda ? `${match.participant.stats.kills} / ${match.participant.stats.deaths} / ${match.participant.stats.assists}` : "Kullanılamıyor"}</strong><small>K / Ö / A{hasCompleteKda ? "" : ": Kullanılamıyor"}</small></div>
            <div><SummaryIcon kind="early" /><span>Erken oyun</span><strong>{review.farm.state === "observed" && review.farm.value !== undefined ? `${review.farm.value} CS` : "Kullanılamıyor"}</strong><small>{review.farm.state === "observed" && review.farm.sampleTimeSec !== undefined ? `${Math.floor(review.farm.sampleTimeSec / 60)}. dakika ${farmLabel} örneği` : "Kapsam dışı"}</small></div>
          </div>
        </section>
        {review.limitations.map((limitation) => <StatusBanner key={limitation} tone="warning">{limitation}</StatusBanner>)}
        <TeamComparison match={match} teams={review.teams} />
        <EventList events={review.events} completeness={match.timelineCompleteness} playerTeamId={match.participant.teamId} playerChampionId={match.championId} version={match.version} selectedEventId={model.selectedEventId} onSelectedEventChange={model.onSelectedEventChange} />
        <section className={styles.replay} aria-label="Maç replay kaydı"><h2>Replay</h2>{review.replay.state === "observed" ? <a href={review.replay.data.url} target="_blank" rel="noreferrer" download className={styles.replayLink}>Replay dosyasını indir</a> : <p>Replay bu maç için kullanılamıyor.</p>}</section>
        <section className={styles.surface}><h2>Kayıtlı değerler</h2><p>{review.earlyDeath.state === "observed" ? review.earlyDeath.value ? "On dakikadan önce doğrulanmış bir ölüm kaydedildi." : "On dakikadan önce doğrulanmış bir ölüm kaydedilmedi." : "Erken ölüm kapsamı kullanılamıyor."}</p><p className={styles.muted}>Ölçüm ne kaydedildiğini açıklar; nedenini belirlemez.</p><h2>{review.referenceMatches.length} önceki maç</h2><p>İncelenen maç ve sonraki maçlar bu karşılaştırmaya dahil değildir.</p><details><summary>Önceki maçları göster ({review.referenceMatches.length})</summary><MatchList {...listProps} queue={review.scope.queue} role={review.scope.role} championId={review.scope.championId} matches={review.referenceMatches} title="Önceki maçlar" /></details></section>
        <Link className={styles.action} href={chrome.navigation.overviewHref}>Genel bakışa dön</Link>
      </>;
    }
    case "progress": {
      const { progress } = model;
      const { activeFocus, sinceStart } = progress;
      const unit = activeFocus?.metricId === "M01.lane-farm" ? " CS" : "";
      return <>
        <div className={styles.pageTitle}><h1>Başlangıç çizgisini sabit tutun.</h1><p>Güncel form pencereyle birlikte değişir. Seçtiğiniz odak ise dondurulmuş bir bazdan başlar.</p></div>
        <div className={`${styles.baselines} progress-grid`}>
          <section className={styles.frozen} aria-label="Dondurulmuş başlangıç bazı"><h2>{activeFocus?.topic ?? "Henüz baz yok"}</h2><p>Dondurulmuş başlangıç bazı</p><strong className={styles.measure}>{activeFocus?.baseline.value ?? "Baz henüz kullanılamıyor"}{activeFocus?.baseline.value !== undefined ? unit : ""}</strong>{activeFocus && <p>{activeFocus.baseline.validObservationCount} geçerli değer.</p>}</section>
          <section className={styles.since} aria-label="Bu odağı seçtiğinizden beri"><h2>Bu odağı seçtiğinizden beri</h2>{activeFocus ? <><strong className={styles.measure}>{sinceStart.value ?? "Yeterli veri yok"}{sinceStart.value !== undefined ? unit : ""}</strong><p>{sinceStart.validObservationCount} geçerli değer, {sinceStart.eligibleMatchCount} uygun maç.</p><p className={styles.muted}>Sayısal bir değişim, genel gelişimi veya bu uygulamanın etkisini kanıtlamaz.</p></> : <p>Hazır olduğunuzda bir çalışma kartı seçin. Kartı açmak takibi başlatmaz.</p>}</section>
        </div>
        <FocusPanel {...listProps} {...progress} />
        <section className={styles.surface}><h2>Hareketli pencere</h2><p>Güncel on dakikalık {farmLabel} medyanı: <strong>{progress.currentFarm.value === undefined ? "Kullanılamıyor" : `${progress.currentFarm.value} CS`}</strong> ({progress.currentFarm.validObservationCount} geçerli değer).</p><p>Önceki medyan: <strong>{progress.previousFarm.value === undefined ? "Kullanılamıyor" : `${progress.previousFarm.value} CS`}</strong> ({progress.previousFarm.validObservationCount} geçerli değer).</p><p className={styles.muted}>Bu görünüm, maçlar iki pencereye girip çıktıkça değişir.</p></section>
      </>;
    }
  }
}
