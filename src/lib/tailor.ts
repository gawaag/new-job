import { normalize } from "./cv-parse";
import { normalizeCv } from "./cv-schema";
import { structureOffer } from "./job-structure";
import { tokens } from "./match";
import { ollamaAvailable, ollamaGenerate } from "./ollama";
import { humanizeBullet, shortenCompany, uniqueMissions, varyLetterStructure } from "./skills/humanizer";
import { closingFor, fillPhrase, isBannedPhrase, openingFor } from "./skills/phrase-bank";
import { loadStyleMemory, rememberStructure } from "./skills/style-memory";
import type { CvData, Job } from "./types";

function bulletScore(bullet: string, jobText: string) {
  const jobTokens = new Set(tokens(jobText));
  return tokens(bullet).filter((token) => jobTokens.has(token)).length;
}

function tidy(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/([A-Za-zÀ-ÿ])\s+-\s+([a-zà-ÿ])/g, "$1-$2")
    .replace(/([A-Z])\s+&\s*([A-Z])/g, "$1&$2")
    .trim();
}

function tidyCv(cv: CvData): CvData {
  const data = normalizeCv(cv);
  return {
    ...data,
    name: tidy(data.name),
    professional_title: tidy(data.professional_title),
    summary: tidy(data.summary),
    skills: data.skills.map(tidy),
    languages: data.languages.map(tidy),
    strengths: data.strengths.map(tidy),
    interests: data.interests.map(tidy),
    certifications: data.certifications.map(tidy),
    education: data.education.map((item) => ({
      ...item,
      degree: tidy(item.degree),
      institution: tidy(item.institution),
    })),
    experience: data.experience.map((item) => ({
      ...item,
      job_title: tidy(item.job_title),
      company: tidy(item.company),
      location: tidy(item.location),
      bullets: item.bullets.map(tidy),
    })),
  };
}

export function tailorCv(cv: CvData, job: Pick<Job, "title" | "description" | "company">): CvData {
  const source = tidyCv(cv);
  const jobText = `${job.title} ${job.description}`;
  const skills = [...source.skills].sort((a, b) => bulletScore(b, jobText) - bulletScore(a, jobText));
  const experience = source.experience.map((item) => ({
    ...item,
    bullets: [...item.bullets].sort((a, b) => bulletScore(b, jobText) - bulletScore(a, jobText)),
  }));
  const summarySentences = source.summary
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .sort((a, b) => bulletScore(b, jobText) - bulletScore(a, jobText));

  return {
    ...source,
    professional_title: source.professional_title || source.experience[0]?.job_title || "",
    summary: summarySentences.join(" ") || source.summary,
    skills,
    experience,
  };
}

function pick<T>(items: T[], variant: number) {
  return items[Math.abs(variant) % items.length];
}

function cleanOfferText(value: string) {
  return tidy(value.replace(/\.\.\.$/, "").replace(/\[.*?\]/g, " "));
}

function offerNeedles(job: Partial<Job> & Pick<Job, "title" | "description">) {
  const structured = structureOffer({
    id: job.id || 0,
    source: job.source || "",
    source_id: job.source_id || "",
    title: job.title,
    company: job.company || "",
    location: job.location || "",
    contract: job.contract || "",
    description: job.description || "",
    url: job.url || "",
    posted_at: job.posted_at || "",
    scraped_at: job.scraped_at || "",
  });
  const text = cleanOfferText(`${job.title}. ${job.description || ""}`);
  const known = [
    "clôtures mensuelles",
    "clotures mensuelles",
    "clôtures comptables",
    "clotures comptables",
    "clôtures financières",
    "clôture mensuelle",
    "clôtures",
    "écarts budgétaires",
    "ecarts budgetaires",
    "analyse des écarts",
    "reporting financier",
    "reporting",
    "forecasts",
    "forecast",
    "budgétaires",
    "budget",
    "trésorerie",
    "tresorerie",
    "contrôle interne",
    "controle interne",
    "Excel",
    "SAP",
    "Cegid",
    "Power BI",
    "KPI",
    "outils de reporting",
    "outils de pilotage",
  ];
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const item of known) {
    if (
      lower.includes(item.toLowerCase()) &&
      !found.some((other) => other.toLowerCase() === item.toLowerCase() || other.toLowerCase().includes(item.toLowerCase()))
    ) {
      found.push(item);
    }
  }
  if (found.length < 2) {
    const sentences = text
      .split(/(?<=[.!?])\s+|;\s+/)
      .map((item) => cleanOfferText(item).replace(/\.$/, ""))
      .filter((item) => item.length > 28 && item.length < 180);
    for (const sentence of sentences) {
      if (found.length >= 6) break;
      if (!found.some((item) => sentence.toLowerCase().includes(item.toLowerCase()))) found.push(sentence);
    }
  }
  for (const tool of structured.tools.filter((item) => item !== "Non précisé" && !/contrôle financier|anglais/i.test(item))) {
    if (!found.some((item) => item.toLowerCase() === tool.toLowerCase())) found.push(tool);
  }
  if (found.length >= 2) return found.slice(0, 8);
  const missions = structured.missions
    .filter((item) => item !== "Non précisé")
    .map((item) => item.replace(/\.$/, ""));
  return [...found, ...missions].slice(0, 8);
}

