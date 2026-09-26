import type { AnalysisViewModel, FindingViewModel, MatchReviewViewModel } from "@/src/domain/analysis";
import type { FocusOption, StudyCard } from "@/src/domain/registry";
import type { FocusRecord, Queue, Role } from "@/src/domain/types";
import type { DesignVariant } from "@/src/presentation/design";

export type DataMode = "demo" | "live";
export type SourceState = "loading" | "ready" | "partial" | "stale" | "unresolved" | "unavailable" | "review-needed";

export type DesignChrome = {
  activePage: "landing" | "overview" | "review" | "progress";
  design: DesignVariant;
  onDesignChange: (design: DesignVariant) => void;
  player: { label: string; server: string; routingLabel: string };
  scope: {
    queue: Queue;
    role: Role;
    championId: string;
    onQueueChange: (queue: Queue) => void;
    onRoleChange: (role: Role) => void;
    onChampionChange: (championId: string) => void;
  };
  mode: DataMode;
  sourceState: SourceState;
  navigation: { overviewHref: string; progressHref: string; landingHref: string };
  lookup: {
    riotId: string;
    server: string;
    onRiotIdChange: (value: string) => void;
    onServerChange: (value: string) => void;
    onSearch: (riotId: string, server: string, queue: Queue, role: Role, championId: string) => void;
    onDemo: () => void;
  };
  notice?: { tone: "info" | "warning" | "error"; message: string };
};

export type ProgressScreenModel = {
  options: FocusOption[];
  selectedOption?: FocusOption;
  selectedCard?: StudyCard;
  activeFocus?: FocusRecord;
  currentFarm: { value?: number; validObservationCount: number };
  previousFarm: { value?: number; validObservationCount: number };
  sinceStart: { value?: number; validObservationCount: number; eligibleMatchCount: number };
  onStart: (option: FocusOption) => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onReset: () => void;
};

type WithChrome = { chrome: DesignChrome };

export type DesignPageModel =
  | ({ kind: "landing" } & WithChrome)
  | ({ kind: "loading"; mode: DataMode; progressPlaceholder: boolean } & WithChrome)
  | ({ kind: "overview"; analysis: AnalysisViewModel; selectedFinding?: FindingViewModel; onRetry: () => void; onEvidence: (finding: FindingViewModel, button: HTMLButtonElement) => void; onCloseEvidence: () => void } & WithChrome)
  | ({ kind: "review"; review: MatchReviewViewModel; selectedEventId?: string; onSelectedEventChange: (eventId?: string) => void } & WithChrome)
  | ({ kind: "progress"; progress: ProgressScreenModel } & WithChrome)
  | ({ kind: "progress-placeholder" } & WithChrome)
  | ({ kind: "error"; message: string } & WithChrome);
