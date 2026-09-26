"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { AnalysisViewModel, FindingViewModel, MatchReviewViewModel } from "@/src/domain/analysis";
import { createRegistry, focusOptionsFor, studyCard, type FocusOption } from "@/src/domain/registry";
import { sameScope } from "@/src/domain/scope";
import { earlyDeathObservation, earlyFarmObservation, summarizeNumeric } from "@/src/domain/metrics";
import { createFocus, matchesSinceFocusStart, transitionFocus } from "@/src/domain/focus";
import type { FocusRecord, MetricObservation, Queue, Role } from "@/src/domain/types";
import { browserFocusStore, browserLearnerId } from "@/src/client/focus-store";
import { DesignRenderer } from "@/src/components/designs/DesignRenderer";
import { DEFAULT_DESIGN, pageQuery, parseDesignVariant, updateDesignUrl, type DesignVariant } from "@/src/presentation/design";
import type { DataMode, DesignChrome, DesignPageModel, ProgressScreenModel, SourceState as ScreenSourceState } from "@/src/components/designs/types";

type View = "overview" | "review" | "progress";

function currentTimeMs() {
  return Date.now();
}

function scopeQuery(queue: Queue, role: Role, championId: string, mode: DataMode, riotId: string, server: string): string {
  const params = new URLSearchParams({ queue, role });
  if (championId.trim()) params.set("champion", championId.trim());
  if (mode === "live") {
    params.set("mode", "live");
    params.set("riotId", riotId);
    params.set("server", server);
  }
  return params.toString();
}