function cvFacts(cv: CvData, includeSkills = true) {
  return [
    ...cv.experience.flatMap((item) =>
      item.bullets.map((bullet) => ({
        text: bullet,
        label: `${item.job_title}, ${item.company}`,
        haystack: bullet,
      })),
    ),
    ...(includeSkills ? cv.skills.map((skill) => ({ text: skill, label: "compétence du CV", haystack: skill })) : []),
  ];
}

function isToolNeedle(needle: string) {
  return /^(excel|sap|cegid|power bi|power query|anaplan|oracle|sage|tableau|sql|vba|erp)$/i.test(needle.trim());
}

const EN_NEEDLES: Record<string, string> = {
  "clôtures mensuelles": "monthly closings",
  "clotures mensuelles": "monthly closings",
  "clôtures comptables": "accounting closings",
  "clotures comptables": "accounting closings",
  "clôtures financières": "financial closings",
  "clôture mensuelle": "monthly closing",
  clôtures: "closings",
  "écarts budgétaires": "budget variances",
  "ecarts budgetaires": "budget variances",
  "analyse des écarts": "variance analysis",
  "reporting financier": "financial reporting",
  reporting: "reporting",
  forecasts: "forecasts",
  forecast: "forecast",
  budgétaires: "budget work",
  budget: "budget",
  trésorerie: "cash management",
  tresorerie: "cash management",
  "contrôle interne": "internal control",
  "controle interne": "internal control",
  "outils de reporting": "reporting tools",
  "outils de pilotage": "steering tools",
};

function offerLabel(needle: string, lang: "fr" | "en") {
  if (lang === "fr") return needle;
  return EN_NEEDLES[needle.toLowerCase()] || needle;
}

function bestFact(cv: CvData, needle: string) {
  const facts = cvFacts(cv, isToolNeedle(needle));
  let best = facts[0];
  let score = -1;
  for (const fact of facts) {
    const hay = normalize(fact.haystack);
    const need = normalize(needle);
    const phrase = need.length > 3 && hay.includes(need) ? 6 : 0;
    const distinctive = tokens(needle).filter((token) => !/^(financier|financiere|financieres|controle|controleur|suivi|gestion|analyse)$/.test(token));
    if (distinctive.length && !distinctive.some((token) => tokens(fact.haystack).includes(token) || hay.includes(token))) {
      continue;
    }
    const overlap = distinctive.filter((token) => tokens(fact.haystack).includes(token)).length;
    const next = phrase + overlap * 2 + bulletScore(fact.haystack, needle);
    if (next > score) {
      score = next;
      best = fact;
    }
  }
  return score >= 2 ? best : null;
}

function matchedPairs(cv: CvData, job: Partial<Job> & Pick<Job, "title" | "description">, variant: number) {
  const needles = offerNeedles(job);
  const ranked = needles
    .map((offer) => {
      const fact = bestFact(cv, offer);
      const phrase = fact && normalize(fact.haystack).includes(normalize(offer)) ? 6 : 0;
      const score = fact ? phrase + bulletScore(fact.haystack, offer) + bulletScore(offer, fact.haystack) : 0;
      return { offer, fact, score };
    })
    .filter((item): item is { offer: string; fact: NonNullable<typeof item.fact>; score: number } => Boolean(item.fact) && item.score > 0)
    .sort((a, b) => {
      const toolDelta = Number(isToolNeedle(a.offer)) - Number(isToolNeedle(b.offer));
      if (toolDelta) return toolDelta;
      return b.score - a.score || b.offer.length - a.offer.length;
    });
  const pairs: Array<{ offer: string; fact: string; label: string }> = [];
  const ordered = Math.abs(variant) % 2 === 1 ? ranked : [...ranked].reverse();
  for (const item of ordered) {
    if (!item.fact) continue;
    if (pairs.some((pair) => pair.fact === item.fact.text || pair.offer === item.offer)) continue;
    pairs.push({ offer: item.offer, fact: item.fact.text, label: item.fact.label });
    if (pairs.length >= 3) break;
  }
  if (pairs.length < 2) {
    for (const item of cv.experience) {
      for (const bullet of item.bullets) {
        if (pairs.length >= 2) break;
        if (pairs.some((pair) => pair.fact === bullet)) continue;
        pairs.push({
          offer: needles[pairs.length] || job.title,
          fact: bullet,
          label: `${item.job_title}, ${item.company}`,
        });
      }
    }
  }
  return pairs.slice(0, 3);
}

