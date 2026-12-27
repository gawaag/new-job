"use client";

import { useEffect, useState } from "react";
import {
  activeProfileId,
  createProfile,
  deleteProfile,
  duplicateProfile,
  listProfiles,
  renameProfile,
  switchProfile,
  type ResumeProfileMeta,
} from "@/lib/client-store";
import type { ResumeData } from "@/lib/types";

export function ProfileSwitcher({ onChange }: { onChange: (resume: ResumeData) => void }) {
  const [profiles, setProfiles] = useState<ResumeProfileMeta[]>([]);
  const [activeId, setActiveId] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function sync(id = activeProfileId()) {
    const items = listProfiles();
    setProfiles(items);
    setActiveId(id);
    setName(items.find((item) => item.id === id)?.name || "");
  }

  useEffect(() => {
    sync();
  }, []);

  function apply(resume: ResumeData, id: string) {
    sync(id);
    onChange(resume);
  }

  return (
    <div className="card stack profile-switcher">
      <h2>Mes CV enregistrés</h2>
      <p className="muted">Chaque CV garde son contenu, son modèle et sa couleur. Vous pouvez en garder plusieurs.</p>
      <label>
        CV actif
        <select
          value={activeId}
          onChange={(event) => {
            const id = event.target.value;
            apply(switchProfile(id), id);
          }}
        >
          {profiles.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nom de ce CV
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <div className="toolbar">
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            try {
              renameProfile(activeId, name);
              setError("");
              sync(activeId);
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        >
          Renommer
        </button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            const id = createProfile(name.trim() ? `${name.trim()} (nouveau)` : "Nouveau CV");
            apply(switchProfile(id), id);
            setError("");
          }}
        >
          Nouveau CV
        </button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            const id = duplicateProfile(activeId);
            apply(switchProfile(id), id);
            setError("");
          }}
        >
          Dupliquer
        </button>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            try {
              const resume = deleteProfile(activeId);
              apply(resume, activeProfileId());
              setError("");
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
