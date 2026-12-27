"use client";

import type { CvAlert } from "@/lib/skills/cv-cleaner";
import type { ResumeData } from "@/lib/types";

export function ImportReview({
  resume,
  alerts,
  onChange,
  onConfirm,
  onCancel,
}: {
  resume: ResumeData;
  alerts: CvAlert[];
  onChange: (next: ResumeData) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <article className="card stack import-review">
      <h2>Vérifier la lecture du CV</h2>
      <p className="muted">Corrigez un champ mal lu, puis enregistrez. Rien n’est inventé : uniquement le texte du fichier.</p>
      {alerts.length ? (
        <ul className="alert-list">
          {alerts.map((alert) => (
            <li key={`${alert.field}-${alert.message}`}>{alert.message}</li>
          ))}
        </ul>
      ) : (
        <p className="ok">Aucun problème évident. Vérifiez quand même le nom, le titre et les entreprises.</p>
      )}
      <label>
        Prénom
        <input
          value={resume.identite.prenom}
          onChange={(event) => onChange({ ...resume, identite: { ...resume.identite, prenom: event.target.value } })}
        />
      </label>
      <label>
        Nom
        <input
          value={resume.identite.nom}
          onChange={(event) => onChange({ ...resume, identite: { ...resume.identite, nom: event.target.value } })}
        />
      </label>
      <label>
        Titre du poste
        <input
          value={resume.identite.titre_poste}
          onChange={(event) => onChange({ ...resume, identite: { ...resume.identite, titre_poste: event.target.value } })}
        />
      </label>
      <label>
        E-mail
        <input
          value={resume.contact.email}
          onChange={(event) => onChange({ ...resume, contact: { ...resume.contact, email: event.target.value } })}
        />
      </label>
      <label>
        Téléphone
        <input
          value={resume.contact.telephone}
          onChange={(event) => onChange({ ...resume, contact: { ...resume.contact, telephone: event.target.value } })}
        />
      </label>
      {resume.experiences.map((item, index) => (
        <div className="nested-card stack" key={index}>
          <strong>Expérience {index + 1}</strong>
          <label>
            Poste
            <input
              value={item.poste}
              onChange={(event) => {
                const experiences = resume.experiences.map((row, i) => (i === index ? { ...row, poste: event.target.value } : row));
                onChange({ ...resume, experiences });
              }}
            />
          </label>
          <label>
            Entreprise
            <input
              value={item.entreprise}
              onChange={(event) => {
                const experiences = resume.experiences.map((row, i) =>
                  i === index ? { ...row, entreprise: event.target.value } : row,
                );
                onChange({ ...resume, experiences });
              }}
            />
          </label>
        </div>
      ))}
      <div className="toolbar">
        <button className="btn" type="button" onClick={onConfirm}>
          Enregistrer ce CV
        </button>
        <button className="btn secondary" type="button" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </article>
  );
}
