"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { AtsPanel } from "@/components/AtsPanel";
import { CopyButton } from "@/components/CopyButton";
import { InterviewPanel } from "@/components/InterviewPanel";
import { LetterStudio } from "@/components/LetterStudio";
import { SendKit } from "@/components/SendKit";
import { TranslateBar } from "@/components/TranslateBar";
import { A4Studio } from "@/components/cv/A4Studio";
import { CvThemePicker } from "@/components/cv/CvThemePicker";
import { LayoutTools } from "@/components/cv/LayoutTools";
import { OriginalCvPreview } from "@/components/cv/OriginalCvPreview";
import {
  activeProfileId,
  addManualJob,
  listProfiles,
  loadOfferProfile,
  loadOfferResume,
  loadOfferTheme,
  loadProfileResume,
  findStoredJob,
  loadLetter,
  loadLetterChoice,
  loadLetterEn,
  loadOfferResumeEn,
  saveLetter,
  saveLetterChoice,
  saveLetterEn,
  saveOfferProfile,
  saveOfferResume,
  saveOfferResumeEn,
  saveOfferTheme,
  saveProfileResume,
  type ResumeProfileMeta,
} from "@/lib/client-store";
import { translateCoverLetter, translateResume, type TranslateProgress } from "@/lib/translator";
import { generateCoverLetter, isStaleGeneratedLetter, letterFromDraft } from "@/lib/cover-letter-engine";
import { repairResumeIdentity } from "@/lib/cv-identity";
import {
  generateNouhaylaLetter,
  isNouhaylaChebaibiProfile,
  looksLikeLetterHtml,
  offerLooksEnglish,
} from "@/lib/nouhayla-letters";
import { buildSendKit } from "@/lib/skills/send-kit";
import { COLOR_PALETTE } from "@/lib/cv-catalog";
import { structureOffer } from "@/lib/job-structure";
import { applyTailoredCv, normalizeResume, resumeToCvData } from "@/lib/resume";
import { downloadOriginalCv, isOriginalCvMode } from "@/lib/original-cv";
import { tailorCv } from "@/lib/tailor";
import type { CvSelection, Job, ResumeData } from "@/lib/types";

function savedLetterHasText(saved: string) {
  return saved.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim().length > 0;
}

function letterFor(resume: ResumeData, job: Job, lang: "fr" | "en", profileName = "", choice: "cv" | "models" = "cv") {
  const safeResume = repairResumeIdentity(resume);
  if (choice === "models" && isNouhaylaChebaibiProfile(safeResume, profileName)) {
    // lang "en" is the existing translate-button path and must stay unchanged.
    if (lang === "en") return generateNouhaylaLetter(job, { lang: "en" }).html;
    return generateNouhaylaLetter(job, { lang: "fr", offerDefault: true }).html;
  }
  return letterFromDraft(generateCoverLetter({ resume: safeResume, job, lang, tone: "corporate" }));
}

function usableOfferLetter(saved: string, resume: ResumeData) {
  if (!savedLetterHasText(saved)) return "";
  if (isStaleGeneratedLetter(saved, resume)) return "";
  return saved;
}

function defaultEnglishLetter(resume: ResumeData, job: Job, profileName = "") {
  return isNouhaylaChebaibiProfile(resume, profileName) && offerLooksEnglish(job);
}

