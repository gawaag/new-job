import type { LetterBlockId, LetterLang, LetterTone } from "./types";

export const BANNED_LETTER_PHRASES = [
  "c'est avec un vif intérêt",
  "c’est avec un vif intérêt",
  "tirées de mon cv",
  "tiré de mon cv",
  "tirés de mon cv",
  "indiqués sur mon cv",
  "indiqué sur mon cv",
  "figurent sur mon cv",
  "figure sur mon cv",
  "facts from my cv",
  "listed on my cv",
  "taken from my cv",
  "je me permets de",
  "votre entreprise de renom",
];

type Bank = Record<LetterLang, Record<LetterTone, Record<LetterBlockId, string[]>>>;

const FR: Record<LetterTone, Record<LetterBlockId, string[]>> = {
  corporate: {
    accroche: [
      "Je vous adresse ma candidature au poste de {title} chez {company}.",
      "Le poste de {title} chez {company} correspond au travail que je mène déjà en {sectorLabel}.",
      "Je souhaite proposer ma candidature pour le poste de {title} au sein de {company}.",
      "Votre recherche d'un profil {title} chez {company} rejoint mon parcours actuel.",
      "Je candidate au poste de {title} chez {company}, en m'appuyant sur mon expérience réelle.",
      "Le poste de {title} chez {company} reprend des missions que j'ai déjà tenues.",
      "Je vous propose mon profil pour le poste de {title} chez {company}.",
      "Votre offre de {title} chez {company} croise les responsabilités que j'exerce déjà.",
      "Je souhaite rejoindre {company} sur le poste de {title}.",
    ],
    preuves: [
      "Chez {company1}, comme {role1}, {mission1}. Chez {company2}, comme {role2}, {mission2}.",
      "Dans mon poste de {role1} chez {company1}, {mission1}. Plus récemment, chez {company2}, {mission2}.",
      "Deux missions illustrent ce lien : chez {company1}, {mission1} ; chez {company2}, {mission2}.",
      "Mon parcours le montre concrètement. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Comme {role1} chez {company1}, {mission1}. Comme {role2} chez {company2}, {mission2}.",
      "J'ai déjà tenu ce type de travail. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Voici deux exemples tirés de mes postes. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Ces missions viennent de mon expérience. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
    ],
    outils_valeur: [
      "Pour ce poste, je m'appuie notamment sur {skills}.",
      "Les outils que j'utilise déjà et qui rejoignent votre besoin sont {skills}.",
      "Côté outils et méthodes, je travaille avec {skills}.",
      "Je peux mobiliser {skills}, déjà présents dans mon parcours.",
      "Mon travail quotidien s'appuie sur {skills}.",
      "Parmi les moyens que je maîtrise pour ce type de poste : {skills}.",
      "Je retrouve dans votre offre des outils que j'utilise déjà : {skills}.",
      "Pour tenir ces missions, je m'appuie sur {skills}.",
    ],
    conclusion: [
      "Je reste disponible pour un entretien au sujet du poste de {title}.",
      "Je vous remercie de votre attention et me tiens disponible pour en parler.",
      "Un échange sur le poste de {title} chez {company} me permettrait de préciser ces éléments.",
      "Je serais disponible pour vous présenter plus concrètement ce parcours.",
      "Je vous remercie d'examiner ma candidature pour le poste de {title}.",
      "Je reste à votre disposition pour un entretien chez {company}.",
      "Je peux être contacté si un échange sur ce poste vous convient.",
      "Je suis disponible pour poursuivre cette candidature au poste de {title}.",
    ],
  },
  direct: {
    accroche: [
      "Je candidate au poste de {title} chez {company}.",
      "Le poste de {title} chez {company} reprend des missions que j'ai déjà tenues.",
      "Je postule pour {title} chez {company}.",
      "Votre offre de {title} chez {company} recoupe mon travail récent.",
      "Je vous écris pour le poste de {title} chez {company}.",
      "Le besoin de {title} chez {company} correspond à mon quotidien professionnel.",
      "Je propose ma candidature pour {title} chez {company}.",
      "Votre poste de {title} chez {company} colle à ce que je fais déjà.",
    ],
    preuves: [
      "Concrètement : chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Deux faits : chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Je l'ai déjà fait. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Exemples directs. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Dans mes postes récents : chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Voici le travail déjà réalisé. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Mon expérience est simple à relier. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
    ],
    outils_valeur: [
      "J'utilise déjà {skills}.",
      "Outils déjà en main : {skills}.",
      "Pour ce poste, je travaille avec {skills}.",
      "Je m'appuie sur {skills}.",
      "Les outils utiles ici, je les pratique déjà : {skills}.",
      "Côté pratique, je maîtrise {skills}.",
      "Je peux être opérationnel avec {skills}.",
      "Mon quotidien inclut {skills}.",
    ],
    conclusion: [
      "Je suis disponible pour un entretien sur le poste de {title}.",
      "Dites-moi si un échange vous convient pour le poste de {title}.",
      "Je peux préciser ces missions lors d'un entretien.",
      "Je reste joignable pour en parler.",
      "Un entretien me permettrait d'aller droit au concret.",
      "Je suis disponible rapidement pour le poste de {title}.",
      "Merci de votre lecture. Je peux en parler quand vous voulez.",
      "Je reste disponible pour la suite concernant {title} chez {company}.",
    ],
  },
  dynamique: {
    accroche: [
      "Le poste de {title} chez {company} m'intéresse parce qu'il rejoint mon quotidien professionnel.",
      "Je vous propose mon profil pour le poste de {title} chez {company}.",
      "Je souhaite apporter mon expérience au poste de {title} chez {company}.",
      "Votre recherche d'un {title} chez {company} croise les missions déjà menées de mon côté.",
      "Le poste de {title} chez {company} donne envie d'avancer sur des sujets que je connais déjà.",
      "Je candidate chez {company} pour le poste de {title}, avec un parcours déjà ancré dans ces missions.",
      "Votre offre de {title} chez {company} parle de sujets que je traite déjà au quotidien.",
      "Je souhaite mettre mon expérience au service du poste de {title} chez {company}.",
    ],
    preuves: [
      "Ce que j'ai déjà fait le montre. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Sur le terrain, chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Mon rythme de travail se voit ici : chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "J'avance avec des missions concrètes. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Deux expériences parlent d'elles-mêmes. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Voici comment je travaille déjà. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Ces missions sont déjà derrière moi. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Je peux relier votre besoin à mon quotidien. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
    ],
    outils_valeur: [
      "J'aime travailler avec des outils clairs, notamment {skills}.",
      "Pour avancer vite et juste, je m'appuie sur {skills}.",
      "Mes outils de travail pour ce type de poste : {skills}.",
      "Je combine déjà {skills} dans mon quotidien.",
      "Ces moyens me permettent de tenir le rythme : {skills}.",
      "Je retrouve dans l'offre des outils que j'utilise avec plaisir : {skills}.",
      "Côté pratique, {skills} font partie de ma façon de travailler.",
      "Je peux apporter {skills} dès le début du poste.",
    ],
    conclusion: [
      "Je serais heureux d'en parler lors d'un entretien pour le poste de {title}.",
      "Je reste disponible pour poursuivre cet échange autour du poste de {title}.",
      "Un entretien me permettrait de relier plus précisément ces missions à vos besoins.",
      "J'aimerais vous montrer plus concrètement comment je travaille.",
      "Je suis disponible pour un échange vivant sur le poste de {title}.",
      "Si le profil vous parle, je serai ravi d'en discuter.",
      "Je reste disponible pour la suite chez {company}.",
      "Merci pour votre lecture. Je suis prêt à en parler.",
    ],
  },
  junior: {
    accroche: [
      "Je candidate au poste de {title} chez {company} avec un parcours encore en construction, mais déjà concret.",
      "Je souhaite rejoindre {company} comme {title} et m'appuyer sur les missions déjà réalisées.",
      "Le poste de {title} chez {company} correspond à la suite logique de mon parcours.",
      "Je propose ma candidature pour {title} chez {company}, en restant fidèle à mon expérience réelle.",
      "Je candidate au poste de {title} chez {company} pour continuer à apprendre sur des missions déjà commencées.",
      "Le poste de {title} chez {company} me permettrait de consolider ce que je sais déjà faire.",
      "Je souhaite rejoindre {company} sur le poste de {title} avec un parcours sincère et déjà utile.",
      "Votre offre de {title} chez {company} correspond à l'étape suivante de mon parcours.",
    ],
    preuves: [
      "Voici ce que j'ai déjà fait. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Même si mon parcours continue, ces missions sont déjà réelles. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "J'ai déjà pris en charge ce type de travail. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Deux exemples concrets de mon parcours. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Je peux m'appuyer sur ces missions. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Mon expérience est encore jeune, mais déjà précise. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Ces travaux montrent ce que je sais déjà faire. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
      "Je reste factuel. Chez {company1}, {mission1}. Chez {company2}, {mission2}.",
    ],
    outils_valeur: [
      "J'utilise déjà {skills} et je continue de progresser avec ces outils.",
      "Les outils que je pratique aujourd'hui sont {skills}.",
      "Pour ce poste, je peux déjà m'appuyer sur {skills}.",
      "Je connais {skills} et je suis prêt à les utiliser chez vous.",
      "Côté outils, mon parcours comprend {skills}.",
      "Je travaille déjà avec {skills}.",
      "Ces outils font partie de ce que je sais déjà faire : {skills}.",
      "Je peux arriver avec {skills} et continuer à apprendre le reste.",
    ],
    conclusion: [
      "Je suis disponible pour un entretien et pour apprendre vite sur le poste de {title}.",
      "Je vous remercie de considérer ma candidature pour {title}.",
      "Je reste disponible pour présenter plus concrètement mon parcours.",
      "Un entretien me permettrait de montrer ma motivation et mon travail déjà réalisé.",
      "Je suis disponible pour échanger sur le poste de {title} chez {company}.",
      "Merci de votre attention. Je reste joignable pour la suite.",
      "Je serais heureux de poursuivre cette candidature.",
      "Je reste disponible pour un premier échange sur ce poste.",
    ],
  },
};

