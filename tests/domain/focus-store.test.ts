import { describe, expect, it } from "vitest";
import { createFocusStore } from "@/src/client/focus-store";
import type { FocusRecord } from "@/src/domain/types";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(key: string) { return this.values.get(key) ?? null; }
  key(index: number) { return [...this.values.keys()][index] ?? null; }
  removeItem(key: string) { this.values.delete(key); }
  setItem(key: string, value: string) { this.values.set(key, value); }
}

const focus = { id: "focus-1", learnerId: "learner-a" } as FocusRecord;

describe("local focus store", () => {
  it("round-trips records by learner key", () => {
    const store = createFocusStore(new MemoryStorage());

    store.save("learner-a", focus);

    expect(store.load("learner-a")).toEqual([focus]);
    expect(store.load("learner-b")).toEqual([]);
  });

  it("clears only the selected learner's records", () => {
    const storage = new MemoryStorage();
    const store = createFocusStore(storage);
    store.save("learner-a", focus);
    store.save("learner-b", { ...focus, id: "focus-2", learnerId: "learner-b" });

    store.clear("learner-a");

    expect(store.load("learner-a")).toEqual([]);
    expect(store.load("learner-b")).toHaveLength(1);
  });

  it("treats malformed local data as empty", () => {
    const storage = new MemoryStorage();
    storage.setItem("lol-coach:focus:v1", "not-json");

    expect(createFocusStore(storage).load("learner-a")).toEqual([]);
  });
});
