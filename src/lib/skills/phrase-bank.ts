export type LetterTone = "sobre" | "direct" | "dynamique" | "junior";
export type PhraseLang = "fr" | "en";

export const BANNED_CLICHES = [
  "c'est avec un vif intérêt",
  "c’est avec un vif intérêt",
  "tirées de mon cv",
  "tiré de mon cv",
  "fait tiré de mon cv",
  "figurent sur mon cv",
  "figure sur mon cv",
  "je me permets de",
  "votre entreprise de renom",
  "n'hésitez pas à",
];

export const TONE_LABELS: Record<LetterTone, string> = {
  sobre: "Sobre / Corporate",
  direct: "Direct / Opérationnel",
  dynamique: "Dynamique / Moderne",
  junior: "Junior / Reconversion",
};

const FR_VERBS: Record<string, string[]> = {
  finance: ["élaborer", "suivre", "analyser", "fiabiliser", "piloter", "préparer", "contrôler", "expliquer"],
  tech: ["concevoir", "déployer", "automatiser", "maintenir", "documenter", "tester", "améliorer", "intégrer"],
  commerce: ["suivre", "relancer", "présenter", "négocier", "fidéliser", "organiser", "qualifier", "accompagner"],
  rh: ["accompagner", "organiser", "suivre", "animer", "coordonner", "accueillir", "former", "planifier"],
  general: ["réaliser", "suivre", "organiser", "préparer", "améliorer", "coordonner", "présenter", "mettre en place"],
};

const EN_VERBS: Record<string, string[]> = {
  finance: ["prepare", "monitor", "analyse", "secure", "steer", "review", "control", "explain"],
  tech: ["design", "deploy", "automate", "maintain", "document", "test", "improve", "integrate"],
  commerce: ["follow", "chase", "present", "negotiate", "retain", "organise", "qualify", "support"],
  rh: ["support", "organise", "track", "lead", "coordinate", "welcome", "train", "plan"],
  general: ["deliver", "track", "organise", "prepare", "improve", "coordinate", "present", "set up"],
};

const FR_OPEN: Record<LetterTone, string[]> = {
  sobre: [
    "Je vous adresse ma candidature au poste de {title} chez {company}.",
    "Je souhaite proposer ma candidature pour le poste de {title} au sein de {company}.",
    "Le poste de {title} chez {company} correspond à mon parcours actuel.",
    "Je candidate au poste de {title} chez {company}, en m'appuyant uniquement sur mon expérience réelle.",
  ],
  direct: [
    "Je candidate au poste de {title} chez {company}.",
    "Le poste de {title} chez {company} reprend des missions que j'ai déjà tenues.",
    "Je postule pour {title} chez {company}.",
    "Votre offre de {title} chez {company} recoupe mon travail récent.",
  ],
  dynamique: [
    "Le poste de {title} chez {company} m'intéresse parce qu'il rejoint mon quotidien professionnel.",
    "Je vous propose mon profil pour le poste de {title} chez {company}.",
    "Je souhaite apporter mon expérience au poste de {title} chez {company}.",
    "Votre recherche d'un {title} chez {company} croise les missions déjà menées de mon côté.",
  ],
  junior: [
    "Je candidate au poste de {title} chez {company} avec un parcours encore en construction, mais déjà concret.",
    "Je souhaite rejoindre {company} comme {title} et m'appuyer sur les missions déjà réalisées.",
    "Le poste de {title} chez {company} correspond à la suite logique de mon parcours.",
    "Je propose ma candidature pour {title} chez {company}, en restant fidèle aux faits de mon CV.",
  ],
};

