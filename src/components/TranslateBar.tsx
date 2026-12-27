"use client";

import type { TranslateProgress } from "@/lib/translator";

export function TranslateBar({
  busy,
  progress,
  currentLang,
  onTranslate,
}: {
  busy: boolean;
  progress: TranslateProgress | null;
  currentLang: "fr" | "en";
  onTranslate: (target: "fr" | "en") => void;
}) {
  return (
    <div className="stack">
      <div className="toolbar">
        <button className="btn" type="button" disabled={busy} onClick={() => onTranslate("en")}>
          Traduire tout en anglais
        </button>
        <button className="btn secondary" type="button" disabled={busy} onClick={() => onTranslate("fr")}>
          Traduire tout en français
        </button>
      </div>
      <p className="muted">
        {currentLang === "en"
          ? "Version anglaise affichée. Vous pouvez la corriger sans modifier le CV français."
          : "Version française affichée. La traduction reste dans le navigateur, sans service payant."}
      </p>
      {progress ? (
        <div>
          <p className="muted">{progress.status}</p>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${Math.min(100, Math.max(0, progress.progress))}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
