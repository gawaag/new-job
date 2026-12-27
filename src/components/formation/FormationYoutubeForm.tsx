"use client";

import { FormEvent, useState } from "react";
import { activityHref } from "@/lib/formation-courses";
import type { CustomYoutubeItem } from "@/lib/formation-store";
import { youtubeNocookieEmbedUrl } from "@/lib/youtube";

export function FormationYoutubeForm({
  videos,
  onAdd,
  onRemove,
  onUpdate,
}: {
  videos: CustomYoutubeItem[];
  onAdd: (title: string, url: string) => { ok: true; item: CustomYoutubeItem } | { ok: false; error: string };
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<CustomYoutubeItem>) => void;
}) {
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeTitle, setYoutubeTitle] = useState("");
  const [youtubeError, setYoutubeError] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = onAdd(youtubeTitle, youtubeUrl);
    if (!result.ok) {
      setYoutubeError(result.error);
      return;
    }
    setYoutubeUrl("");
    setYoutubeTitle("");
    setYoutubeError("");
  }

  return (
    <section className="card stack">
      <h2>Ajouter un lien YouTube</h2>
      <p className="muted">Uniquement des liens YouTube. La lecture se fait via youtube-nocookie.com.</p>
      <form className="stack" onSubmit={onSubmit}>
        <label>
          Titre (facultatif)
          <input value={youtubeTitle} onChange={(event) => setYoutubeTitle(event.target.value)} />
        </label>
        <label>
          Lien YouTube
          <input
            value={youtubeUrl}
            onChange={(event) => setYoutubeUrl(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            required
          />
        </label>
        {youtubeError ? <p className="error">{youtubeError}</p> : null}
        <button className="btn" type="submit">
          Ajouter la vidéo
        </button>
      </form>
      {videos.length ? (
        <div className="stack">
          {videos.map((video) => (
            <article className="nested-card stack" key={video.id}>
              <h3>{video.title}</h3>
              <div className="youtube-embed">
                <iframe
                  src={youtubeNocookieEmbedUrl(video.videoId)}
                  title={video.title}
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="toolbar">
                <a className="btn" href={activityHref("videos", video.id)}>
                  Ouvrir la leçon
                </a>
                <a className="btn secondary" href={video.url} target="_blank" rel="noreferrer">
                  Ouvrir
                </a>
                <button className="btn secondary" type="button" onClick={() => onRemove(video.id)}>
                  Retirer
                </button>
              </div>
              <label className="inline">
                <input
                  type="checkbox"
                  checked={video.done}
                  onChange={(event) => onUpdate(video.id, { done: event.target.checked })}
                />
                Vu / Terminé
              </label>
              <label>
                Notes personnelles
                <textarea
                  rows={3}
                  value={video.notes}
                  onChange={(event) => onUpdate(video.id, { notes: event.target.value })}
                />
              </label>
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">Aucune vidéo ajoutée pour le moment.</p>
      )}
    </section>
  );
}