export function CoachApp({ initialView = "overview", matchId, studyId, initialDesign = DEFAULT_DESIGN, initialQueue = "solo", initialRole = "mid", initialMode = "demo", initialRiotId = "Mira#DEMO", initialServer = "TR1", initialChampion = "", initialLanding = false }: { initialView?: View; matchId?: string; studyId?: string; initialDesign?: DesignVariant; initialQueue?: Queue; initialRole?: Role; initialMode?: DataMode; initialRiotId?: string; initialServer?: string; initialChampion?: string; initialLanding?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const designValues = searchParams.getAll("design");
  const designFromUrl = designValues.length === 0
    ? initialDesign
    : parseDesignVariant(designValues.length === 1 ? designValues[0] : designValues);
  const [designState, setDesignState] = useState({ urlValue: designFromUrl, selected: designFromUrl });
  if (designState.urlValue !== designFromUrl) setDesignState({ urlValue: designFromUrl, selected: designFromUrl });
  const design = designState.urlValue === designFromUrl ? designState.selected : designFromUrl;
  const [queue, setQueue] = useState<Queue>(initialQueue);
  const [role, setRole] = useState<Role>(initialRole);
  const [championId, setChampionId] = useState(initialChampion);
  const [view] = useState<View>(initialView);
  const [hasSearched, setHasSearched] = useState(!initialLanding);
  const [riotId, setRiotId] = useState(initialRiotId);
  const [server, setServer] = useState(initialServer.toUpperCase());
  const [lookup, setLookup] = useState<{ mode: DataMode; riotId: string; server: string; championId: string }>({ mode: initialMode, riotId: initialRiotId, server: initialServer.toUpperCase(), championId: initialChampion });
  const [analysis, setAnalysis] = useState<AnalysisViewModel>();
  const [review, setReview] = useState<MatchReviewViewModel>();
  const [selectedEventId, setSelectedEventId] = useState<string>();
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">(initialLanding ? "idle" : "loading");
  const [error, setError] = useState<string>();
  const [selectedFinding, setSelectedFinding] = useState<AnalysisViewModel["findings"][number]>();
  const [focusRecords, setFocusRecords] = useState<FocusRecord[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const evidenceButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const learner = browserLearnerId();
    const store = browserFocusStore();
    Promise.resolve().then(() => {
      if (learner && store) setFocusRecords(store.load(learner));
    });
  }, []);

  useEffect(() => {
    if (!hasSearched || view === "review") return;
    let cancelled = false;
    const params = new URLSearchParams({ queue, role });
    if (championId.trim()) params.set("champion", championId.trim());
    const endpoint = lookup.mode === "live"
      ? `/api/live/analysis?${scopeQuery(queue, role, championId, lookup.mode, lookup.riotId, lookup.server)}`
      : `/api/demo/analysis?${params}`;
    fetch(endpoint)
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => ({})) as { error?: string; reason?: string };
          throw new Error(payload.error ?? payload.reason ?? (lookup.mode === "live" ? "Canlı kapsam hazırlanamadı." : "Demo kapsamı hazırlanamadı."));
        }
        return response.json() as Promise<AnalysisViewModel>;
      })
      .then((data) => { if (!cancelled) { setAnalysis(data); setStatus("ready"); } })
      .catch((reason: unknown) => { if (!cancelled) { setError(reason instanceof Error ? reason.message : "Analiz kullanılamıyor."); setStatus("error"); } });
    return () => { cancelled = true; };
  }, [hasSearched, view, queue, role, championId, lookup.mode, lookup.riotId, lookup.server, reloadKey]);

  useEffect(() => {
    if (view !== "review" || !matchId) return;
    let cancelled = false;
    const reviewParams = scopeQuery(queue, role, championId, lookup.mode, lookup.riotId, lookup.server);
    const endpoint = lookup.mode === "live" ? `/api/live/match/${matchId}?${reviewParams}` : `/api/demo/match/${matchId}?${new URLSearchParams({ champion: championId }).toString()}`;
    fetch(endpoint)
      .then(async (response) => {
        if (!response.ok) {
          const payload = await response.json().catch(() => ({})) as { error?: string; reason?: string };
          throw new Error(payload.error ?? payload.reason ?? "Bu maç incelemesi kullanılamıyor.");
        }
        return response.json() as Promise<MatchReviewViewModel>;
      })
      .then((data) => { if (!cancelled) { setReview(data); setQueue(data.scope.queue); setRole(data.scope.role); setChampionId(data.scope.championId ?? ""); setStatus("ready"); } })
      .catch((reason: unknown) => { if (!cancelled) { setError(reason instanceof Error ? reason.message : "Bu maç incelemesi kullanılamıyor."); setStatus("error"); } });
    return () => { cancelled = true; };
  }, [matchId, view, queue, role, championId, lookup.mode, lookup.riotId, lookup.server]);

  const closeEvidence = () => {
    setSelectedFinding(undefined);
    window.setTimeout(() => evidenceButton.current?.focus(), 0);
  };

  const resetLoadedData = () => {
    setAnalysis(undefined);
    setReview(undefined);
    setSelectedFinding(undefined);
    setError(undefined);
    setStatus("loading");
  };

  const replaceScopeUrl = (nextQueue: Queue, nextRole: Role, nextChampion: string, nextMode = lookup.mode, nextRiotId = lookup.riotId, nextServer = lookup.server, targetPath = pathname === "/" || view === "review" ? "/overview" : pathname ?? "/overview") => {
    router.replace(`${targetPath}?${pageQuery(scopeQuery(nextQueue, nextRole, nextChampion, nextMode, nextRiotId, nextServer), design)}`, { scroll: false });
  };

  const startLookup = (mode: DataMode, nextRiotId: string, nextServer: string, nextChampion = championId, nextQueue = queue, nextRole = role) => {
    const normalizedChampion = nextChampion.trim();
    const normalizedServer = nextServer.toUpperCase();
    setHasSearched(true);
    resetLoadedData();
    setRiotId(nextRiotId);
    setServer(normalizedServer);
    setQueue(nextQueue);
    setRole(nextRole);
    setChampionId(normalizedChampion);
    setLookup({ mode, riotId: nextRiotId, server: normalizedServer, championId: normalizedChampion });
    replaceScopeUrl(nextQueue, nextRole, normalizedChampion, mode, nextRiotId, normalizedServer);
  };

  const changeQueue = (nextQueue: Queue) => {
    if (nextQueue === queue) return;
    setError(undefined);
    setStatus("loading");
    setQueue(nextQueue);
    replaceScopeUrl(nextQueue, role, championId);
  };

  const changeRole = (nextRole: Role) => {
    if (nextRole === role) return;
    setError(undefined);
    setStatus("loading");
    setRole(nextRole);
    replaceScopeUrl(queue, nextRole, championId);
  };

  const changeChampion = (nextChampion: string) => {
    const normalizedChampion = nextChampion.trim();
    if (normalizedChampion.toLowerCase() === championId.trim().toLowerCase()) return;
    setError(undefined);
    setStatus("loading");
    setChampionId(normalizedChampion);
    replaceScopeUrl(queue, role, normalizedChampion);
  };

  const changeDesign = (nextDesign: DesignVariant) => {
    if (nextDesign === design) return;
    setDesignState({ urlValue: designFromUrl, selected: nextDesign });
    router.replace(updateDesignUrl(window.location.href, nextDesign), { scroll: false });
  };

  const retryAnalysis = () => {
    setError(undefined);
    setStatus("loading");
    setReloadKey((value) => value + 1);
  };

  const sourceState: ScreenSourceState = status === "loading"
    ? "loading"
    : status === "error"
      ? "unavailable"
      : analysis?.completeness === "partial"
        ? "partial"
        : analysis?.completeness === "stale"
          ? "stale"
            : analysis?.completeness === "unavailable"
              ? "unavailable"
            : analysis && (analysis.completeness === "unresolved" || analysis.coverage.discovery !== "complete")
              ? "unresolved"
              : "ready";

  const displayedPlayer = analysis?.player ? `${analysis.player.gameName}#${analysis.player.tagLine}` : lookup.riotId;
  const displayedServer = analysis?.player?.server ?? lookup.server;
  const displayedRouting = analysis?.player?.routingContext === "europe" ? "Avrupa" : analysis?.player?.routingContext === "americas" ? "Amerika" : analysis?.player?.routingContext === "asia" ? "Asya" : analysis?.player?.routingContext === "sea" ? "Güneydoğu Asya" : "Bölge";
  const navigationQuery = pageQuery(scopeQuery(queue, role, championId, lookup.mode, lookup.riotId, lookup.server), design);
  const chrome: DesignChrome = {
    activePage: !hasSearched ? "landing" as const : view,
    design,
    onDesignChange: changeDesign,
    player: { label: displayedPlayer, server: displayedServer, routingLabel: displayedRouting },
    scope: { queue, role, championId, onQueueChange: changeQueue, onRoleChange: changeRole, onChampionChange: changeChampion },
    mode: lookup.mode,
    sourceState,
    navigation: {
      overviewHref: `/overview?${navigationQuery}`,
      progressHref: `/progress?${navigationQuery}`,
      landingHref: `/?${navigationQuery}`,
    },
    lookup: {
      riotId,
      server,
      onRiotIdChange: setRiotId,
      onServerChange: setServer,
      onSearch: (nextRiotId: string, nextServer: string, nextQueue: Queue, nextRole: Role, nextChampion: string) => startLookup("live", nextRiotId, nextServer, nextChampion, nextQueue, nextRole),
      onDemo: () => startLookup("demo", "Mira#DEMO", "TR1"),
    },
    notice: status === "loading" && analysis ? { tone: "info" as const, message: "Yeni analiz kapsamı hazırlanıyor; önceki sonuçlar korunuyor." } : undefined,
  };
  const onEvidence = (finding: FindingViewModel, button: HTMLButtonElement) => {
    evidenceButton.current = button;
    setSelectedFinding(finding);
  };
  const pageModel: DesignPageModel = !hasSearched
    ? { kind: "landing", chrome }
    : status === "error"
      ? { kind: "error", chrome, message: error ?? "Analiz kullanılamıyor." }
      : status === "loading" && !analysis
        ? { kind: "loading", chrome, mode: lookup.mode, progressPlaceholder: view === "progress" }
        : view === "review" && review
          ? { kind: "review", chrome, review, selectedEventId, onSelectedEventChange: setSelectedEventId }
          : view === "progress" && analysis
            ? { kind: "progress", chrome, progress: buildProgressScreenModel({ analysis, focusRecords, studyId, onFocusRecordsChange: setFocusRecords }) }
            : view === "progress"
              ? { kind: "progress-placeholder", chrome }
              : analysis
                ? { kind: "overview", chrome, analysis, selectedFinding, onRetry: retryAnalysis, onEvidence, onCloseEvidence: closeEvidence }
                : { kind: "loading", chrome, mode: lookup.mode, progressPlaceholder: false };

  return <DesignRenderer model={pageModel} />;
}

