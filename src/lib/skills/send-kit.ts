import { shortenCompany } from "./humanizer";
import type { Job, ResumeData } from "../types";

function fullName(resume: ResumeData) {
  return `${resume.identite.prenom} ${resume.identite.nom}`.trim() || "Candidat";
}

function latestFact(resume: ResumeData) {
  const latest = resume.experiences[0];
  if (!latest) return "";
  const mission = latest.missions.find(Boolean);
  const company = shortenCompany(latest.entreprise);
  if (mission) return `Dans mon poste de ${latest.poste} chez ${company}, ${mission.replace(/\.$/, "")}.`;
  return `J'occupe ou j'ai occupé le poste de ${latest.poste} chez ${company}.`;
}

export function buildSendKit(resume: ResumeData, job: Job) {
  const name = fullName(resume);
  const company = shortenCompany(job.company) || "votre entreprise";
  const title = job.title;
  const fact = latestFact(resume);
  const skill = resume.competences[0]?.nom;
  const email = [
    `Objet : Candidature — ${title} — ${name}`,
    "",
    "Madame, Monsieur,",
    "",
    `Je vous adresse ma candidature au poste de ${title} chez ${company}.`,
    fact,
    skill ? `Parmi les compétences indiquées sur mon CV : ${skill}.` : "",
    "Vous trouverez mon CV et ma lettre en pièces jointes.",
    "",
    "Je reste disponible pour un entretien.",
    "",
    "Cordialement,",
    name,
    resume.contact.telephone,
    resume.contact.email,
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n");

  const linkedin = [
    `Bonjour,`,
    `Je candidate au poste de ${title} chez ${company}.`,
    fact,
    `Mon CV est à jour. Je peux vous l'envoyer ici si besoin.`,
    name,
  ]
    .filter(Boolean)
    .join(" ");

  const followup = [
    `Objet : Suivi de candidature — ${title} — ${name}`,
    "",
    "Madame, Monsieur,",
    "",
    `Je reviens vers vous au sujet de ma candidature au poste de ${title} chez ${company}, envoyée il y a une semaine.`,
    "Je reste disponible pour un échange si le poste est toujours ouvert.",
    "",
    "Cordialement,",
    name,
  ].join("\n");

  const hellowork = [
    "Bonjour,",
    "",
    `Je vous adresse ma candidature au poste de ${title} chez ${company}.`,
    "Vous trouverez mon CV et ma lettre de motivation en pièces jointes.",
    "Je reste disponible pour un entretien.",
    "",
    "Cordialement,",
    name,
  ].join("\n");

  return { email, linkedin, followup, hellowork };
}