const EN: Record<LetterTone, Record<LetterBlockId, string[]>> = {
  corporate: {
    accroche: [
      "I am applying for the {title} role at {company}.",
      "Please consider my application for {title} at {company}.",
      "The {title} position at {company} matches the work I already do in {sectorLabel}.",
      "I am writing to apply for {title} at {company}, using only my real experience.",
      "Your search for a {title} at {company} lines up with my current background.",
      "I would like to be considered for {title} at {company}.",
      "The {title} opening at {company} overlaps with missions I have already handled.",
      "I am putting myself forward for the {title} role at {company}.",
    ],
    preuves: [
      "At {company1}, as {role1}, {mission1}. At {company2}, as {role2}, {mission2}.",
      "In my role as {role1} at {company1}, {mission1}. At {company2}, {mission2}.",
      "Two missions show this link: at {company1}, {mission1}; at {company2}, {mission2}.",
      "My background shows this clearly. At {company1}, {mission1}. At {company2}, {mission2}.",
      "As {role1} at {company1}, {mission1}. As {role2} at {company2}, {mission2}.",
      "I have already done this kind of work. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Here are two examples from my roles. At {company1}, {mission1}. At {company2}, {mission2}.",
      "These missions come from my experience. At {company1}, {mission1}. At {company2}, {mission2}.",
    ],
    outils_valeur: [
      "For this role, I already rely on {skills}.",
      "The tools I already use and that match your need are {skills}.",
      "On tools and methods, I work with {skills}.",
      "I can use {skills}, which are already part of my background.",
      "My day-to-day work relies on {skills}.",
      "Among the means I already use for this kind of role: {skills}.",
      "I see tools in your posting that I already use: {skills}.",
      "To handle these missions, I rely on {skills}.",
    ],
    conclusion: [
      "I remain available for an interview about the {title} role.",
      "Thank you for your time; I am available to discuss this further.",
      "A conversation about the {title} role at {company} would let me clarify these points.",
      "I would be available to present this background more concretely.",
      "Thank you for considering my application for {title}.",
      "I remain available for an interview at {company}.",
      "Please contact me if a conversation about this role would be useful.",
      "I am available to continue this application for {title}.",
    ],
  },
  direct: {
    accroche: [
      "I am applying for {title} at {company}.",
      "The {title} role at {company} overlaps with work I have already done.",
      "I am putting myself forward for {title} at {company}.",
      "Your {title} opening at {company} matches my recent work.",
      "I am writing about the {title} role at {company}.",
      "The {title} need at {company} matches my day-to-day work.",
      "I am applying for the {title} job at {company}.",
      "Your {title} role at {company} matches what I already do.",
    ],
    preuves: [
      "In practice: at {company1}, {mission1}. At {company2}, {mission2}.",
      "At {company1}, {mission1}. At {company2}, {mission2}.",
      "Two facts: at {company1}, {mission1}. At {company2}, {mission2}.",
      "I have already done this. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Direct examples. At {company1}, {mission1}. At {company2}, {mission2}.",
      "In my recent roles: at {company1}, {mission1}. At {company2}, {mission2}.",
      "Here is work already done. At {company1}, {mission1}. At {company2}, {mission2}.",
      "My experience is easy to connect. At {company1}, {mission1}. At {company2}, {mission2}.",
    ],
    outils_valeur: [
      "I already use {skills}.",
      "Tools already in hand: {skills}.",
      "For this role, I work with {skills}.",
      "I rely on {skills}.",
      "The useful tools here are ones I already practise: {skills}.",
      "On the practical side, I know {skills}.",
      "I can be operational with {skills}.",
      "My day-to-day work includes {skills}.",
    ],
    conclusion: [
      "I am available for an interview about the {title} role.",
      "Let me know if a conversation about {title} would be useful.",
      "I can walk through these missions in an interview.",
      "I remain reachable to discuss this.",
      "An interview would let me stay concrete.",
      "I am available soon for the {title} role.",
      "Thank you for reading. I can talk whenever it suits you.",
      "I remain available about {title} at {company}.",
    ],
  },
  dynamique: {
    accroche: [
      "The {title} role at {company} interests me because it matches my day-to-day work.",
      "I would like to offer my profile for {title} at {company}.",
      "I want to bring my experience to the {title} role at {company}.",
      "Your search for a {title} at {company} lines up with missions I have already handled.",
      "The {title} role at {company} is a chance to keep working on topics I already know.",
      "I am applying to {company} for {title}, with a background already rooted in these missions.",
      "Your {title} posting at {company} talks about work I already handle.",
      "I would like to put my experience to work in the {title} role at {company}.",
    ],
    preuves: [
      "What I have already done shows this. At {company1}, {mission1}. At {company2}, {mission2}.",
      "On the ground, at {company1}, {mission1}. At {company2}, {mission2}.",
      "My way of working shows here: at {company1}, {mission1}. At {company2}, {mission2}.",
      "I move forward with concrete missions. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Two experiences speak for themselves. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Here is how I already work. At {company1}, {mission1}. At {company2}, {mission2}.",
      "These missions are already behind me. At {company1}, {mission1}. At {company2}, {mission2}.",
      "I can connect your need to my daily work. At {company1}, {mission1}. At {company2}, {mission2}.",
    ],
    outils_valeur: [
      "I like working with clear tools, including {skills}.",
      "To move quickly and accurately, I rely on {skills}.",
      "My working tools for this kind of role: {skills}.",
      "I already combine {skills} in my daily work.",
      "These means help me keep the pace: {skills}.",
      "I see tools in the posting that I already enjoy using: {skills}.",
      "On the practical side, {skills} are part of how I work.",
      "I can bring {skills} from the start of the role.",
    ],
    conclusion: [
      "I would be glad to discuss the {title} role in an interview.",
      "I remain available to continue this conversation about {title}.",
      "An interview would let me connect these missions more precisely to your needs.",
      "I would like to show more concretely how I work.",
      "I am available for a live conversation about {title}.",
      "If the profile speaks to you, I would be glad to discuss it.",
      "I remain available for next steps at {company}.",
      "Thank you for reading. I am ready to talk.",
    ],
  },
  junior: {
    accroche: [
      "I am applying for {title} at {company} with a background that is still growing, but already concrete.",
      "I would like to join {company} as {title} and rely on work I have already done.",
      "The {title} role at {company} is a logical next step in my path.",
      "I am applying for {title} at {company} and will stay close to my real experience.",
      "I am applying for {title} at {company} to keep learning on missions I have already started.",
      "The {title} role at {company} would let me strengthen what I can already do.",
      "I would like to join {company} as {title} with an honest and already useful background.",
      "Your {title} opening at {company} matches the next step in my path.",
    ],
    preuves: [
      "Here is what I have already done. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Even if my path is still growing, these missions are already real. At {company1}, {mission1}. At {company2}, {mission2}.",
      "I have already taken on this kind of work. At {company1}, {mission1}. At {company2}, {mission2}.",
      "Two concrete examples from my path. At {company1}, {mission1}. At {company2}, {mission2}.",
      "I can rely on these missions. At {company1}, {mission1}. At {company2}, {mission2}.",
      "My experience is still young, but already precise. At {company1}, {mission1}. At {company2}, {mission2}.",
      "This work shows what I can already do. At {company1}, {mission1}. At {company2}, {mission2}.",
      "I will stay factual. At {company1}, {mission1}. At {company2}, {mission2}.",
    ],
    outils_valeur: [
      "I already use {skills} and I keep progressing with these tools.",
      "The tools I practise today are {skills}.",
      "For this role, I can already rely on {skills}.",
      "I know {skills} and I am ready to use them with you.",
      "On tools, my background includes {skills}.",
      "I already work with {skills}.",
      "These tools are part of what I can already do: {skills}.",
      "I can arrive with {skills} and keep learning the rest.",
    ],
    conclusion: [
      "I am available for an interview and ready to learn quickly in the {title} role.",
      "Thank you for considering my application for {title}.",
      "I remain available to present my background more concretely.",
      "An interview would let me show my motivation and the work already done.",
      "I am available to talk about {title} at {company}.",
      "Thank you for your time. I remain reachable for next steps.",
      "I would be glad to continue this application.",
      "I remain available for a first conversation about this role.",
    ],
  },
};

