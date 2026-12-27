"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CopyButton } from "@/components/CopyButton";
import { LetterWordEditor } from "@/components/LetterWordEditor";
import { loadLetterChoice, saveLetterChoice, type LetterChoice } from "@/lib/client-store";
import {
  LETTER_TONES,
  TONE_LABELS_FR,
  assembleLetter,
  generateCoverLetter,
  isStaleGeneratedLetter,
  type LetterLang,
  type LetterTone,
} from "@/lib/cover-letter-engine";
import {
  FAMILY_LABELS_FR,
  NOUHAYLA_ENGLISH_LETTER_MODELS,
  NOUHAYLA_LETTER_MODELS,
  generateNouhaylaLetter,
  isNouhaylaChebaibiProfile,
  letterHtmlToPlain,
  letterPlainToHtml,
  looksLikeLetterHtml,
  nouhaylaEnglishImportedCount,
  nouhaylaImportedCount,
  nouhaylaLibraryReady,
  offerLooksEnglish,
} from "@/lib/nouhayla-letters";
import type { Job, ResumeData } from "@/lib/types";

export type LetterStudioChange = {
  englishModel: boolean;
  letterChoice?: LetterChoice;
};

function usableSavedLetter(saved: string | undefined, resume: ResumeData) {
  const text = (saved || "").trim();
  if (!text || text === "<p><br></p>") return "";
  if (isStaleGeneratedLetter(text, resume)) return "";
  return text;
}

export function LetterStudio({
  resume,
  job,
  lang,
  profileName,
  initialLetter,
  translateView,
  onChange,
}: {
  resume: ResumeData;
  job: Job;
  lang: LetterLang;
  profileName?: string;
  initialLetter?: string;
  translateView?: boolean;
  onChange: (next: string, meta?: LetterStudioChange) => void;
}) {
  const nouhayla = isNouhaylaChebaibiProfile(resume, profileName);
  const jobKey = String(job.id);
  const [choice, setChoice] = useState<LetterChoice>(() => {
    const saved = typeof window === "undefined" ? "" : loadLetterChoice(jobKey);
    if (saved === "models" && nouhayla) return "models";
    return "cv";
  });

  useEffect(() => {
    const saved = loadLetterChoice(jobKey);
    if (saved === "models" && nouhayla) setChoice("models");
    else setChoice("cv");
  }, [jobKey, nouhayla]);

  function choose(next: LetterChoice) {
    const resolved = next === "models" && nouhayla ? "models" : "cv";
    setChoice(resolved);
    saveLetterChoice(jobKey, resolved);
  }

  return (
    <div className="stack">
      <article className="card stack">
        <h2>Quelle lettre voulez-vous utiliser ?</h2>
        <p className="muted">Choisissez la lettre, puis modifiez-la comme dans un traitement de texte.</p>
        <div className="toolbar" style={{ marginTop: 0 }}>
          <button
            type="button"
            className={`btn secondary ${choice === "cv" ? "active-template" : ""}`}
            onClick={() => choose("cv")}
          >
            Lettre adaptée à mon CV
          </button>
          {nouhayla ? (
            <button
              type="button"
              className={`btn secondary ${choice === "models" ? "active-template" : ""}`}
              onClick={() => choose("models")}
            >
              Mes modèles préparés
            </button>
          ) : null}
        </div>
        <p className="muted">
          {choice === "models"
            ? "Les modèles préparés sont proposés d'après le titre du poste. Vous pouvez en choisir un autre, puis modifier le texte."
            : "Cette lettre reprend votre nom, vos coordonnées, l'entreprise, le poste, vos compétences et votre expérience."}
        </p>
      </article>
      {choice === "models" && nouhayla ? (
        <NouhaylaLetterStudio
          resume={resume}
          job={job}
          lang={lang}
          initialLetter={initialLetter}
          translateView={translateView}
          onChange={onChange}
        />
      ) : (
        <CvLetterStudio
          resume={resume}
          job={job}
          lang={lang}
          initialLetter={initialLetter}
          onChange={onChange}
        />
      )}
    </div>
  );
}

function modelKey(kind: "fr" | "en", id: string | number) {
  return `${kind}:${id}`;
}

function looksLikeCvAdaptedLetter(letter: string) {
  const plain = letterHtmlToPlain(letter);
  return /je vous adresse ma candidature|je souhaite vous proposer ma candidature|i am applying for the|i would like to apply/i.test(
    plain,
  );
}

