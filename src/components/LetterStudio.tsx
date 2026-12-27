"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import {
  BLOCK_LABELS_FR,
  LETTER_BLOCKS,
  LETTER_TONES,
  TONE_LABELS_FR,
  assembleLetter,
  generateCoverLetter,
  regenerateLetterBlock,
  type LetterBlockId,
  type LetterDraft,
  type LetterLang,
  type LetterTone,
} from "@/lib/cover-letter-engine";
import type { Job, ResumeData } from "@/lib/types";

export function LetterStudio({
  resume,
  job,
  lang,
  onChange,
}: {
  resume: ResumeData;
  job: Job;
  lang: LetterLang;
  onChange: (next: string) => void;
}) {
  const [tone, setTone] = useState<LetterTone>("corporate");
  const [draft, setDraft] = useState<LetterDraft | null>(null);

  const input = useMemo(() => ({ resume, job, tone, lang }), [resume, job, tone, lang]);

  useEffect(() => {
    const next = generateCoverLetter({ resume, job, tone, lang });
    setDraft(next);
    onChange(assembleLetter(next));
    // Parent saves the assembled letter; regenerating on tone/lang/resume/job is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resume, job, tone, lang]);

  function publish(next: LetterDraft) {
    setDraft(next);
    onChange(assembleLetter(next));
  }

  function updateBlock(block: LetterBlockId, text: string) {
    if (!draft) return;
    publish({ ...draft, blocks: { ...draft.blocks, [block]: text } });
  }

  if (!draft) {
    return (
      <article className="card stack">
        <h2>Lettre de motivation</h2>
        <p className="muted">Préparation de la lettre…</p>
      </article>
    );
  }

  const assembled = assembleLetter(draft);

  return (
    <article className="card stack">
      <h2>Lettre de motivation</h2>
      <p className="muted">Quatre blocs modifiables. Les faits viennent uniquement de votre CV et de l&apos;offre.</p>
      <div>
        <p className="muted" style={{ marginBottom: 8 }}>
          Ton
        </p>
        <div className="toolbar" style={{ marginTop: 0 }}>
          {LETTER_TONES.map((id) => (
            <button
              key={id}
              type="button"
              className={`btn secondary ${tone === id ? "active-template" : ""}`}
              onClick={() => setTone(id)}
            >
              {TONE_LABELS_FR[id]}
            </button>
          ))}
        </div>
      </div>
      <label>
        En-tête
        <textarea rows={5} value={`${draft.header}\n\n${draft.greeting}`} readOnly />
      </label>
      {LETTER_BLOCKS.map((block) => (
        <div className="nested-card stack" key={block}>
          <strong>{BLOCK_LABELS_FR[block]}</strong>
          <textarea rows={5} value={draft.blocks[block]} onChange={(event) => updateBlock(block, event.target.value)} />
          <div className="toolbar">
            <button
              className="btn secondary"
              type="button"
              onClick={() => publish(regenerateLetterBlock(draft, input, block))}
            >
              Autre formulation
            </button>
          </div>
        </div>
      ))}
      <label>
        Signature
        <textarea rows={3} value={draft.signature} readOnly />
      </label>
      <CopyButton text={assembled} />
    </article>
  );
}
