import { cleanCompanyName } from "./cv-cleaner";
import { detectFamily, verbsForFamily, type PhraseLang } from "./phrase-bank";

const FR_START: Record<string, string> = {
  élaboration: "J'ai élaboré",
  elaboration: "J'ai élaboré",
  garantie: "J'ai garanti",
  animation: "J'ai animé",
  suivi: "J'ai suivi",
  analyse: "J'ai analysé",
  "mise en place": "J'ai mis en place",
  réalisation: "J'ai réalisé",
  realisation: "J'ai réalisé",
  participation: "J'ai participé à",
  contrôle: "J'ai contrôlé",
  controle: "J'ai contrôlé",
  gestion: "J'ai géré",
};

function sentenceCase(value: string) {
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return "";
  return text[0].toUpperCase() + text.slice(1);
}

export function humanizeBullet(bullet: string, title = "", lang: PhraseLang = "fr") {
  const text = bullet.replace(/\s+/g, " ").trim().replace(/\.$/, "");
  if (!text) return "";
  if (/^(j'|je |i )/i.test(text)) return sentenceCase(text) + (text.endsWith(".") ? "" : ".");
  const lower = text.toLowerCase();
  for (const [noun, verb] of Object.entries(FR_START)) {
    if (lower.startsWith(noun)) {
      const rest = text.slice(noun.length).replace(/^\s*(du|de la|des|de|d')\s*/i, " ");
      return `${verb}${rest}`.replace(/\s+/g, " ").trim() + ".";
    }
  }
  const verb = verbsForFamily(detectFamily(title), lang)[0];
  if (lang === "en") return `I handled this work: ${text}.`;
  return `J'ai ${verb === "élaborer" ? "mené" : "suivi"} ce travail : ${text}.`;
}

export function shortenCompany(name: string) {
  return cleanCompanyName(name);
}

export function uniqueMissions(missions: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const mission of missions) {
    const key = mission
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(mission);
  }
  return out;
}

export function varyLetterStructure(paragraphs: string[], variant: number) {
  if (paragraphs.length < 4) return paragraphs;
  const copy = [...paragraphs];
  if (variant % 3 === 1) {
    const mid = copy.splice(2, 1)[0];
    copy.splice(1, 0, mid);
  } else if (variant % 3 === 2) {
    copy.reverse();
    const head = copy.pop();
    if (head) copy.unshift(head);
  }
  return copy;
}