const EN_OPEN: Record<LetterTone, string[]> = {
  sobre: [
    "I am applying for the {title} role at {company}.",
    "Please consider my application for {title} at {company}.",
    "The {title} position at {company} matches my current background.",
    "I am writing to apply for {title} at {company}, using only facts from my CV.",
  ],
  direct: [
    "I am applying for {title} at {company}.",
    "The {title} role at {company} overlaps with work I have already done.",
    "I am putting myself forward for {title} at {company}.",
    "Your {title} opening at {company} matches my recent work.",
  ],
  dynamique: [
    "The {title} role at {company} interests me because it matches my day-to-day work.",
    "I would like to be considered for {title} at {company}.",
    "I want to bring my experience to the {title} role at {company}.",
    "Your search for a {title} at {company} lines up with missions I have already handled.",
  ],
  junior: [
    "I am applying for {title} at {company} with a background that is still growing, but already concrete.",
    "I would like to join {company} as {title} and rely on work I have already done.",
    "The {title} role at {company} is a logical next step in my path.",
    "I am applying for {title} at {company} and will stay close to the facts on my CV.",
  ],
};

const FR_MID = [
  "Dans ce cadre, {fact}",
  "Un exemple concret : {fact}",
  "Sur ce point, mon parcours montre que {fact}",
  "Cela rejoint une mission déjà réalisée : {fact}",
  "Je peux m'appuyer sur ce travail : {fact}",
  "Voici un fait de mon expérience : {fact}",
  "Dans mon dernier poste, {fact}",
  "Cette exigence rejoint mon travail : {fact}",
  "Je l'ai déjà fait : {fact}",
  "Mon CV le montre simplement : {fact}",
  "Côté missions, {fact}",
  "Pour illustrer, {fact}",
];

const EN_MID = [
  "In that context, {fact}",
  "A concrete example: {fact}",
  "On this point, my background shows that {fact}",
  "This matches a mission I already handled: {fact}",
  "I can rely on this work: {fact}",
  "Here is a fact from my experience: {fact}",
  "In my latest role, {fact}",
  "This requirement matches my work: {fact}",
  "I have already done this: {fact}",
  "My CV shows it simply: {fact}",
  "On the mission side, {fact}",
  "To illustrate, {fact}",
];

const FR_CLOSE: Record<LetterTone, string[]> = {
  sobre: [
    "Je reste disponible pour un entretien au sujet du poste de {title}.",
    "Je vous remercie pour votre attention et me tiens disponible pour en parler.",
    "Un échange sur le poste de {title} chez {company} me permettrait de préciser ces éléments.",
  ],
  direct: [
    "Je suis disponible pour un entretien sur le poste de {title}.",
    "Dites-moi si un échange vous convient pour le poste de {title}.",
    "Je peux préciser ces missions lors d'un entretien.",
  ],
  dynamique: [
    "Je serais heureux d'en parler lors d'un entretien pour le poste de {title}.",
    "Je reste disponible pour poursuivre cet échange autour du poste de {title}.",
    "Un entretien me permettrait de relier plus précisément ces missions à vos besoins.",
  ],
  junior: [
    "Je suis disponible pour un entretien et pour apprendre vite sur le poste de {title}.",
    "Je vous remercie de considérer ma candidature pour {title}.",
    "Je reste disponible pour présenter plus concrètement mon parcours.",
  ],
};

const EN_CLOSE: Record<LetterTone, string[]> = {
  sobre: [
    "I remain available for an interview about the {title} role.",
    "Thank you for your time; I am available to discuss this further.",
    "A conversation about the {title} role at {company} would let me clarify these points.",
  ],
  direct: [
    "I am available for an interview about the {title} role.",
    "Let me know if a conversation about {title} would be useful.",
    "I can walk through these missions in an interview.",
  ],
  dynamique: [
    "I would be glad to discuss the {title} role in an interview.",
    "I remain available to continue this conversation about {title}.",
    "An interview would let me connect these missions more precisely to your needs.",
  ],
  junior: [
    "I am available for an interview and ready to learn quickly in the {title} role.",
    "Thank you for considering my application for {title}.",
    "I remain available to present my background more concretely.",
  ],
};

