import type { FocusRecord } from "@/src/domain/types";

const STORAGE_KEY = "lol-coach:focus:v1";
type StoredFocusState = { version: 1; records: FocusRecord[] };

function isFocusRecord(value: unknown): value is FocusRecord {
  return typeof value === "object" && value !== null && "id" in value && "learnerId" in value;
}

export function createFocusStore(storage: Storage): {
  load: (learnerId: string) => FocusRecord[];
  save: (learnerId: string, focus: FocusRecord) => void;
  clear: (learnerId: string) => void;
} {
  function read(): StoredFocusState {
    try {
      const parsed = JSON.parse(storage.getItem(STORAGE_KEY) ?? "null") as Partial<StoredFocusState> | null;
      if (parsed?.version !== 1 || !Array.isArray(parsed.records)) return { version: 1, records: [] };
      return { version: 1, records: parsed.records.filter(isFocusRecord) };
    } catch {
      return { version: 1, records: [] };
    }
  }

  function write(state: StoredFocusState) {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  return {
    load: (learnerId) => read().records.filter((focus) => focus.learnerId === learnerId),
    save: (learnerId, focus) => {
      const state = read();
      const records = state.records.filter((candidate) => candidate.learnerId !== learnerId || candidate.id !== focus.id);
      write({ version: 1, records: [...records, { ...focus, learnerId }] });
    },
    clear: (learnerId) => write({ version: 1, records: read().records.filter((focus) => focus.learnerId !== learnerId) }),
  };
}

export function browserFocusStore() {
  return typeof window === "undefined" ? undefined : createFocusStore(window.localStorage);
}

export function browserLearnerId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  const key = "lol-coach:learner:v1";
  const current = window.localStorage.getItem(key);
  if (current) return current;
  const created = window.crypto.randomUUID();
  window.localStorage.setItem(key, created);
  return created;
}
