"use client";

import { useRef, useState } from "react";
import { downloadDossier, importDossier, readDossierFile } from "@/lib/dossier";
import { loadResume } from "@/lib/client-store";
import type { ResumeData } from "@/lib/types";

export function DossierTools({ onImported }: { onImported: (resume: ResumeData) => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  return (
    <article className="card stack">
      <h2>Mon dossier</h2>
      <p className="muted">
        Exportez vos CV, lettres et candidatures dans un fichier JSON, puis importez-le sur un autre navigateur ou un autre
        ordinateur. Seul le compte connecté est modifié.
      </p>
      <div className="toolbar">
        <button
          className="btn"
          type="button"
          onClick={() => {
            try {
              downloadDossier();
              setError("");
              setMessage("Dossier téléchargé.");
            } catch (err) {
              setMessage("");
              setError((err as Error).message);
            }
          }}
        >
          Exporter mon dossier (.json)
        </button>
        <button className="btn secondary" type="button" onClick={() => inputRef.current?.click()}>
          Importer un dossier (.json)
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            try {
              const dossier = await readDossierFile(file);
              importDossier(dossier);
              onImported(loadResume());
              setError("");
              setMessage("Dossier importé pour ce compte.");
            } catch (err) {
              setMessage("");
              setError((err as Error).message);
            }
          }}
        />
      </div>
      {message ? <p className="ok">{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </article>
  );
}
