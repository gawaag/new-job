"use client";

import { useMemo, useState } from "react";
import { analyzeAts, confirmAddSkill } from "@/lib/skills/ats-analyzer";
import { measureSheetOverflow } from "@/lib/cv-autofit";
import type { Job, ResumeData } from "@/lib/types";

export function AtsPanel({
  resume,
  job,
  onAddSkill,
}: {
  resume: ResumeData;
  job: Job;
  onAddSkill: (next: ResumeData) => void;
}) {
  const [pending, setPending] = useState("");
  const report = useMemo(() => {
    let measured: boolean | undefined;
    if (typeof document !== "undefined") {
      const sheet = document.querySelector<HTMLElement>(".sheet");
      if (sheet) measured = measureSheetOverflow(sheet).overflow <= 2;
    }
    return analyzeAts(resume, job, measured);
  }, [resume, job]);

  return (
    <article className="card stack">
      <h2>Score pour les logiciels de recrutement</h2>
      <p className="ats-score">{report.score} / 100</p>
      <p>{report.actionVerbLabel}</p>
      <p>{report.onePageLabel}</p>
      <div>
        <h3>Mots de l&apos;offre déjà présents</h3>
        <p className="chip-row">
          {report.present.length ? (
            report.present.map((item) => (
              <span className="chip kw-present" key={item}>
                {item}
              </span>
            ))
          ) : (
            <span className="muted">Aucun mot-clé de l&apos;offre n&apos;a été retrouvé tel quel.</span>
          )}
        </p>
      </div>
      <div>
        <h3>Mots de l&apos;offre absents du CV</h3>
        <p className="chip-row">
          {report.missing.length ? (
            report.missing.map((item) => (
              <button className="chip kw-missing" type="button" key={item} onClick={() => setPending(item)}>
                {item}
              </button>
            ))
          ) : (
            <span className="muted">Tous les mots retenus sont déjà dans le CV.</span>
          )}
        </p>
        <p className="muted">Un mot n&apos;est ajouté aux compétences que si vous confirmez l&apos;avoir vraiment.</p>
      </div>
      {pending ? (
        <div className="nested-card stack">
          <p>
            Ajouter « {pending} » à vos compétences ? Confirmez seulement si vous l&apos;avez vraiment.
          </p>
          <div className="toolbar">
            <button
              className="btn"
              type="button"
              onClick={() => {
                onAddSkill(confirmAddSkill(resume, pending));
                setPending("");
              }}
            >
              Oui, je l&apos;ai
            </button>
            <button className="btn secondary" type="button" onClick={() => setPending("")}>
              Non, ne pas ajouter
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
