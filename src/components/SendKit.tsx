"use client";

import { CopyButton } from "@/components/CopyButton";
import { buildSendKit } from "@/lib/skills/send-kit";
import type { Job, ResumeData } from "@/lib/types";

export function SendKit({ resume, job }: { resume: ResumeData; job: Job }) {
  const kit = buildSendKit(resume, job);
  return (
    <article className="card stack">
      <h2>Textes prêts à envoyer</h2>
      <p className="muted">Copiez le texte, puis envoyez-le vous-même. Rien n&apos;est envoyé automatiquement.</p>
      <label>
        E-mail court
        <textarea rows={10} readOnly value={kit.email} />
      </label>
      <CopyButton text={kit.email} label="Copier l'e-mail" />
      <label>
        Message LinkedIn
        <textarea rows={5} readOnly value={kit.linkedin} />
      </label>
      <CopyButton text={kit.linkedin} label="Copier le message LinkedIn" />
      <label>
        Relance J+7
        <textarea rows={8} readOnly value={kit.followup} />
      </label>
      <CopyButton text={kit.followup} label="Copier la relance" />
      <label>
        Message HelloWork
        <textarea rows={8} readOnly value={kit.hellowork} />
      </label>
      <p className="muted">Copiez ce message, puis envoyez-le vous-même sur HelloWork.</p>
      <CopyButton text={kit.hellowork} label="Copier le message HelloWork" />
    </article>
  );
}