function observationsForFocus(focus: FocusRecord, matches: AnalysisViewModel["eligibleMatches"]): MetricObservation<number>[] {
  return matches.flatMap((match) => {
    if (focus.metricId === "M01.lane-farm") {
      const observation = earlyFarmObservation(match, { maxAgeSec: 30 });
      return observation.value === undefined ? [] : [{ ...observation, value: observation.value }];
    }
    if (focus.metricId === "M04.early-death") {
      const observation = earlyDeathObservation(match);
      return observation.value === undefined ? [] : [{ ...observation, value: observation.value ? 1 : 0, metricId: focus.metricId }];
    }
    return [];
  });
}

function baselineForOption(option: FocusOption, analysis: AnalysisViewModel) {
  if (option.metricId === "M01.lane-farm") return { value: analysis.metrics.farm.current.value, state: analysis.metrics.farm.current.value === undefined ? "insufficient-evidence" as const : "observed" as const, validObservationCount: analysis.metrics.farm.current.count, matchIds: analysis.coverage.currentIds };
  if (option.metricId === "M04.early-death") {
    const values = analysis.eligibleMatches.slice(0, 10).map(earlyDeathObservation).filter((item) => item.state === "observed" && item.value !== undefined).map((item) => item.value ? 1 : 0);
    const summary = summarizeNumeric(values);
    return { value: summary.value, state: summary.value === undefined ? "insufficient-evidence" as const : "observed" as const, validObservationCount: summary.count, matchIds: analysis.coverage.currentIds };
  }
  return { value: undefined, state: "insufficient-evidence" as const, validObservationCount: 0, matchIds: analysis.coverage.currentIds };
}

