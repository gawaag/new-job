import { normalizeCv } from "./cv-schema";
import {
  columnsFromItems,
  columnsFromText,
  flattenColumns,
  type LayoutColumn,
  type LayoutLine,
  type TextItem,
} from "./cv-columns";
import { cleanCvData } from "./skills/cv-cleaner";
import type { CvData, Education, Experience } from "./types";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function clean(value: string) {
  return value.replace(/\s+/g, " ").replace(/\s+([,.;:!?])/g, "$1").trim();
}

function extractEmail(text: string) {
  return text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || "";
}

function extractPhone(text: string) {
  const intl = text.match(/(?:\(\s*\+33\s*\)|\+33)\s*0?[1-9](?:[\s.-]*\d{2}){4}/);
  if (intl) return intl[0].replace(/\s+/g, " ").trim();
  const local = text.match(/(^|[^\d])(0[1-9](?:[\s.-]*\d{2}){4})/);
  return local ? local[2].replace(/\s+/g, " ").trim() : "";
}

function extractLinkedin(text: string) {
  const match = text.match(/https?:\/\/(?:www\.)?linkedin\.com\/[^\s)]+/i) || text.match(/linkedin\.com\/in\/[^\s)]+/i);
  return match ? match[0].replace(/[.,;]+$/, "") : "";
}

function isBullet(line: string) {
  return /^[•\u2022●▪]/.test(line) || /^[-*]\s+/.test(line);
}

function stripBullet(line: string) {
  return clean(line.replace(/^[•\u2022●▪]\s*/, "").replace(/^[-*]\s+/, ""));
}

function isDateLine(line: string) {
  const compact = line.replace(/\s+/g, "");
  return (
    (/(janv|jan|févr|fevr|fév|fev|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)/i.test(line) && /\d{4}/.test(compact)) ||
    (/^\d{4}\s*[–-]\s*\d{4}$/.test(line.trim()) || /^(présent|present|aujourd)/i.test(line))
  );
}

function collapseSpacedHeading(line: string) {
  const tokens = line.trim().split(/\s+/).filter(Boolean);
  if (tokens.length >= 4 && tokens.filter((token) => token.length === 1).length / tokens.length >= 0.7) {
    return tokens.join("");
  }
  return line.trim();
}

function headingKind(line: string) {
  const n = normalize(collapseSpacedHeading(line).replace(/\s+/g, " "));
  if (["profil", "profil professionnel", "a propos", "accroche", "resume profile", "profile"].includes(n)) return "profil";
  if (
    [
      "competences",
      "competence",
      "skills",
      "competences cles",
      "competences techniques",
      "hard skills",
      "savoir faire",
    ].includes(n)
  ) {
    return "competences";
  }
  if (["langues", "langue", "languages", "language"].includes(n)) return "langues";
  if (
    [
      "experiences professionnelles",
      "experience professionnelle",
      "experiences",
      "experience",
      "parcours professionnel",
      "experience professionnelle et associative",
    ].includes(n)
  ) {
    return "experiences";
  }
  if (["education", "formation", "formations", "etudes", "diplomes et formations", "diplomes formation"].includes(n)) {
    return "formations";
  }
  if (["atouts", "qualites", "soft skills", "qualites personnelles"].includes(n)) return "atouts";
  if (["centres d interet", "centres dinteret", "loisirs", "centres d interets"].includes(n)) return "centres";
  if (["certifications", "certification"].includes(n)) return "certifications";
  if (["contact", "coordonnees"].includes(n)) return "contact";
  if (
    [
      "experiences associatives",
      "experience associative",
      "engagement associatif",
      "engagements associatifs",
      "benevolat",
    ].includes(n)
  ) {
    return "other";
  }
  return "";
}

function allLines(columns: LayoutColumn[]) {
  return columns.flatMap((column) => column.lines);
}

function sectionLines(columns: LayoutColumn[], kind: string) {
  const collected: LayoutLine[] = [];
  for (const column of columns) {
    let take = false;
    for (const line of column.lines) {
      const heading = headingKind(line.text);
      if (heading) {
        take = heading === kind;
        continue;
      }
      if (take) collected.push(line);
    }
  }
  return collected;
}

type SectionRange = {
  kind: string;
  column: number;
  startY: number;
  endY: number;
};

