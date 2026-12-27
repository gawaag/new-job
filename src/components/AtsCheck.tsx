"use client";

import { getVariant } from "@/lib/cv-catalog";
import { blockFilled } from "@/lib/resume";
import type { ResumeData } from "@/lib/types";

export function AtsCheck({ data }: { data: ResumeData }) {
  const variant = getVariant(data.theme.template);
  const tips: string[] = [];
  if (variant.group !== "ats" && data.theme.photoVisible && data.identite.photo_url) {
    tips.push("Pour un dépôt en ligne, un modèle ATS sans photo est souvent plus sûr.");
  }
  if (variant.engine !== "single-column" && variant.group !== "ats") {
    tips.push("Les modèles à une colonne se lisent plus facilement par les logiciels de recrutement.");
  }
  if (!blockFilled(data, "experiences")) tips.push("Ajoutez au moins une expérience.");
  if (!blockFilled(data, "competences")) tips.push("Ajoutez vos compétences, avec les mots de l'offre si vous les avez vraiment.");
  if (!data.contact.email && !data.contact.telephone) tips.push("Indiquez un e-mail ou un téléphone.");
  if (!tips.length) tips.push("Ce CV a les rubriques de base et un modèle simple à lire.");
  return (
    <article className="card">
      <h2>Conseils pour les logiciels de recrutement</h2>
      <ul>
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </article>
  );
}
