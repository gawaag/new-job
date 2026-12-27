import { structureOffer } from "../job-structure";
import { normalize } from "../cv-parse";
import { shortenCompany } from "./humanizer";
import type { Job, ResumeData } from "../types";

export type StarOutline = {
  question: string;
  situation: string;
  task: string;
  action: string;
  result: string;
};

export type InterviewPrep = {
  questions: StarOutline[];
  pitch: string;
};

function blob(resume: ResumeData) {
  return normalize(
    [
      resume.identite.titre_poste,
      resume.competences.map((item) => item.nom).join(" "),
      resume.experiences.map((item) => `${item.poste} ${item.missions.join(" ")}`).join(" "),
    ].join(" "),
  );
}

function bestExperience(resume: ResumeData, needle: string) {
  const target = normalize(needle);
  return (
    resume.experiences.find((item) => normalize(`${item.poste} ${item.missions.join(" ")}`).includes(target)) ||
    resume.experiences[0] ||
    null
  );
}

function starFromExperience(question: string, resume: ResumeData, needle: string): StarOutline {
  const exp = bestExperience(resume, needle);
  if (!exp) {
    return {
      question,
      situation: "Aucune expérience n'est encore renseignée dans le CV.",
      task: "Complétez une expérience réelle avant l'entretien.",
      action: "N'inventez pas de mission.",
      result: "Résultat non indiqué dans le CV.",
    };
  }
  const mission = exp.missions.find((item) => normalize(item).includes(normalize(needle))) || exp.missions[0] || exp.poste;
  const result = exp.resultats.find(Boolean) || "Résultat non indiqué dans le CV.";
  return {
    question,
    situation: `${exp.poste} chez ${shortenCompany(exp.entreprise)}${exp.ville ? `, ${exp.ville}` : ""}.`,
    task: mission,
    action: mission,
    result,
  };
}

export function buildInterviewPrep(resume: ResumeData, job: Job): InterviewPrep {
  const offer = structureOffer(job);
  const text = blob(resume);
  const gaps = offer.tools.filter((tool) => tool !== "Non précisé" && !text.includes(normalize(tool)));
  const questions: string[] = [
    `Pourquoi le poste de ${job.title} chez ${shortenCompany(job.company) || "cette entreprise"} ?`,
    "Parlez-moi de votre parcours en deux minutes.",
    `Quelle mission récente se rapproche le plus de ${offer.missions[0] && offer.missions[0] !== "Non précisé" ? offer.missions[0] : job.title} ?`,
    "Comment organisez-vous vos priorités au quotidien ?",
    "Donnez un exemple de travail en équipe tiré de votre CV.",
    "Quel outil de votre CV utilisez-vous le plus souvent ?",
  ];
  if (gaps[0]) questions.push(`L'offre cite ${gaps[0]}. Où en êtes-vous vraiment sur ce point ?`);
  else questions.push("Quelle compétence de l'offre maîtrisez-vous déjà, d'après votre CV ?");
  if (resume.experiences[0]) questions.push(`Que retenez-vous de votre poste de ${resume.experiences[0].poste} ?`);
  questions.push("Avez-vous une question sur l'équipe ou les missions ?");
  questions.push("Quand seriez-vous disponible pour un entretien plus long ?");

  const outlines = questions.slice(0, 10).map((question, index) => {
    const needle = gaps[index] || offer.tools[index] || resume.experiences[0]?.poste || job.title;
    return starFromExperience(question, resume, needle);
  });

  const name = `${resume.identite.prenom} ${resume.identite.nom}`.trim();
  const latest = resume.experiences[0];
  const skills = resume.competences.slice(0, 3).map((item) => item.nom).filter(Boolean).join(", ");
  const pitch = [
    name ? `Je m'appelle ${name}.` : "",
    resume.identite.titre_poste ? `Je suis ${resume.identite.titre_poste}.` : "",
    latest ? `Dernièrement, ${latest.poste} chez ${shortenCompany(latest.entreprise)}.` : "",
    latest?.missions[0] ? latest.missions[0] : "",
    skills ? `Compétences indiquées : ${skills}.` : "",
    `Je candidate au poste de ${job.title}.`,
  ]
    .filter(Boolean)
    .join(" ");

  return { questions: outlines, pitch };
}
