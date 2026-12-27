"use client";

import { CopyButton } from "@/components/CopyButton";
import { buildInterviewPrep } from "@/lib/skills/interview-prep";
import type { Job, ResumeData } from "@/lib/types";

export function InterviewPanel({ resume, job }: { resume: ResumeData; job: Job }) {
  const prep = buildInterviewPrep(resume, job);
  return (
    <article className="card stack">
      <h2>Préparer l&apos;entretien</h2>
      <div className="nested-card stack">
        <h3>Présentation en 30 secondes</h3>
        <p>{prep.pitch}</p>
        <CopyButton text={prep.pitch} label="Copier la présentation" />
      </div>
      {prep.questions.map((item) => (
        <div className="nested-card stack" key={item.question}>
          <h3>{item.question}</h3>
          <p>
            <strong>Situation. </strong>
            {item.situation}
          </p>
          <p>
            <strong>Tâche. </strong>
            {item.task}
          </p>
          <p>
            <strong>Action. </strong>
            {item.action}
          </p>
          <p>
            <strong>Résultat. </strong>
            {item.result}
          </p>
        </div>
      ))}
    </article>
  );
}