export function OfferClient() {
  const params = useSearchParams();
  const router = useRouter();
  const id = params.get("id") || "";
  const [job, setJob] = useState<Job | null>(null);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [letter, setLetter] = useState("");
  const [letterEn, setLetterEn] = useState("");
  const [resumeEn, setResumeEn] = useState<ResumeData | null>(null);
  const [english, setEnglish] = useState(false);
  const [translateBusy, setTranslateBusy] = useState(false);
  const [translateProgress, setTranslateProgress] = useState<TranslateProgress | null>(null);
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteCompany, setPasteCompany] = useState("");
  const [pasteText, setPasteText] = useState("");
  const [pasteError, setPasteError] = useState("");
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<CvSelection>("experiences");
  const [editing, setEditing] = useState(false);
  const [profiles, setProfiles] = useState<ResumeProfileMeta[]>([]);
  const [profileId, setProfileId] = useState("");
  const [pane, setPane] = useState<"dossier" | "ats" | "envoi" | "entretien">("dossier");
  const [originalMode, setOriginalMode] = useState(false);
  const [englishLetter, setEnglishLetter] = useState(false);

  useEffect(() => {
    const items = listProfiles();
    const chosen = loadOfferProfile(id) || activeProfileId();
    const offerStored = loadOfferResume(id);
    const stored = repairResumeIdentity(offerStored || loadProfileResume(chosen));
    const offerTheme = loadOfferTheme(id);
    setProfiles(items);
    setProfileId(chosen);
    setOriginalMode(isOriginalCvMode(chosen));
    setResume(offerTheme ? { ...stored, theme: { ...stored.theme, ...offerTheme } } : stored);
    if (chosen && !offerStored) saveProfileResume(chosen, stored);
    if (id) saveOfferResume(id, stored);
    setResumeEn(loadOfferResumeEn(id));
    const storedLetterEn = loadLetterEn(id);
    if (storedLetterEn) setLetterEn(storedLetterEn);
    fetch("/jobs.json")
      .then((res) => res.json())
      .then((payload: { jobs?: Array<Job & { id: number }> }) => {
        const found = findStoredJob(id, payload.jobs || []);
        setJob(found);
        if (found && stored) {
          const profileName = items.find((item) => item.id === chosen)?.name || "";
          const savedChoice = loadLetterChoice(id) || "cv";
          const saved = usableOfferLetter(loadLetter(id), stored);
          const next = saved || letterFor(stored, found, "fr", profileName, savedChoice);
          setLetter(next);
          setEnglishLetter(
            savedChoice === "models" &&
              defaultEnglishLetter(stored, found, profileName) &&
              (!savedLetterHasText(saved) || /dear hiring manager|hello,/i.test(saved)),
          );
          if (!loadLetterEn(id)) setLetterEn(letterFor(stored, found, "en", profileName, savedChoice));
          saveLetter(id, next);
          saveLetterChoice(id, savedChoice);
        }
      })
      .catch(() => {
        const found = findStoredJob(id);
        setJob(found);
        if (found && stored) {
          const profileName = items.find((item) => item.id === chosen)?.name || "";
          const savedChoice = loadLetterChoice(id) || "cv";
          const saved = usableOfferLetter(loadLetter(id), stored);
          const next = saved || letterFor(stored, found, "fr", profileName, savedChoice);
          setLetter(next);
          setEnglishLetter(
            savedChoice === "models" &&
              defaultEnglishLetter(stored, found, profileName) &&
              (!savedLetterHasText(saved) || /dear hiring manager|hello,/i.test(saved)),
          );
          if (!loadLetterEn(id)) setLetterEn(letterFor(stored, found, "en", profileName, savedChoice));
          saveLetter(id, next);
          saveLetterChoice(id, savedChoice);
        }
      })
      .finally(() => setReady(true));
  }, [id]);

  function chooseProfile(nextId: string) {
    const stored = repairResumeIdentity(loadProfileResume(nextId));
    setProfileId(nextId);
    saveOfferProfile(id, nextId);
    saveProfileResume(nextId, stored);
    setOriginalMode(isOriginalCvMode(nextId));
    setResume(stored);
    saveOfferResume(id, stored);
    setResumeEn(null);
    if (job) {
      const profileName = profiles.find((item) => item.id === nextId)?.name || "";
      const savedChoice = loadLetterChoice(id) || "cv";
      const next = letterFor(stored, job, "fr", profileName, savedChoice);
      setLetter(next);
      setLetterEn(letterFor(stored, job, "en", profileName, savedChoice));
      saveLetter(id, next);
      setEnglish(false);
      setEnglishLetter(defaultEnglishLetter(stored, job, profileName));
    }
  }

  const tailored = useMemo(() => {
    if (!resume || !job) return resume;
    if (originalMode) return resume;
    return applyTailoredCv(resume, tailorCv(resumeToCvData(resume), job));
  }, [resume, job, originalMode]);

  function updateTheme(next: ResumeData) {
    if (english) {
      const translated = normalizeResume({ ...next, theme: { ...next.theme, lang: "en" } });
      setResumeEn(translated);
      saveOfferResumeEn(id, translated);
      saveOfferTheme(id, next.theme);
      return;
    }
    setResume(next);
    saveOfferResume(id, next);
    saveOfferTheme(id, next.theme);
  }

  async function onTranslate(target: "fr" | "en") {
    if (!job || !resume) return;
    if (target === "fr") {
      setEnglish(false);
      setEnglishLetter(
        defaultEnglishLetter(resume, job, profiles.find((item) => item.id === profileId)?.name || "") &&
          /dear hiring manager|hello,/i.test(letter),
      );
      setTranslateProgress({ status: "Version française affichée.", progress: 100 });
      return;
    }
    if (resumeEn) {
      setEnglish(true);
      setEnglishLetter(false);
      setTranslateProgress({ status: "Version anglaise affichée.", progress: 100 });
      return;
    }
    setTranslateBusy(true);
    try {
      const source = tailored || resume;
      const translated = await translateResume(source, "en", setTranslateProgress);
      setResumeEn(translated);
      saveOfferResumeEn(id, translated);
      let nextLetter = "";
      try {
        nextLetter = letterFor(
          translated,
          job,
          "en",
          profiles.find((item) => item.id === profileId)?.name || "",
          loadLetterChoice(id) || "cv",
        );
      } catch {
        nextLetter = await translateCoverLetter(letter, "en", setTranslateProgress);
      }
      setLetterEn(nextLetter);
      saveLetterEn(id, nextLetter);
      setEnglish(true);
      setEnglishLetter(false);
    } catch (error) {
      setTranslateProgress({ status: (error as Error).message, progress: 0 });
    }
    setTranslateBusy(false);
  }

  if (!ready) {
    return (
      <section className="hero">
        <p>Chargement de l&apos;offre…</p>
      </section>
    );
  }

  if (!job) {
    return (
      <section className="hero">
        <p>
          <Link href="/tableau">← Retour aux offres</Link>
        </p>
        {id ? <p>Offre introuvable.</p> : <h1>Coller une offre</h1>}
        {!id ? (
          <form
            className="card stack"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              try {
                const created = addManualJob({ title: pasteTitle, company: pasteCompany, description: pasteText });
                router.push(`/offre/?id=${created.id}`);
              } catch (error) {
                setPasteError((error as Error).message);
              }
            }}
          >
            <p className="muted">Collez le texte de l&apos;offre. La lettre utilise uniquement votre CV.</p>
            <label>
              Titre du poste
              <input value={pasteTitle} onChange={(event) => setPasteTitle(event.target.value)} />
            </label>
            <label>
              Entreprise
              <input value={pasteCompany} onChange={(event) => setPasteCompany(event.target.value)} />
            </label>
            <label>
              Texte de l&apos;offre
              <textarea rows={10} value={pasteText} onChange={(event) => setPasteText(event.target.value)} />
            </label>
            {pasteError ? <p className="error">{pasteError}</p> : null}
            <button className="btn" type="submit">
              Préparer la lettre
            </button>
          </form>
        ) : null}
      </section>
    );
  }

  const shownLetter = english ? letterEn || letter : letter;
  const offer = structureOffer(job);
  const shownResume = english
    ? resumeEn
      ? { ...resumeEn, theme: { ...resumeEn.theme, lang: "en" as const } }
      : tailored
        ? { ...tailored, theme: { ...tailored.theme, lang: "en" as const } }
        : null
    : tailored
      ? { ...tailored, theme: { ...tailored.theme, lang: "fr" as const } }
      : null;

  return (
    <section className="hero">
      <p>
        <Link href="/tableau">← Retour aux offres</Link>
      </p>
      <h1>{offer.title}</h1>
      <p className="muted">{[offer.company, offer.location, offer.contract, job.source].filter(Boolean).join(" · ")}</p>
      <div className="toolbar">
        {job.url ? (
          <a className="btn" href={job.url} target="_blank" rel="noreferrer">
            Ouvrir l&apos;annonce d&apos;origine
          </a>
        ) : null}
        {shownResume || originalMode ? (
          <>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                if (originalMode && !english) {
                  downloadOriginalCv(profileId).catch(() => undefined);
                  return;
                }
                if (!shownResume) return;
                import("@/lib/client-pdf").then(({ exportResumePdf }) => exportResumePdf(shownResume));
              }}
            >
              {originalMode && !english ? "Télécharger le CV d'origine" : "Télécharger le CV"}
            </button>
            <button
              className="btn secondary"
              type="button"
              onClick={() => {
                if (!shownResume) return;
                import("@/lib/client-pdf").then(({ exportLetterPdf }) =>
                  exportLetterPdf(shownLetter, shownResume.identite.nom, shownResume, {
                    html: looksLikeLetterHtml(shownLetter),
                    nouhaylaHeader:
                      (loadLetterChoice(id) || "cv") === "models" &&
                      isNouhaylaChebaibiProfile(
                        shownResume,
                        profiles.find((item) => item.id === profileId)?.name || "",
                      ),
                    nouhaylaHeaderLang: englishLetter ? "en" : "fr",
                  }),
                );
              }}
            >
              Télécharger la lettre
            </button>
            <TranslateBar
              busy={translateBusy}
              progress={translateProgress}
              currentLang={english ? "en" : "fr"}
              onTranslate={onTranslate}
            />
            <button className="btn secondary" type="button" onClick={() => setEditing((value) => !value)}>
              {editing ? "Masquer l'éditeur" : "Modifier / déplacer les blocs"}
            </button>
            <Link className="btn secondary" href="/mon-cv">
              Modifier le contenu du CV
            </Link>
          </>
        ) : null}
      </div>
      {english && !resumeEn ? (
        <p className="muted">Cliquez sur « Traduire tout en anglais » pour traduire le CV et générer la lettre en anglais.</p>
      ) : null}
      <article className="card offer-facts">
        <div className="offer-facts-head">
          <h2>Offre en bref</h2>
          <CopyButton text={offer.summary} label="Copier le résumé" />
        </div>
        <dl className="offer-grid">
          <div>
            <dt>Titre</dt>
            <dd>{offer.title}</dd>
          </div>
          <div>
            <dt>Entreprise</dt>
            <dd>{offer.company}</dd>
          </div>
          <div>
            <dt>Ville / lieu</dt>
            <dd>{offer.location}</dd>
          </div>
          <div>
            <dt>Date de publication</dt>
            <dd>{offer.postedAt}</dd>
          </div>
          <div>
            <dt>Contrat</dt>
            <dd>{offer.contract}</dd>
          </div>
          <div>
            <dt>Télétravail</dt>
            <dd>{offer.remote}</dd>
          </div>
          <div>
            <dt>Salaire</dt>
            <dd>{offer.salary}</dd>
          </div>
          <div>
            <dt>Lien original</dt>
            <dd>
              {job.url ? (
                <a href={job.url} target="_blank" rel="noreferrer">
                  Ouvrir l&apos;annonce
                </a>
              ) : (
                "Non précisé"
              )}
            </dd>
          </div>
        </dl>
      </article>
      <article className="card stack">
        <div className="offer-facts-head">
          <h2>Missions</h2>
          <CopyButton text={offer.missions.map((item) => `- ${item}`).join("\n")} label="Copier les missions" />
        </div>
        <ul className="offer-list">
          {offer.missions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
      <article className="card stack">
        <div className="offer-facts-head">
          <h2>Outils et compétences demandées</h2>
          <CopyButton text={offer.tools.join(", ")} label="Copier les outils" />
        </div>
        <p className="chip-row">
          {offer.tools.map((item) => (
            <span className="chip" key={item}>
              {item}
            </span>
          ))}
        </p>
      </article>
      <article className="card">
        <h2>Profil recherché</h2>
        <p>{offer.profile}</p>
      </article>
      <details className="card">
        <summary>Texte original de l&apos;annonce</summary>
        <p>{offer.original}</p>
      </details>
      {!resume || (!resume.identite.nom && !originalMode && !resume.raw_text) ? (
        <p>
          Remplissez d&apos;abord votre CV. <Link href="/mon-cv">Mon CV</Link>
        </p>
      ) : (
        <>
          <article className="card">
            <h2>Choisir le CV et la lettre</h2>
            <p className="muted">
              {originalMode
                ? "Ce CV est utilisé tel quel. Le fichier d'origine est conservé, sans modèle reconstruit."
                : "Choisissez le CV, puis modifiez-le sur la feuille à tout moment. Les missions sont seulement réordonnées. Rien n'a été ajouté. Le thème change le style du CV, pas les couleurs du site."}
            </p>
            <label>
              CV à utiliser
              <select value={profileId} onChange={(event) => chooseProfile(event.target.value)}>
                {profiles.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            {originalMode && !english ? null : (
              <>
                <CvThemePicker
                  template={(english && resumeEn ? resumeEn : resume)!.theme.template}
                  onPick={(templateId, color) => {
                    const current = english && resumeEn ? resumeEn : resume;
                    if (!current) return;
                    updateTheme({
                      ...current,
                      theme: { ...current.theme, template: templateId, color },
                    });
                  }}
                />
                <label>
                  Couleur du CV
                  <input
                    type="color"
                    value={(english && resumeEn ? resumeEn : resume)?.theme.color || "#1e3a5f"}
                    onChange={(event) => {
                      const current = english && resumeEn ? resumeEn : resume;
                      if (!current) return;
                      updateTheme({ ...current, theme: { ...current.theme, color: event.target.value } });
                    }}
                  />
                </label>
                <div className="toolbar">
                  {COLOR_PALETTE.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className="swatch"
                      style={{ background: color }}
                      aria-label={`Couleur du CV ${color}`}
                      onClick={() => {
                        const current = english && resumeEn ? resumeEn : resume;
                        if (!current) return;
                        updateTheme({ ...current, theme: { ...current.theme, color } });
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </article>
          {editing && shownResume ? (
            <LayoutTools
              data={shownResume}
              selected={selected}
              onSelect={setSelected}
              onChange={(next) => updateTheme(normalizeResume(next))}
              onUndo={() => undefined}
              canUndo={false}
            />
          ) : null}
          {originalMode && !english ? (
            <OriginalCvPreview profileId={profileId} rawText={resume?.raw_text} />
          ) : shownResume ? (
            <article className="card">
              <h2>Aperçu du CV adapté</h2>
              <p className="muted">Cliquez sur le texte du CV pour le modifier. Les changements restent sur cette offre.</p>
              <A4Studio
                resume={shownResume}
                selected={selected}
                onSelect={setSelected}
                onChange={(next) => updateTheme(normalizeResume(next))}
              />
            </article>
          ) : null}
          <div className="toolbar">
            {(
              [
                ["dossier", "CV et lettre"],
                ["ats", "Score ATS"],
                ["envoi", "Textes d'envoi"],
                ["entretien", "Entretien"],
              ] as const
            ).map(([idPane, label]) => (
              <button
                key={idPane}
                type="button"
                className={`btn secondary ${pane === idPane ? "active-template" : ""}`}
                onClick={() => setPane(idPane)}
              >
                {label}
              </button>
            ))}
          </div>
          {pane === "ats" ? (
            <AtsPanel
              resume={resume}
              job={job}
              onAddSkill={(next) => {
                setResume(next);
                if (profileId) saveProfileResume(profileId, next);
              }}
            />
          ) : null}
          {pane === "envoi" ? <SendKit resume={resume} job={job} /> : null}
          {pane === "entretien" ? <InterviewPanel resume={resume} job={job} /> : null}
          {pane === "dossier" ? (
            <>
              <LetterStudio
                resume={english && resumeEn ? resumeEn : resume}
                job={job}
                lang={english && resumeEn ? "en" : "fr"}
                translateView={Boolean(english && resumeEn)}
                profileName={profiles.find((item) => item.id === profileId)?.name || ""}
                initialLetter={shownLetter}
                onChange={(next, meta) => {
                  if (meta?.letterChoice) saveLetterChoice(id, meta.letterChoice);
                  if (english && resumeEn) {
                    setLetterEn(next);
                    saveLetterEn(id, next);
                    setEnglishLetter(Boolean(meta?.englishModel));
                  } else {
                    setLetter(next);
                    saveLetter(id, next);
                    setEnglishLetter(Boolean(meta?.englishModel));
                  }
                }}
              />
            </>
          ) : null}
          <HelloWorkMessage resume={resume} job={job} />
        </>
      )}
    </section>
  );
}

function HelloWorkMessage({ resume, job }: { resume: ResumeData; job: Job }) {
  const kit = buildSendKit(resume, job);
  return (
    <article className="card stack">
      <h2>Message HelloWork</h2>
      <p className="muted">Copiez ce message, puis envoyez-le vous-même sur HelloWork. Rien n&apos;est envoyé automatiquement.</p>
      <textarea rows={8} readOnly value={kit.hellowork} />
      <CopyButton text={kit.hellowork} label="Copier le message HelloWork" />
    </article>
  );
}