export const LETTER_BANK: Bank = { fr: FR, en: EN };

export function isBannedLetterPhrase(text: string) {
  const lower = text.toLowerCase();
  return BANNED_LETTER_PHRASES.some((item) => lower.includes(item));
}

export function variantsFor(block: LetterBlockId, tone: LetterTone, lang: LetterLang) {
  return LETTER_BANK[lang][tone][block].filter((item) => !isBannedLetterPhrase(item));
}

export function pickVariant(block: LetterBlockId, tone: LetterTone, lang: LetterLang, variant: number) {
  const list = variantsFor(block, tone, lang);
  return list[Math.abs(variant) % list.length] || list[0] || "";
}

export function fillTemplate(template: string, vars: Record<string, string>) {
  return template
    .replace(/\{(\w+)\}/g, (_, key: string) => vars[key] || "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+chez\s+\./gi, ".")
    .replace(/\s+at\s+\./gi, ".")
    .trim();
}

export function bankCounts() {
  const counts: Record<string, number> = {};
  for (const lang of ["fr", "en"] as LetterLang[]) {
    for (const tone of ["corporate", "direct", "dynamique", "junior"] as LetterTone[]) {
      for (const block of ["accroche", "preuves", "outils_valeur", "conclusion"] as LetterBlockId[]) {
        counts[`${lang}.${tone}.${block}`] = LETTER_BANK[lang][tone][block].length;
      }
    }
  }
  return counts;
}