function matchedSkills(cv: CvData, job: Pick<Job, "title" | "description">) {
  const jobText = `${job.title} ${job.description}`.toLowerCase();
  const hits = cv.skills.filter((skill) => {
    const token = skill.toLowerCase().split(/[\s/]/)[0];
    return token.length > 1 && jobText.includes(token);
  });
  return hits.slice(0, 4);
}

export function letterTargetsOffer(
  letter: string,
  job: Partial<Job> & Pick<Job, "title" | "company"> & { description?: string },
) {
  const text = normalize(letter);
  if (!text.includes(normalize(job.title))) return false;
  if (job.company && !text.includes(normalize(job.company))) return false;
  if (job.description) {
    const hits = offerNeedles({ title: job.title, description: job.description }).filter((item) =>
      text.includes(normalize(item)),
    );
    if (hits.length < 2) return false;
  }
  return true;
}

export function buildCoverLetter(
  cv: CvData,
  job: Partial<Job> & Pick<Job, "title" | "company" | "location" | "description" | "contract">,
  variant = Date.now(),
  lang: "fr" | "en" = "fr",
) {
  const source = tidyCv(cv);
  source.experience = source.experience.map((item) => ({
    ...item,
    company: shortenCompany(item.company),
    bullets: uniqueMissions(item.bullets).map((bullet) => humanizeBullet(bullet, item.job_title, lang)),
  }));
  const memory = typeof window === "undefined" ? { tone: "sobre" as const, bannedPhrases: [] as string[], favoritePhrases: [] as string[] } : loadStyleMemory();
  const company = shortenCompany(job.company || "") || (lang === "en" ? "your company" : "votre entreprise");
  const pairs = matchedPairs(source, job, variant);
  const skills = matchedSkills(source, job).join(", ");
  const strengths = source.strengths.slice(0, 3).join(", ");
  const detailA = offerLabel(pairs[0]?.offer || job.title, lang);
  const detailB = offerLabel(pairs[1]?.offer || job.location || job.title, lang);
  const latest = source.experience[0];

  if (lang === "en") {
    const openings = [
      fillPhrase(openingFor(memory.tone, "en", variant, memory.bannedPhrases), { title: job.title, company }) +
        ` The posting highlights ${detailA} and ${detailB}.`,
      fillPhrase(openingFor(memory.tone, "en", variant + 1, memory.bannedPhrases), { title: job.title, company }),
      fillPhrase(openingFor(memory.tone, "en", variant + 2, memory.bannedPhrases), { title: job.title, company }),
    ].filter((item) => !isBannedPhrase(item));
    const pairLines = pairs
      .map((item) => `- Offer point: ${offerLabel(item.offer, "en").replace(/\.$/, "")}. Related CV fact: ${item.fact.replace(/\.$/, "")} (${item.label}).`)
      .join("\n");
    return [
      source.name,
      source.location,
      source.phone,
      source.email,
      "",
      `Subject: Application for the position of ${job.title}${job.company ? ` at ${job.company}` : ""}`,
      "",
      "Dear Hiring Manager,",
      "",
      pick(openings, variant),
      "",
      "Here are offer details matched only with facts already on my CV:",
      pairLines,
      latest
        ? `In my latest role as ${latest.job_title} at ${latest.company}, I worked on: ${(latest.bullets[0] || latest.job_title).replace(/\.$/, "")}.`
        : "",
      skills ? `Tools named on my CV and relevant to this offer include ${skills}.` : "",
      strengths ? `My CV also lists these strengths: ${strengths}.` : "",
      "",
      fillPhrase(closingFor(memory.tone, "en", variant + 1, memory.bannedPhrases), { title: job.title, company }),
      "",
      "Yours sincerely,",
      "",
      source.name,
    ]
      .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
      .join("\n");
  }

  const openings = [
    fillPhrase(openingFor(memory.tone, "fr", variant, memory.bannedPhrases), { title: job.title, company }) +
      ` Votre annonce insiste notamment sur ${detailA} et ${detailB}.`,
    fillPhrase(openingFor(memory.tone, "fr", variant + 1, memory.bannedPhrases), { title: job.title, company }),
    fillPhrase(openingFor(memory.tone, "fr", variant + 2, memory.bannedPhrases), { title: job.title, company }),
  ].filter((item) => !isBannedPhrase(item));
  const pairLines = pairs
    .map((item) => `- Point de l'offre : ${item.offer.replace(/\.$/, "")}. Exemple de mon parcours : ${item.fact.replace(/\.$/, "")} (${item.label}).`)
    .join("\n");
  if (typeof window !== "undefined") rememberStructure(`${memory.tone}-${variant % 3}`);

  const body = varyLetterStructure(
    [
      pick(openings, variant),
      [
        pick(
          [
            "Voici des éléments de votre annonce, reliés uniquement à des missions ou outils déjà présents dans mon parcours :",
            "Je rapproche ci-dessous deux exigences de l'offre et des faits réels de mon parcours :",
            "Les points suivants viennent de l'annonce et sont illustrés seulement par mon expérience :",
          ],
          variant + 1,
        ),
        pairLines,
      ].join("\n"),
      latest
        ? `Dans mon dernier poste de ${latest.job_title} chez ${latest.company}, ${(latest.bullets[0] || latest.job_title).replace(/\.$/, "")}.`
        : "",
      skills ? `Parmi les outils cités dans l'annonce et présents dans mon parcours : ${skills}.` : "",
      strengths ? `Mes atouts indiqués : ${strengths}.` : "",
    ].filter(Boolean),
    variant,
  );

  return [
    source.name,
    source.location,
    source.phone,
    source.email,
    "",
    `Objet : Candidature au poste de ${job.title}${job.company ? ` chez ${job.company}` : ""}`,
    "",
    "Madame, Monsieur,",
    "",
    ...body.flatMap((paragraph) => [paragraph, ""]),
    fillPhrase(closingFor(memory.tone, "fr", variant + 2, memory.bannedPhrases), { title: job.title, company }),
    "",
    "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.",
    "",
    source.name,
  ]
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
    .join("\n");
}