function NouhaylaLetterStudio({
  resume,
  job,
  lang,
  initialLetter,
  translateView,
  onChange,
}: {
  resume: ResumeData;
  job: Job;
  lang: LetterLang;
  initialLetter?: string;
  translateView?: boolean;
  onChange: (next: string, meta?: LetterStudioChange) => void;
}) {
  const suggested = useMemo(
    () =>
      generateNouhaylaLetter(
        job,
        translateView || lang === "en" ? { lang: "en" } : { lang: "fr", offerDefault: true },
      ),
    [job, lang, translateView],
  );
  const [choice, setChoice] = useState(() =>
    suggested.englishModel ? modelKey("en", suggested.model.id) : modelKey("fr", suggested.model.id),
  );
  const [html, setHtml] = useState(() => {
    if (initialLetter && looksLikeLetterHtml(initialLetter) && !isStaleGeneratedLetter(initialLetter)) return initialLetter;
    if (initialLetter?.trim() && !isStaleGeneratedLetter(initialLetter)) return letterPlainToHtml(initialLetter);
    return suggested.html;
  });
  const [englishModel, setEnglishModel] = useState(suggested.englishModel && !translateView);

  useEffect(() => {
    setChoice(suggested.englishModel ? modelKey("en", suggested.model.id) : modelKey("fr", suggested.model.id));
    const saved = usableSavedLetter(initialLetter, resume);
    if (saved && !looksLikeCvAdaptedLetter(saved)) {
      const next = looksLikeLetterHtml(saved) ? saved : letterPlainToHtml(saved);
      setHtml(next);
      const useEnglish = !translateView && suggested.englishModel;
      setEnglishModel(useEnglish);
      onChange(next, { englishModel: useEnglish, letterChoice: "models" });
      return;
    }
    setHtml(suggested.html);
    setEnglishModel(suggested.englishModel && !translateView);
    onChange(suggested.html, { englishModel: suggested.englishModel && !translateView, letterChoice: "models" });
    // Reload the suggested letter when the offer or language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.id, lang, suggested.model.id, translateView]);

  function applyFrenchModel(nextId: number) {
    const generated = generateNouhaylaLetter(job, { lang, modelId: nextId });
    setChoice(modelKey("fr", nextId));
    setHtml(generated.html);
    setEnglishModel(false);
    onChange(generated.html, { englishModel: false, letterChoice: "models" });
  }

  function applyEnglishModel(nextId: string) {
    const generated = generateNouhaylaLetter(job, { englishModelId: nextId });
    setChoice(modelKey("en", nextId));
    setHtml(generated.html);
    setEnglishModel(true);
    onChange(generated.html, { englishModel: true, letterChoice: "models" });
  }

  const imported = nouhaylaImportedCount();
  const englishImported = nouhaylaEnglishImportedCount();
  const ready = nouhaylaLibraryReady();
  const [kind, rawId] = choice.split(":");
  const currentFrench = kind === "fr" ? NOUHAYLA_LETTER_MODELS.find((item) => item.id === Number(rawId)) : null;
  const currentEnglish = kind === "en" ? NOUHAYLA_ENGLISH_LETTER_MODELS.find((item) => item.id === rawId) : null;
  const current = currentEnglish || currentFrench || suggested.model;
  const plain = letterHtmlToPlain(html);
  const offerEnglish = offerLooksEnglish(job);

  return (
    <article className="card stack">
      <h2>Lettre de motivation</h2>
      <p className="muted">
        Modèles français 1 à 70 et anglais EN-01 à EN-50. Le modèle est choisi d&apos;après le titre du poste. Vous pouvez
        le changer, puis modifier le texte comme dans un traitement de texte.
      </p>
      <p className="muted">
        Le bouton « Traduire tout en anglais » continue de traduire le CV et la lettre comme avant.
      </p>
      {!ready ? (
        <p className="error">
          {imported}/70 lettres françaises sont importées. Aucun texte n&apos;a été inventé.
        </p>
      ) : null}
      {englishImported < 50 ? (
        <p className="error">{englishImported}/50 lettres anglaises sont importées.</p>
      ) : null}
      {!current.body.trim() ? (
        <p className="error">Le texte de ce modèle n&apos;est pas encore importé. Choisissez un autre modèle.</p>
      ) : null}
      <label>
        Modèle de lettre
        <select
          value={choice}
          onChange={(event) => {
            const [nextKind, nextId] = event.target.value.split(":");
            if (nextKind === "en") applyEnglishModel(nextId);
            else applyFrenchModel(Number(nextId));
          }}
        >
          <optgroup label="Lettres en français">
            {NOUHAYLA_LETTER_MODELS.map((item) => (
              <option key={item.id} value={modelKey("fr", item.id)}>
                {item.id}. {item.title || FAMILY_LABELS_FR[item.family]} ({item.language === "en" ? "anglais" : "français"})
              </option>
            ))}
          </optgroup>
          <optgroup label="Lettres en anglais">
            {NOUHAYLA_ENGLISH_LETTER_MODELS.map((item) => (
              <option key={item.id} value={modelKey("en", item.id)}>
                {item.id}. {item.title}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <p className="muted">
        Suggestion : {suggested.englishModel ? suggested.model.id : `modèle ${suggested.model.id}`} ·{" "}
        {FAMILY_LABELS_FR[suggested.model.family]}
        {suggested.englishModel ? " · anglais" : ""}
        {offerEnglish ? " · offre en anglais" : ""}
        {choice !== (suggested.englishModel ? modelKey("en", suggested.model.id) : modelKey("fr", suggested.model.id))
          ? ` · modèle choisi : ${current.id}`
          : ""}
      </p>
      {englishModel ? (
        <p className="muted">Cette lettre anglaise utilise l&apos;en-tête PDF en anglais.</p>
      ) : null}
      <LetterWordEditor
        html={html}
        onChange={(nextHtml) => {
          setHtml(nextHtml);
          onChange(nextHtml, { englishModel, letterChoice: "models" });
        }}
      />
      <CopyButton text={plain} />
    </article>
  );
}

function CvLetterStudio({
  resume,
  job,
  lang,
  initialLetter,
  onChange,
}: {
  resume: ResumeData;
  job: Job;
  lang: LetterLang;
  initialLetter?: string;
  onChange: (next: string, meta?: LetterStudioChange) => void;
}) {
  const [tone, setTone] = useState<LetterTone>("corporate");
  const [html, setHtml] = useState("");
  const hydrated = useRef(false);
  useEffect(() => {
    hydrated.current = false;
  }, [job.id, lang]);

  useEffect(() => {
    const next = generateCoverLetter({ resume, job, tone, lang });
    const saved = usableSavedLetter(initialLetter, resume);
    if (!hydrated.current && saved && !looksLikePreparedModel(saved)) {
      hydrated.current = true;
      const nextHtml = looksLikeLetterHtml(saved) ? saved : letterPlainToHtml(saved);
      setHtml(nextHtml);
      onChange(nextHtml, { englishModel: false, letterChoice: "cv" });
      return;
    }
    hydrated.current = true;
    const assembled = assembleLetter(next);
    const nextHtml = letterPlainToHtml(assembled);
    setHtml(nextHtml);
    onChange(nextHtml, { englishModel: false, letterChoice: "cv" });
    // Parent saves the assembled letter; regenerating on tone/lang/resume/job is intended.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resume, job, tone, lang]);

  const assembled = letterHtmlToPlain(html);

  return (
    <article className="card stack">
      <h2>Lettre de motivation</h2>
      <p className="muted">
        Lettre adaptée à votre CV. Les faits viennent uniquement de votre CV et de l&apos;offre. Vous pouvez la modifier
        comme dans un traitement de texte.
      </p>
      <div>
        <p className="muted" style={{ marginBottom: 8 }}>
          Ton
        </p>
        <div className="toolbar" style={{ marginTop: 0 }}>
          {LETTER_TONES.map((id) => (
            <button
              key={id}
              type="button"
              className={`btn secondary ${tone === id ? "active-template" : ""}`}
              onClick={() => setTone(id)}
            >
              {TONE_LABELS_FR[id]}
            </button>
          ))}
        </div>
      </div>
      <LetterWordEditor
        html={html}
        onChange={(nextHtml) => {
          setHtml(nextHtml);
          onChange(nextHtml, { englishModel: false, letterChoice: "cv" });
        }}
      />
      <CopyButton text={assembled} />
    </article>
  );
}

function looksLikePreparedModel(letter: string) {
  const plain = letterHtmlToPlain(letter).trim();
  return /^(objet\s*:|madame, monsieur|dear hiring manager|application for)/i.test(plain);
}