function fill(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] || "");
}

function expand(templates: string[], extras: string[]) {
  const out: string[] = [];
  for (const template of templates) {
    out.push(template);
    for (const extra of extras) out.push(`${template} ${extra}`.trim());
  }
  return out;
}

function collect(lang: PhraseLang) {
  const tones: LetterTone[] = ["sobre", "direct", "dynamique", "junior"];
  const open = lang === "fr" ? FR_OPEN : EN_OPEN;
  const close = lang === "fr" ? FR_CLOSE : EN_CLOSE;
  const mid = lang === "fr" ? FR_MID : EN_MID;
  const verbs = lang === "fr" ? FR_VERBS : EN_VERBS;
  const extras =
    lang === "fr"
      ? ["L'annonce insiste sur {need}.", "Le poste cite {need}.", "Le besoin porte sur {need}.", ""]
      : ["The posting highlights {need}.", "The role mentions {need}.", "The need is about {need}.", ""];
  const phrases: string[] = [];
  for (const tone of tones) {
    phrases.push(...expand(open[tone], extras));
    phrases.push(...expand(close[tone], extras));
  }
  phrases.push(...mid);
  for (const family of Object.keys(verbs)) {
    for (const verb of verbs[family]) {
      phrases.push(lang === "fr" ? `J'ai pu ${verb} {object}.` : `I was able to ${verb} {object}.`);
      phrases.push(lang === "fr" ? `Au quotidien, je dois ${verb} {object}.` : `Day to day, I need to ${verb} {object}.`);
      phrases.push(lang === "fr" ? `Dans ce poste, je vais ${verb} {object}.` : `In this role, I will ${verb} {object}.`);
      phrases.push(lang === "fr" ? `Mon travail consiste à ${verb} {object}.` : `My work is to ${verb} {object}.`);
    }
  }
  return phrases;
}

export const PHRASE_BANK = {
  fr: collect("fr"),
  en: collect("en"),
};

export function phraseCount() {
  return PHRASE_BANK.fr.length + PHRASE_BANK.en.length;
}

export function isBannedPhrase(text: string) {
  const lower = text.toLowerCase();
  return BANNED_CLICHES.some((item) => lower.includes(item));
}

export function verbsForFamily(family: string, lang: PhraseLang) {
  const table = lang === "fr" ? FR_VERBS : EN_VERBS;
  return table[family] || table.general;
}

export function pickPhrase(list: string[], variant: number, banned: string[] = []) {
  const usable = list.filter((item) => !isBannedPhrase(item) && !banned.some((ban) => item.toLowerCase().includes(ban.toLowerCase())));
  const source = usable.length ? usable : list;
  return source[Math.abs(variant) % source.length];
}

export function openingFor(tone: LetterTone, lang: PhraseLang, variant: number, banned: string[] = []) {
  return pickPhrase(lang === "fr" ? FR_OPEN[tone] : EN_OPEN[tone], variant, banned);
}

export function closingFor(tone: LetterTone, lang: PhraseLang, variant: number, banned: string[] = []) {
  return pickPhrase(lang === "fr" ? FR_CLOSE[tone] : EN_CLOSE[tone], variant, banned);
}

export function middleFor(lang: PhraseLang, variant: number) {
  return pickPhrase(lang === "fr" ? FR_MID : EN_MID, variant);
}

export function fillPhrase(template: string, vars: Record<string, string>) {
  return fill(template, vars);
}

export function detectFamily(title: string) {
  const text = title.toLowerCase();
  if (/contrôle|controle|financ|comptab|audit|budget/.test(text)) return "finance";
  if (/développ|develop|tech|data|ingénieur|ingenieur|devops/.test(text)) return "tech";
  if (/commerc|vente|account|business/.test(text)) return "commerce";
  if (/rh|recrut|talent|paie/.test(text)) return "rh";
  return "general";
}