function letterUsesOnlyKnownFacts(letter: string, cv: CvData) {
  const inventedYears = letter.match(/\b(19|20)\d{2}\b/g) || [];
  for (const year of inventedYears) {
    const inCv =
      cv.raw_text.includes(year) ||
      cv.experience.some((job) => `${job.start_date} ${job.end_date}`.includes(year)) ||
      cv.education.some((item) => item.year.includes(year));
    if (!inCv) return false;
  }
  for (const job of cv.experience) {
    if (job.company && !normalize(letter).includes(normalize(job.company).split(" ")[0] || "___")) {
      // Company may be shortened in prose; require at least one distinctive token.
      const token = normalize(job.company).split(" ").find((part) => part.length > 4);
      if (token && !normalize(letter).includes(token) && !normalize(cv.raw_text).includes(token)) return false;
    }
  }
  return true;
}

export async function maybePolishLetter(
  letter: string,
  cv: CvData,
  job: Pick<Job, "title" | "company" | "location" | "description">,
  variant: number,
) {
  if (process.env.OLLAMA_POLISH !== "1") return letter;
  if (!(await ollamaAvailable())) return letter;
  try {
    const prompt = `Tu réécris une lettre de motivation en français, style professionnel classique.
Change quelques formulations par rapport au texte de départ (variante ${variant}).
Règles strictes :
- Utilise UNIQUEMENT les faits du CV fourni.
- N'invente aucun emploi, aucune date, aucun diplôme, aucune compétence, aucun chiffre.
- Mets en avant les missions du CV qui correspondent à l'offre.
- Réponds uniquement avec la lettre.

CV :
Nom: ${cv.name}
Titre: ${cv.professional_title}
Expériences:
${cv.experience.map((e) => `- ${e.job_title} | ${e.company} | ${e.start_date} - ${e.end_date}\n  ${e.bullets.join("\n  ")}`).join("\n")}
Compétences: ${cv.skills.join(", ")}
Atouts: ${cv.strengths.join(", ")}

Offre: ${job.title} | ${job.company} | ${job.location}

Lettre de départ :
${letter}`;
    const polished = await ollamaGenerate(prompt);
    if (polished.length < 80) return letter;
    if (!letterUsesOnlyKnownFacts(polished, cv)) return letter;
    if (!normalize(polished).includes(normalize(cv.name).split(" ")[0] || "___")) return letter;
    return polished;
  } catch {
    return letter;
  }
}

export async function tailorForJob(cv: CvData, job: Job, variant = 1) {
  const tailored = tailorCv(cv, job);
  const baseLetter = buildCoverLetter(cv, job, variant);
  const letter = await maybePolishLetter(baseLetter, cv, job, variant);
  return { tailored, letter, variant };
}
