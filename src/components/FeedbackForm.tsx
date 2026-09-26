"use client";

import { useState } from "react";
import type { Feedback, FeedbackCategory } from "@/src/domain/types";

const STORAGE_KEY = "lol-coach:feedback:v1";
const categories: Array<{ value: FeedbackCategory; label: string }> = [
  { value: "wrong-role", label: "Rol yanlış" },
  { value: "wrong-value", label: "Değer yanlış görünüyor" },
  { value: "bad-comparison", label: "Karşılaştırma kullanışlı değil" },
  { value: "unclear-suggestion", label: "Öneri anlaşılmıyor" },
];

function feedbackTimeMs() {
  return Date.now();
}

function saveLocally(feedback: Feedback) {
  try {
    const previous = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]") as unknown;
    const records = Array.isArray(previous) ? previous : [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...records, feedback]));
  } catch {
    throw new Error("Yerel geri bildirim depolaması kullanılamıyor.");
  }
}

export function FeedbackForm({ findingId, findingVersion, scopeId }: { findingId: string; findingVersion: string; scopeId: string }) {
  const [category, setCategory] = useState<FeedbackCategory>("unclear-suggestion");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<string>();

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(undefined);
    const feedback: Feedback = { findingId, findingVersion, scopeId, category, ...(note.trim() ? { note: note.trim() } : {}), createdAtMs: feedbackTimeMs() };
    try {
      const response = await fetch("/api/feedback", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(feedback) });
      if (!response.ok) throw new Error("Geri bildirim doğrulanamadı.");
      saveLocally(feedback);
      setStatus("İnceleme için yerel olarak kaydedildi.");
      setNote("");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Geri bildirim kaydedilemedi.");
    }
  };

  return <form className="feedback-form" onSubmit={submit} aria-label="Bulgu geri bildirimi">
    <div><p className="card-kicker">Bu bulgunun incelenmesine yardım et</p><h3>İşaretlemek istediğin bir şey var mı?</h3></div>
    <label>Kategori<select value={category} onChange={(event) => setCategory(event.target.value as FeedbackCategory)}>{categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
    <label>Not <span className="optional-label">isteğe bağlı</span><textarea value={note} maxLength={1000} onChange={(event) => setNote(event.target.value)} rows={3} /></label>
    <button type="submit" className="quiet-button">Geri bildirimi yerel olarak kaydet</button>
    {status && <p className="feedback-status" role="status">{status}</p>}
  </form>;
}
