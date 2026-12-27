"use client";

import { useEffect, useState } from "react";
import { downloadOriginalCv, loadOriginalCvFile, loadOriginalCvMeta, type OriginalCvMeta } from "@/lib/original-cv";

export function OriginalCvPreview({
  profileId,
  rawText,
  compact = false,
}: {
  profileId?: string;
  rawText?: string;
  compact?: boolean;
}) {
  const [meta, setMeta] = useState<OriginalCvMeta | null>(null);
  const [url, setUrl] = useState("");
  const [text, setText] = useState(rawText || "");
  const [error, setError] = useState("");

  useEffect(() => {
    let objectUrl = "";
    let cancelled = false;
    async function load() {
      const nextMeta = loadOriginalCvMeta(profileId);
      const blob = await loadOriginalCvFile(profileId);
      if (cancelled) return;
      setMeta(nextMeta);
      if (!blob || !nextMeta) {
        setText(rawText || "");
        setUrl("");
        return;
      }
      if (nextMeta.mime === "application/pdf" || nextMeta.filename.toLowerCase().endsWith(".pdf")) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
        setText("");
        return;
      }
      setUrl("");
      if (nextMeta.filename.toLowerCase().endsWith(".txt")) {
        setText(await blob.text());
        return;
      }
      setText(rawText || "Le fichier Word d'origine est conservé. Téléchargez-le pour le voir tel quel.");
    }
    load().catch((err: Error) => {
      if (!cancelled) setError(err.message);
    });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profileId, rawText]);

  return (
    <article className={`card stack original-cv-preview${compact ? " compact" : ""}`}>
      <h2>CV d&apos;origine</h2>
      <p className="muted">
        {meta ? `Fichier conservé : ${meta.filename}. Aucun modèle n'a été appliqué.` : "Le fichier envoyé est conservé tel quel."}
      </p>
      {error ? <p className="error">{error}</p> : null}
      {url ? (
        <iframe className="original-cv-frame" title="Aperçu du CV d'origine" src={url} />
      ) : (
        <pre className="original-cv-text">{text || "Aperçu du texte d'origine."}</pre>
      )}
      <button
        className="btn"
        type="button"
        onClick={() => {
          downloadOriginalCv(profileId).catch((err: Error) => setError(err.message));
        }}
      >
        Télécharger le CV d&apos;origine
      </button>
    </article>
  );
}