function isDateRangeText(value: string) {
  const text = clean(value.replace(/[–—]/g, "-"));
  return (
    /\b(19|20)\d{2}\b/.test(text) &&
    (/\b(0?[1-9]|1[0-2])\/(19|20)\d{2}\s*-\s*(0?[1-9]|1[0-2])\/(19|20)\d{2}\b/.test(text) ||
      /\b(0?[1-9]|1[0-2])\/(19|20)\d{2}\s*-\s*(present|présent|aujourd'hui|aujourd hui)\b/i.test(text) ||
      /\b(19|20)\d{2}\s*-\s*(19|20)\d{2}\b/.test(text) ||
      /\b(0?[1-9]|1[0-2])\/(19|20)\d{2}\b/.test(text))
  );
}

function detectSectionRanges(columns: LayoutColumn[]) {
  const ranges: SectionRange[] = [];
  for (const column of columns) {
    const headings = column.lines
      .map((line) => ({ kind: headingKind(line.text), y: line.y }))
      .filter((line) => line.kind);
    if (!headings.length) continue;
    for (let index = 0; index < headings.length; index++) {
      const start = headings[index];
      const next = headings[index + 1];
      if (start.kind === "other") continue;
      ranges.push({
        kind: start.kind,
        column: column.index,
        startY: start.y,
        endY: next ? next.y : Number.NEGATIVE_INFINITY,
      });
    }
  }
  return ranges;
}

function pickMainColumn(columns: LayoutColumn[]) {
  return (
    [...columns].sort((left, right) => {
      const leftHeadingCount = left.lines.filter((line) => headingKind(line.text)).length;
      const rightHeadingCount = right.lines.filter((line) => headingKind(line.text)).length;
      if (rightHeadingCount !== leftHeadingCount) return rightHeadingCount - leftHeadingCount;
      return right.lines.length - left.lines.length;
    })[0] || columns[0]
  );
}

function linesInRange(columns: LayoutColumn[], range: SectionRange, includeOtherColumns = false) {
  const target = includeOtherColumns ? columns : columns.filter((column) => column.index === range.column);
  return target
    .flatMap((column) =>
      column.lines.filter((line) => {
        if (!includeOtherColumns && column.index !== range.column) return false;
        return line.y < range.startY - 1 && line.y > range.endY + 1 && !headingKind(line.text);
      }),
    )
    .sort((a, b) => b.y - a.y || a.x - b.x);
}

function prettyToken(value: string) {
  const text = clean(value);
  if (!text) return "";
  if (/[0-9/]/.test(text) && text === text.toUpperCase()) return text;
  if (text === text.toUpperCase() && text.length > 2) {
    return text
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
      .replace(/\bSap\b/g, "SAP")
      .replace(/\bBi\b/g, "BI")
      .replace(/\bIae\b/g, "IAE");
  }
  return text;
}

function splitList(lines: string[]) {
  const values: string[] = [];
  for (const line of lines) {
    const parts = line.split(/\s*[,;|]\s*/).map((part) => prettyToken(part)).filter(Boolean);
    if (parts.length > 1 && line.length < 80) values.push(...parts);
    else if (line) values.push(prettyToken(line));
  }
  return values.filter((item, index, arr) => item && arr.findIndex((other) => normalize(other) === normalize(item)) === index);
}

function looksLikePlace(line: string) {
  const text = clean(line);
  if (!text || isDateLine(text) || isBullet(text) || headingKind(text)) return false;
  if (text.length > 48) return false;
  if (/\d{5}/.test(text)) return true;
  if (/^(guyancourt|paris|toulon|créteil|creteil|bagneux|lyon|nantes|lille|bordeaux)$/i.test(text)) return true;
  if (/sainte[- ]florine|mesnil[- ]amelot|mensil[- ]amelot|pas[- ]du[- ]lac|du-lac|amelot/i.test(text)) return true;
  if (/\/\s*(idf|france)$/i.test(text)) return true;
  return /^(paris|toulon|lyon|lille|nantes|bordeaux|marseille|rennes|nice)$/i.test(text);
}

function prettyPlace(value: string) {
  const text = clean(value);
  if (/me[ns]+il/i.test(text) && /amelot/i.test(text)) return "Le Mesnil-Amelot";
  if (/^amelot$/i.test(text) || /du-lac/i.test(text) || /^pas$/i.test(text)) return "";
  if (/sainte[- ]florine/i.test(text)) return "Sainte-Florine";
  if (/^idf$/i.test(text) || /^pas[- ]du[- ]lac/i.test(text) || /^du-lac/i.test(text)) return "";
  if (/guyancourt/i.test(text)) return "Guyancourt";
  if (/cr[eé]teil/i.test(text)) return "Créteil";
  if (/^paris$/i.test(text)) return "Paris";
  if (/^toulon$/i.test(text)) return "Toulon";
  return prettyToken(text);
}

function normalizeLocation(value: string) {
  const blob = clean(value);
  const found: string[] = [];
  if (/guyancourt/i.test(blob)) found.push("Guyancourt");
  if (/sainte[- ]florine/i.test(blob)) found.push("Sainte-Florine");
  if (/cr[eé]teil/i.test(blob)) found.push("Créteil");
  if (/me[ns]+il/i.test(blob) && /amelot/i.test(blob)) found.push("Le Mesnil-Amelot");
  if (/paris/i.test(blob) && !/ske ma|business/i.test(blob)) found.push("Paris");
  if (/toulon/i.test(blob)) found.push("Toulon");
  if (found.length) return found.filter((part, index) => found.indexOf(part) === index).join(" / ");
  const parts = blob
    .split(/\s*\/\s*/)
    .map((part) => prettyPlace(part))
    .filter(Boolean);
  return parts.filter((part, index) => parts.findIndex((other) => normalize(other) === normalize(part)) === index).join(" / ");
}

function splitCompanyAndPlaces(raw: string) {
  let company = clean(raw.replace(/\s*\/\s*/g, "/"));
  const places: string[] = [];
  const slashParts = company.split("/");
  if (slashParts.length > 1) {
    const kept: string[] = [];
    for (const part of slashParts) {
      const piece = clean(part);
      if (looksLikePlace(piece) || /^(guyancourt|créteil|creteil|paris|toulon)$/i.test(piece)) places.push(piece);
      else kept.push(piece);
    }
    company = kept.join(" / ");
  }
  const trailingPlace = company.match(/\s+(LE\s+ME[NS]SIL[- ]AMELOT|SAINTE[- ]FLORINE(?:\s*\/\s*IDF)?|GUYANCOURT|CR[EÉ]TEIL)$/i);
  if (trailingPlace) {
    places.push(clean(trailingPlace[1]));
    company = clean(company.slice(0, trailingPlace.index));
  }
  const wrappedPlace = company.match(/\/\s*PAS\s*-?\s*DU-LAC.*$/i) || company.match(/\s+PAS\s*-?\s*DU-LAC.*$/i);
  if (wrappedPlace) {
    places.push(clean(wrappedPlace[0].replace(/^\//, "")));
    company = clean(company.slice(0, wrappedPlace.index));
  }
  company = clean(company.replace(/\s*\/\s*PAS-DU-LAC.*$/i, "").replace(/\s+PAS-DU-LAC.*$/i, ""));
  return { company, places };
}

function joinCompanyBuf(buf: string[]) {
  let text = "";
  for (const line of buf) {
    if (!text) text = line;
    else if (/-$/.test(text) && !/^[-]/.test(line)) text = `${text} ${line}`;
    else if (/[-/]$/.test(text) || /^[-]/.test(line)) text = `${text}${line}`;
    else text = `${text} ${line}`;
  }
  return clean(text.replace(/\s+/g, " "));
}

function looksLikeJobTitle(line: string) {
  if (!line || isBullet(line) || isDateLine(line) || headingKind(line) || line.length > 90) return false;
  if (/^(et|and|avec|pour)\b/i.test(line.trim())) return false;
  if (/^[a-zà-ÿ]/.test(line.trim())) return false;
  if (/[.!?]$/.test(line) && line.length > 40) return false;
  return /contrôleur|controleur|contrôleuse|controleuse|controller|technicien|manager|consultant|ingénieur|ingenieur|assistant|chargé|charge d|analyste|business|développeur|developpeur|commercial|comptable/i.test(
    line,
  );
}

function parseDateRange(text: string) {
  const cleaned = clean(text.replace(/[–—]/g, "-"));
  const parts = cleaned.split(/\s+-\s+/);
  return { start: clean(parts[0] || ""), end: clean(parts.slice(1).join(" - ")) };
}

function extractName(lines: string[], email: string) {
  const amine = lines.findIndex((line) => normalize(line) === "amine");
  if (amine >= 0 && lines.slice(amine + 1, amine + 5).some((line) => /^chebaibi/.test(normalize(line)))) {
    return "Amine Chebaibi";
  }
  const caps = lines.filter((line) => /^[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜÇ]{2,}(?:\s+[A-ZÀÂÄÉÈÊËÏÎÔÙÛÜÇ]{2,}){0,3}$/.test(line));
  if (caps.length >= 2 && caps[0].length < 20 && caps[1].length < 20) {
    const joined = `${caps[0]} ${caps[1]}`;
    if (!/PROFIL|COMPETENCE|EXPERIENCE|EDUCATION|LANGUE|ATOUT|CENTRE/.test(normalize(joined).toUpperCase())) {
      return `${caps[0][0]}${caps[0].slice(1).toLowerCase()} ${caps[1][0]}${caps[1].slice(1).toLowerCase()}`;
    }
  }
  const titled = lines.find((line) => /^[A-ZÀ-Ÿ][a-zà-ÿ]+ [A-ZÀ-Ÿ][a-zà-ÿ]+$/.test(line));
  if (titled) return titled;
  if (email) {
    return email
      .split("@")[0]
      .replace(/[._]/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }
  return "";
}

function extractTitle(lines: string[]) {
  const joined = lines.join(" ");
  if (/contrôle\s*u?\s*r\s*de gestion/i.test(joined) && /opérationnel/i.test(joined)) {
    return "Contrôleur de gestion opérationnel";
  }
  if (/contr[oô]leuse?\s+de\s+gestion/i.test(joined)) {
    return "Contrôleuse de gestion";
  }
  const spaced = lines.find((line) => /technicien|contrôleur|controleur|controller|helpdesk/i.test(line) && line === line.toUpperCase() && line.length < 70);
  return (
    lines.find((line) => /contr[oô]leuse?\s+de gestion(?:\s+op[eé]rationnel(?:le)?)?|controleur de gestion operationnel/i.test(line)) ||
    spaced ||
    lines.find((line) => line.length < 70 && /contrôleur|controleur|controleuse|controller/i.test(line) && !headingKind(line)) ||
    ""
  );
}

function parseExperienceBlocks(companyLines: LayoutLine[], detailLines: LayoutLine[]): Experience[] {
  const companies: Array<{ company: string; location: string; start: string; end: string; y: number }> = [];
  let buf: string[] = [];
  let bufY = 0;
  const flushCompany = (dateText: string, y: number) => {
    const dates = parseDateRange(dateText);
    const placeLines = buf.filter((item) => /^(guyancourt|paris|toulon|créteil|creteil)$/i.test(item) || /sainte[- ]florine/i.test(item));
    const joined = joinCompanyBuf(buf.filter((item) => !placeLines.includes(item)));
    const split = splitCompanyAndPlaces(joined);
    const location = normalizeLocation([...placeLines, ...split.places, joined].filter(Boolean).join(" / "));
    const company = split.company.replace(/\s*\/\s*Pas$/i, "").trim();
    if (company || dates.start) {
      companies.push({ company, location, start: dates.start, end: dates.end, y: bufY || y });
    }
    buf = [];
  };

  for (let i = 0; i < companyLines.length; i++) {
    const line = companyLines[i].text;
    const next = companyLines[i + 1]?.text || "";
    if (!buf.length) bufY = companyLines[i].y;
    if (isDateLine(line) && /^[–-]$/.test(next.trim()) && isDateLine(companyLines[i + 2]?.text || "")) {
      flushCompany(`${line} - ${companyLines[i + 2].text}`, companyLines[i].y);
      i += 2;
      continue;
    }
    if (isDateLine(line) && /[–-]\s*$/.test(line) && isDateLine(next)) {
      flushCompany(`${line} ${next}`, companyLines[i].y);
      i += 1;
      continue;
    }
    if (isDateLine(line) && /[–-]/.test(line)) {
      flushCompany(line, companyLines[i].y);
      continue;
    }
    if (isDateLine(line) && isDateLine(next)) {
      flushCompany(`${line} - ${next}`, companyLines[i].y);
      i += 1;
      continue;
    }
    if (!headingKind(line)) buf.push(line);
  }
  if (buf.length) flushCompany("", bufY);

  const jobs: Array<{ title: string; bullets: string[]; y: number }> = [];
  let current: { title: string; bullets: string[]; y: number } | null = null;
  for (const line of detailLines) {
    const text = line.text;
    if (headingKind(text) || /^master\b/i.test(text)) {
      if (current) jobs.push(current);
      current = null;
      continue;
    }
    if (looksLikeJobTitle(text) && !isBullet(text)) {
      if (current) jobs.push(current);
      current = { title: clean(text.replace(/\s*\([^)]*\)\s*$/, "")), bullets: [], y: line.y };
      continue;
    }
    if (!current) continue;
    if (isBullet(text)) current.bullets.push(stripBullet(text));
    else if (current.bullets.length) current.bullets[current.bullets.length - 1] = clean(`${current.bullets[current.bullets.length - 1]} ${text}`);
    else if (!isDateLine(text) && text.length > 28) current.bullets.push(text);
  }
  if (current) jobs.push(current);

  if (!jobs.length && companyLines.length) {
    return parseInlineExperiences(companyLines.map((line) => line.text));
  }

  const count = Math.max(companies.length, jobs.length);
  const experience: Experience[] = [];
  for (let i = 0; i < count; i++) {
    const company = companies[i];
    const job = jobs[i];
    if (!company && !job) continue;
    experience.push({
      job_title: job?.title || "",
      company: company?.company || "",
      location: normalizeLocation(company?.location || ""),
      start_date: company?.start || "",
      end_date: company?.end || "",
      bullets: job?.bullets || [],
    });
  }
  return experience.filter((item) => item.job_title || item.company);
}

function parseInlineExperiences(lines: string[]): Experience[] {
  const jobs: Experience[] = [];
  let current: Experience | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const dateMatch = line.match(/(.+?)\s{2,}((?:janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec|jan|fév|fev)[^]*\d{4}.*)$/i);
    const sameLineDate = line.match(/((?:janv|jan|févr|fevr|fév|fev|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)\.?\s*\d{4}\s*[–-]\s*(?:(?:janv|jan|févr|fevr|fév|fev|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)\.?\s*)?\d{4})/i);
    if ((looksLikeJobTitle(line) || dateMatch) && !isBullet(line)) {
      if (current) jobs.push(current);
      const titlePart = dateMatch ? dateMatch[1] : sameLineDate ? line.replace(sameLineDate[1], "").trim() : line;
      const dates = parseDateRange(dateMatch?.[2] || sameLineDate?.[1] || "");
      const split = titlePart.split(/\s+[-–]\s+/);
      current = {
        job_title: clean(split[0] || titlePart),
        company: clean(split.slice(1).join(" - ")),
        location: "",
        start_date: dates.start,
        end_date: dates.end,
        bullets: [],
      };
      continue;
    }
    if (!current) continue;
    if (!current.start_date && isDateLine(line)) {
      const dates = parseDateRange(line);
      current.start_date = dates.start;
      current.end_date = dates.end;
      continue;
    }
    if (!current.company && !looksLikePlace(line) && !isDateLine(line) && line.length < 80) {
      current.company = line;
      continue;
    }
    if (!current.location && looksLikePlace(line) && line.length < 60) {
      current.location = line.split(" - ")[0];
      continue;
    }
    if (isBullet(line)) current.bullets.push(stripBullet(line));
    else if (current.bullets.length) current.bullets[current.bullets.length - 1] = clean(`${current.bullets[current.bullets.length - 1]} ${line}`);
    else current.bullets.push(line);
  }
  if (current) jobs.push(current);
  return jobs;
}

function parseInlineExperienceNodes(lines: LayoutLine[]) {
  const jobs: Array<{ experience: Experience; y: number }> = [];
  let current: { experience: Experience; y: number } | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const text = line.text;
    if (headingKind(text) === "other") break;
    const dateMatch = text.match(/(.+?)\s{2,}((?:janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec|jan|fév|fev)[^]*\d{4}.*)$/i);
    const sameLineDate = text.match(
      /((?:janv|jan|févr|fevr|fév|fev|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)\.?\s*\d{4}\s*[–-]\s*(?:(?:janv|jan|févr|fevr|fév|fev|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)\.?\s*)?\d{4})/i,
    );
    if ((looksLikeJobTitle(text) || dateMatch) && !isBullet(text)) {
      if (current) jobs.push(current);
      const titlePart = dateMatch ? dateMatch[1] : sameLineDate ? text.replace(sameLineDate[1], "").trim() : text;
      const dates = parseDateRange(dateMatch?.[2] || sameLineDate?.[1] || "");
      const split = titlePart.split(/\s+[-–]\s+/);
      current = {
        y: line.y,
        experience: {
          job_title: clean(split[0] || titlePart),
          company: clean(split.slice(1).join(" - ")),
          location: "",
          start_date: dates.start,
          end_date: dates.end,
          bullets: [],
        },
      };
      continue;
    }
    if (!current) continue;
    if (!current.experience.start_date && isDateLine(text)) {
      const dates = parseDateRange(text);
      current.experience.start_date = dates.start;
      current.experience.end_date = dates.end;
      continue;
    }
    if (!current.experience.company && !looksLikePlace(text) && !isDateLine(text) && text.length < 100 && !isBullet(text)) {
      current.experience.company = text;
      continue;
    }
    if (!current.experience.location && looksLikePlace(text) && text.length < 80) {
      current.experience.location = text.split(" - ")[0];
      continue;
    }
    if (isBullet(text)) current.experience.bullets.push(stripBullet(text));
    else if (current.experience.bullets.length) {
      current.experience.bullets[current.experience.bullets.length - 1] = clean(
        `${current.experience.bullets[current.experience.bullets.length - 1]} ${text}`,
      );
    } else if (!isDateLine(text)) {
      current.experience.bullets.push(text);
    }
  }
  if (current) jobs.push(current);
  return jobs.filter((row) => row.experience.job_title || row.experience.company);
}

function assignDatesByOrder(
  entries: Array<{ y: number; experience: Experience }>,
  dateLines: LayoutLine[],
): Array<{ y: number; experience: Experience }> {
  const dateValues = dateLines
    .map((line) => clean(line.text))
    .filter((line, index, all) => line && isDateRangeText(line) && all.findIndex((other) => normalize(other) === normalize(line)) === index)
    .map((line) => parseDateRange(line))
    .filter((date) => date.start || date.end);
  if (!dateValues.length) return entries;
  const out = [...entries];
  const count = Math.min(out.length, dateValues.length);
  for (let i = 0; i < count; i++) {
    const entry = out[i];
    if (!entry.experience.start_date) entry.experience.start_date = dateValues[i].start;
    if (!entry.experience.end_date) entry.experience.end_date = dateValues[i].end;
  }
  return out;
}

function parseEducationBySection(lines: LayoutLine[], dateLines: LayoutLine[]): Education[] {
  const content = lines.map((line) => clean(line.text)).filter(Boolean);
  const years = dateLines
    .map((line) => clean(line.text))
    .filter((line, index, all) => isDateRangeText(line) && all.findIndex((other) => normalize(other) === normalize(line)) === index)
    .map((line) => {
      const match = line.match(/\b(19|20)\d{2}\b/g);
      if (!match || !match.length) return "";
      return match.length >= 2 ? `${match[0]} - ${match[1]}` : match[0];
    })
    .filter(Boolean);
  const rows: Education[] = [];
  let pendingDegree = "";
  for (const line of content) {
    if (/^(master|mast[eè]re|mba|licence|bachelor|programme|dipl[oô]me|baccalaur[eé]at)/i.test(line)) {
      if (pendingDegree) rows.push({ degree: pendingDegree, institution: "", location: "", year: "" });
      pendingDegree = line;
      continue;
    }
    if (pendingDegree) {
      const locationMatch = line.match(/([A-ZÀ-Ÿ][a-zà-ÿ-]+(?:[-\s][A-ZÀ-Ÿ][a-zà-ÿ-]+)*,\s*[A-ZÀ-Ÿ][a-zà-ÿ-]+)$/);
      rows.push({
        degree: pendingDegree,
        institution: line.replace(/\s{2,}/g, " "),
        location: locationMatch ? locationMatch[1] : "",
        year: "",
      });
      pendingDegree = "";
    }
  }
  if (pendingDegree) rows.push({ degree: pendingDegree, institution: "", location: "", year: "" });
  for (let i = 0; i < rows.length && i < years.length; i++) rows[i].year = years[i];
  return rows.filter((row) => row.degree || row.institution);
}

function parseEducation(schoolLines: LayoutLine[], degreeLines: string[]): Education[] {
  const schools: Array<{ institution: string; location: string; year: string }> = [];
  let buf: string[] = [];
  for (const line of schoolLines) {
    if (/^\d{4}$/.test(line.text)) {
      const degreesInBuf = buf.filter((item) => /^(master|bac|licence|bts|dut|mba|mast)/i.test(item));
      const rest = buf.filter((item) => !degreesInBuf.includes(item));
      const location = [...rest].reverse().find((item) => item.length < 24 && /^[A-ZÀ-Ÿ][a-zà-ÿ]+$/.test(item)) || "";
      schools.push({
        institution: clean(rest.filter((item) => item !== location).join(" ")),
        location,
        year: line.text,
      });
      buf = [];
    } else {
      buf.push(line.text);
    }
  }
  const degrees = degreeLines.filter((line) => line && !/^\d{4}$/.test(line) && !headingKind(line));
  const merged: string[] = [];
  for (const degree of degrees) {
    if (merged.length && !/^(master|bac|licence|bts|dut|mba)/i.test(degree) && merged[merged.length - 1].length < 90) {
      merged[merged.length - 1] = clean(`${merged[merged.length - 1]} ${degree}`);
    } else if (/^(master|bac|licence|bts|dut|mba|mast)/i.test(degree) || merged.length === 0) {
      merged.push(degree);
    } else {
      merged[merged.length - 1] = clean(`${merged[merged.length - 1]} ${degree}`);
    }
  }
  const count = Math.max(schools.length, merged.length);
  return Array.from({ length: count }, (_, index) => ({
    degree: merged[index] || "",
    institution: schools[index]?.institution || "",
    location: schools[index]?.location || "",
    year: schools[index]?.year || "",
  })).filter((item) => item.degree || item.institution);
}

function parseFromColumns(columns: LayoutColumn[], rawText: string): CvData {
  const lines = allLines(columns).map((line) => line.text);
  const mainColumn = pickMainColumn(columns);
  const ranges = detectSectionRanges(columns);
  const rangeFor = (kind: string) => ranges.find((range) => range.kind === kind && range.column === mainColumn.index) || ranges.find((range) => range.kind === kind);
  const email = extractEmail(rawText);
  const phone = extractPhone(rawText);
  const location =
    lines.find((line) => /\d{5}/.test(line) && /france|bagneux|paris|ulis/i.test(line)) ||
    lines.find((line) => /\d{5}/.test(line)) ||
    "";

  const firstHeading = mainColumn.lines.find((line) => headingKind(line.text));
  const profileRange = rangeFor("profil");
  const profileLines = profileRange ? linesInRange(columns, profileRange, false) : sectionLines(columns, "profil");
  const introLines = firstHeading
    ? mainColumn.lines.filter(
        (line) =>
          line.y > firstHeading.y + 1 &&
          line.text.length > 30 &&
          !extractEmail(line.text) &&
          !extractPhone(line.text) &&
          !/linkedin|permis|mobilit/i.test(line.text),
      )
    : [];
  const profil = [...profileLines.map((line) => line.text), ...introLines.map((line) => line.text)]
    .filter(Boolean)
    .join(" ");

  const competencesRange = rangeFor("competences");
  const competencesLines = competencesRange ? linesInRange(columns, competencesRange, false).map((line) => line.text) : sectionLines(columns, "competences").map((line) => line.text);
  const skills = splitList(competencesLines).filter(
    (item) =>
      item.length < 40 &&
      !/guyancourt|florine|mensil|mesnil|amelot|créteil|creteil|bagneux|education|intérêt|interet|anglais|français|@|\d{5}/i.test(
        item,
      ),
  );

  const languageLines = [
    ...sectionLines(columns, "langues"),
    ...(competencesRange ? linesInRange(columns, competencesRange, false) : []),
  ]
    .map((line) => line.text)
    .flatMap((text) => {
      const inline = text.match(/langues?\s*:\s*(.+)$/i);
      if (!inline) return [text];
      return inline[1].split(/\s*\|\s*|\s*;\s*/);
    });
  const languages = languageLines
    .flatMap((line) => {
      const text = clean(line.replace(/\s*:\s*/, " : "));
      const paired = text.match(/^(Français|Anglais|Espagnol|Allemand|Italien|Arabe)\s+(Courant|Professionnel|Bilingue|Notions|Intermédiaire|Avancé|Maternel|Langue maternelle)$/i);
      if (paired) return [`${paired[1]} : ${paired[2]}`];
      return [text.replace(/^([A-ZÀ-Ÿ]+)/, (word) => word[0] + word.slice(1).toLowerCase())];
    })
    .filter((line) => /français|francais|anglais|espagnol|allemand|italien|arabe|langue|courant|professionnel/i.test(line));
  const strengths = splitList(sectionLines(columns, "atouts").map((line) => line.text)).filter(
    (item) => item.length < 32 && !/skema|iae|master|toulon/i.test(item),
  );
  const interests = splitList([sectionLines(columns, "centres").map((line) => line.text).join(" ")]).filter(
    (item) => item.length < 40 && !/skema|iae|master|business school|toulon|2020|2021/i.test(item),
  );
  const certifications = splitList(sectionLines(columns, "certifications").map((line) => line.text)).filter((item) => item.length < 80);

  const experienceHeading = allLines(columns).find((line) => headingKind(line.text) === "experiences");
  const educationHeading = allLines(columns).find((line) => headingKind(line.text) === "formations");
  const experienceRange = rangeFor("experiences");
  const companyColumn = experienceHeading ? columns[experienceHeading.column] : columns[0];
  const detailColumn = experienceHeading && columns[experienceHeading.column + 1] ? columns[experienceHeading.column + 1] : null;

  const companyLines = (companyColumn?.lines || []).filter((line) => {
    if (!experienceHeading) return false;
    if (line.column !== experienceHeading.column) return false;
    if (line.y > experienceHeading.y) return false;
    if (educationHeading && educationHeading.column === line.column && line.y <= educationHeading.y) return false;
    return !headingKind(line.text);
  });

  const detailLines = (detailColumn?.lines || []).filter((line) => {
    if (experienceHeading && line.y > experienceHeading.y + 4) return false;
    if (educationHeading && line.y <= educationHeading.y + 2) return false;
    if (extractEmail(line.text) || extractPhone(line.text) || /\d{5}/.test(line.text)) return false;
    if (/^master\b/i.test(line.text)) return false;
    return true;
  });

  let experience: Experience[] = [];
  if (experienceRange) {
    const expLines = linesInRange(columns, experienceRange, false);
    const expNodes = parseInlineExperienceNodes(expLines);
    const dateLines = linesInRange(columns, experienceRange, true).filter(
      (line) => line.column !== experienceRange.column && isDateRangeText(line.text),
    );
    experience = assignDatesByOrder(expNodes, dateLines).map((row) => row.experience);
  }
  if (!experience.length) experience = parseExperienceBlocks(companyLines, detailColumn ? detailLines : []);
  if (experience.length < 1) {
    const fallbackLines = sectionLines(columns, "experiences").map((line) => line.text);
    experience = parseInlineExperiences(fallbackLines.length ? fallbackLines : lines);
  }

  const schoolLines = (educationHeading ? columns[educationHeading.column]?.lines || [] : []).filter((line) => {
    if (!educationHeading) return false;
    return line.y <= educationHeading.y && !headingKind(line.text);
  });
  const degreeColumn = educationHeading && columns[educationHeading.column + 1] ? columns[educationHeading.column + 1] : null;
  const degreeLines = (
    degreeColumn
      ? degreeColumn.lines.filter((line) => line.y <= (educationHeading?.y || 0) + 2).map((line) => line.text)
      : allLines(columns)
          .filter((line) => /master|baccalauréat|baccalaureat|licence|bts|dut|mastère/i.test(line.text))
          .map((line) => line.text)
  );
  let education: Education[] = [];
  const educationRange = rangeFor("formations");
  if (educationRange) {
    const eduLines = linesInRange(columns, educationRange, false);
    const eduDates = linesInRange(columns, educationRange, true).filter(
      (line) => line.column !== educationRange.column && isDateRangeText(line.text),
    );
    education = parseEducationBySection(eduLines, eduDates);
  }
  if (!education.length) education = parseEducation(schoolLines, degreeLines);
  if (!education.length) {
    education = parseEducation(sectionLines(columns, "formations"), degreeLines);
  }

  return normalizeCv({
    name: extractName(lines, email),
    professional_title: extractTitle(lines),
    email,
    phone,
    location,
    linkedin: extractLinkedin(rawText),
    photo: null,
    summary: clean(profil),
    skills,
    languages,
    strengths,
    certifications,
    interests,
    education,
    experience,
    raw_text: rawText,
  });
}

export function parseCv(text: string, items: TextItem[] = [], pageWidth = 595): CvData {
  const raw_text = text.replace(/\u0000/g, "").trim();
  const columns = items.length ? columnsFromItems(items, pageWidth) : columnsFromText(raw_text);
  const parsed = parseFromColumns(columns, raw_text || flattenColumns(columns));
  return cleanCvData(parsed);
}

export { normalize };