function buildProgressScreenModel({ analysis, focusRecords, studyId, onFocusRecordsChange }: { analysis: AnalysisViewModel; focusRecords: FocusRecord[]; studyId?: string; onFocusRecordsChange: (records: FocusRecord[]) => void }): ProgressScreenModel {
  const registry = createRegistry("demo");
  const activeFocus = focusRecords.find((focus) => sameScope(focus.scope, analysis.scope) && (focus.state === "active" || focus.state === "paused" || focus.state === "review-needed"));
  const selectedOption = analysis.focusOptions.find((option) => option.contentId === studyId) ?? (activeFocus ? analysis.focusOptions.find((option) => option.contentId === activeFocus.contentId) : undefined);
  const visibleFocus = activeFocus && selectedOption ? { ...activeFocus, topic: selectedOption.title } : activeFocus;
  const selectedCard = selectedOption ? studyCard(registry, selectedOption.contentId) : undefined;
  const learner = browserLearnerId();
  const store = browserFocusStore();
  const save = (record: FocusRecord) => { if (learner && store) { store.save(learner, record); onFocusRecordsChange(store.load(learner)); } };
  const start = (option: FocusOption) => {
    const now = currentTimeMs();
    if (activeFocus) save(transitionFocus(activeFocus, "end", now));
    const baseline = baselineForOption(option, analysis);
    save(createFocus({ id: `focus-${now}`, learnerId: learner ?? "local", scope: analysis.scope, topic: option.title, metricId: option.metricId, contentId: option.contentId, contentVersion: selectedCard?.version ?? "content-v1", selectedAtMs: now, baseline: { ...baseline, capturedAtMs: now, scope: analysis.scope, metricId: option.metricId, versions: analysis.versions }, versions: analysis.versions, provenance: analysis.provenance }));
  };
  const changeActive = (action: "pause" | "resume" | "end") => { if (activeFocus) save(transitionFocus(activeFocus, action, currentTimeMs())); };
  const since = activeFocus ? matchesSinceFocusStart(activeFocus, analysis.eligibleMatches, observationsForFocus(activeFocus, analysis.eligibleMatches)) : [];
  const sinceValues = activeFocus ? observationsForFocus(activeFocus, since).map((item) => item.value as number) : [];
  const sinceSummary = summarizeNumeric(sinceValues);
  return {
    options: analysis.focusOptions,
    selectedOption,
    selectedCard,
    activeFocus: visibleFocus,
    currentFarm: { value: analysis.metrics.farm.current.value, validObservationCount: analysis.metrics.farm.current.count },
    previousFarm: { value: analysis.metrics.farm.previous.value, validObservationCount: analysis.metrics.farm.previous.count },
    sinceStart: { value: sinceSummary.value, validObservationCount: sinceSummary.count, eligibleMatchCount: since.length },
    onStart: start,
    onPause: () => changeActive("pause"),
    onResume: () => changeActive("resume"),
    onEnd: () => changeActive("end"),
    onReset: () => { if (learner && store) { store.clear(learner); onFocusRecordsChange([]); } },
  };
}
