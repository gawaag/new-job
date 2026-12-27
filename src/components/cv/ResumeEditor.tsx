"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AtsCheck } from "@/components/AtsCheck";
import { A4Studio } from "@/components/cv/A4Studio";
import { CvThemePicker } from "@/components/cv/CvThemePicker";
import { DossierTools } from "@/components/cv/DossierTools";
import { ImportReview } from "@/components/cv/ImportReview";
import { LayoutTools } from "@/components/cv/LayoutTools";
import { OriginalCvPreview } from "@/components/cv/OriginalCvPreview";
import { ProfileSwitcher } from "@/components/cv/ProfileSwitcher";
import { TranslateBar } from "@/components/TranslateBar";
import { activeProfileId, loadResume, loadResumeEn, saveResume as persistResume, saveResumeEn } from "@/lib/client-store";
import { translateResume, type TranslateProgress } from "@/lib/translator";
import { renderResumeDocument, type CvAppearance } from "@/lib/cv-templates";
import {
  downloadOriginalCv,
  loadOriginalCvMeta,
  mimeForFilename,
  saveOriginalCvFile,
  setCvUseMode,
} from "@/lib/original-cv";
import { preserveOriginalWriting } from "@/lib/cv-preserve";
import { validateResume, type CvAlert } from "@/lib/skills/cv-cleaner";
import { COLOR_PALETTE } from "@/lib/cv-catalog";
import {
  blockFilled,
  emptyExperience,
  emptyFormation,
  emptyResume,
  normalizeResume,
} from "@/lib/resume";
import type { CvSelection, ResumeBlockId, ResumeData, ResumeExperience, ResumeFormation } from "@/lib/types";

const FORM_BLOCKS: Array<{ id: ResumeBlockId | "identite-contact"; title: string; check: ResumeBlockId[] }> = [
  { id: "identite", title: "Identité & Accroche", check: ["identite", "accroche"] },
  { id: "contact", title: "Contact", check: ["contact"] },
  { id: "experiences", title: "Expériences", check: ["experiences"] },
  { id: "formations", title: "Formations", check: ["formations"] },
  { id: "competences", title: "Compétences", check: ["competences"] },
  { id: "langues", title: "Langues", check: ["langues"] },
  { id: "atouts", title: "Atouts", check: ["atouts"] },
  { id: "certifications", title: "Certifications", check: ["certifications"] },
  { id: "centres_interet", title: "Centres d'intérêt", check: ["centres_interet"] },
  { id: "blocs_custom", title: "Blocs personnalisés", check: ["blocs_custom"] },
];

function CvVersionFrame({ resume, appearance, title }: { resume: ResumeData; appearance: CvAppearance; title: string }) {
  return (
    <iframe
      className="cv-version-frame"
      title={title}
      srcDoc={renderResumeDocument(resume, resume.theme, appearance)}
    />
  );
}

function moveItem<T>(items: T[], index: number, dir: -1 | 1) {
  const next = [...items];
  const target = index + dir;
  if (target < 0 || target >= next.length) return items;
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function lines(value: string) {
  return value
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function ResumeEditor({
  initialTitle,
  initialLocation,
  initialCountry,
  initialContract,
  filename,
  resume,
}: {
  initialTitle: string;
  initialLocation: string;
  initialCountry: string;
  initialContract: string;
  filename: string;
  resume: ResumeData | null;
}) {
  const [data, setData] = useState<ResumeData>(resume ? normalizeResume(resume) : emptyResume());
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState<string>("identite");
  const [selected, setSelected] = useState<CvSelection>("experiences");
  const [history, setHistory] = useState<ResumeData[]>([]);
  const [future, setFuture] = useState<ResumeData[]>([]);
  const [preview, setPreview] = useState<ResumeData>(resume ? normalizeResume(resume) : emptyResume());
  const [review, setReview] = useState<ResumeData | null>(null);
  const [alerts, setAlerts] = useState<CvAlert[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [originalMode, setOriginalMode] = useState(false);
  const [originalName, setOriginalName] = useState(filename);
  const [viewLang, setViewLang] = useState<"fr" | "en">("fr");
  const [translateBusy, setTranslateBusy] = useState(false);
  const [translateProgress, setTranslateProgress] = useState<TranslateProgress | null>(null);
  const saveTimer = useRef<number | null>(null);
  const previewTimer = useRef<number | null>(null);
  const dataRef = useRef(data);
  const viewLangRef = useRef<"fr" | "en">("fr");
  const resumeFrRef = useRef<ResumeData>(resume ? normalizeResume(resume) : emptyResume());
  const resumeEnRef = useRef<ResumeData | null>(null);
  const lastRemember = useRef(0);
  const hasCv = true;
  dataRef.current = data;
  viewLangRef.current = viewLang;

  function persistCurrent(next: ResumeData) {
    if (viewLangRef.current === "en") {
      resumeEnRef.current = next;
      saveResumeEn(next);
      return;
    }
    resumeFrRef.current = next;
    persistResume(next);
  }

  function showResume(next: ResumeData, lang: "fr" | "en") {
    const normalized = normalizeResume({ ...next, theme: { ...next.theme, lang } });
    viewLangRef.current = lang;
    setViewLang(lang);
    dataRef.current = normalized;
    setData(normalized);
    setPreview(normalized);
    setHistory([]);
    setFuture([]);
  }

  useEffect(() => {
    if (!resume) {
      const stored = loadResume();
      resumeFrRef.current = stored;
      resumeEnRef.current = loadResumeEn();
      setData(stored);
      setPreview(stored);
    }
    const meta = loadOriginalCvMeta();
    setOriginalMode(meta?.mode === "original");
    if (meta?.filename) setOriginalName(meta.filename);
  }, [resume]);

  const filledCount = useMemo(
    () => FORM_BLOCKS.filter((block) => block.check.some((id) => blockFilled(data, id))).length,
    [data],
  );

  async function saveResume(next = data) {
    persistCurrent(next);
  }

  function scheduleSave(next: ResumeData) {
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveResume(next)
        .then(() => setMessage("Modifications enregistrées."))
        .catch((err: Error) => setError(err.message));
    }, 900);
  }

  function schedulePreview(next: ResumeData) {
    if (previewTimer.current) window.clearTimeout(previewTimer.current);
    previewTimer.current = window.setTimeout(() => setPreview(next), 180);
  }

  function remember(snapshot: ResumeData) {
    const now = Date.now();
    if (now - lastRemember.current < 1200) return;
    lastRemember.current = now;
    setHistory((stack) => [...stack.slice(-24), snapshot]);
    setFuture([]);
  }

  function commit(next: ResumeData, immediatePreview = false) {
    dataRef.current = next;
    setData(next);
    scheduleSave(next);
    if (immediatePreview) setPreview(next);
    else schedulePreview(next);
  }

  function update(mutator: (draft: ResumeData) => ResumeData, immediatePreview = false) {
    const current = dataRef.current;
    remember(current);
    commit(mutator(structuredClone(current)), immediatePreview);
  }

  function undo() {
    setHistory((stack) => {
      const previous = stack[stack.length - 1];
      if (!previous) return stack;
      setFuture((items) => [dataRef.current, ...items].slice(0, 25));
      dataRef.current = previous;
      setData(previous);
      setPreview(previous);
      persistCurrent(previous);
      return stack.slice(0, -1);
    });
  }

  function redo() {
    setFuture((stack) => {
      const next = stack[0];
      if (!next) return stack;
      setHistory((items) => [...items.slice(-24), dataRef.current]);
      dataRef.current = next;
      setData(next);
      setPreview(next);
      persistCurrent(next);
      return stack.slice(1);
    });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
      }
      if (event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      if (previewTimer.current) window.clearTimeout(previewTimer.current);
    };
  }, []);

  async function readPendingFile() {
    if (!pendingFile) throw new Error("Choisissez d'abord un fichier de CV.");
    const { readUploadedCv } = await import("@/lib/cv-extract-browser");
    return readUploadedCv(pendingFile);
  }

  async function keepOriginalFile(file: File) {
    const profileId = activeProfileId();
    await saveOriginalCvFile(profileId, file, {
      filename: file.name,
      mime: file.type || mimeForFilename(file.name),
      mode: "original",
      savedAt: new Date().toISOString(),
    });
    setOriginalName(file.name);
    setOriginalMode(true);
  }

  async function onUseAsIs() {
    setPending(true);
    setError("");
    setMessage("Conservation du CV d'origine…");
    try {
      const uploaded = await readPendingFile();
      if (!pendingFile) throw new Error("Choisissez d'abord un fichier de CV.");
      await keepOriginalFile(pendingFile);
      const next = preserveOriginalWriting(
        {
          ...uploaded.resume,
          identite: {
            ...uploaded.resume.identite,
            photo_url: uploaded.photo || uploaded.resume.identite.photo_url || data.identite.photo_url,
          },
          theme: { ...data.theme, lang: "fr" as const },
        },
        uploaded.rawText,
      );
      persistResume(next);
      resumeFrRef.current = next;
      showResume(next, "fr");
      setReview(null);
      setAlerts([]);
      setPendingFile(null);
      setMessage("CV d'origine conservé. Vous pouvez le prévisualiser et le télécharger tel quel.");
    } catch (err) {
      setError((err as Error).message);
      setMessage("");
    }
    setPending(false);
  }

  async function onOpenInEditor() {
    setPending(true);
    setError("");
    setMessage("Lecture du CV…");
    try {
      const uploaded = await readPendingFile();
      if (pendingFile) {
        const profileId = activeProfileId();
        await saveOriginalCvFile(profileId, pendingFile, {
          filename: pendingFile.name,
          mime: pendingFile.type || mimeForFilename(pendingFile.name),
          mode: "editor",
          savedAt: new Date().toISOString(),
        });
        setOriginalName(pendingFile.name);
      }
      const next = preserveOriginalWriting(
        {
          ...uploaded.resume,
          identite: {
            ...uploaded.resume.identite,
            photo_url: uploaded.photo || uploaded.resume.identite.photo_url || data.identite.photo_url,
          },
          theme: { ...data.theme, lang: "fr" as const },
        },
        uploaded.rawText,
      );
      persistResume(next);
      resumeFrRef.current = next;
      showResume(next, "fr");
      setOriginalMode(false);
      setReview(null);
      setAlerts(validateResume(next));
      setPendingFile(null);
      setOpen("blocs_custom");
      setMessage("CV ouvert dans l'éditeur. Le texte d'origine est conservé, même si certains champs sont incomplets.");
    } catch (err) {
      setError((err as Error).message);
      setMessage("");
    }
    setPending(false);
  }

  async function openStoredOriginalInEditor() {
    setPending(true);
    setError("");
    try {
      const profileId = activeProfileId();
      setCvUseMode(profileId, "editor");
      const next = preserveOriginalWriting(dataRef.current, dataRef.current.raw_text);
      persistResume(next);
      resumeFrRef.current = next;
      showResume(next, "fr");
      setOriginalMode(false);
      setOpen("blocs_custom");
      setMessage("CV ouvert dans l'éditeur. Vous pouvez modifier chaque champ.");
    } catch (err) {
      setError((err as Error).message);
    }
    setPending(false);
  }

  async function onUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingFile) return;
    persistCurrent(data);
    setMessage("Profil enregistré dans ce navigateur.");
  }

  async function onSaveClick() {
    setPending(true);
    setError("");
    try {
      await saveResume();
      setMessage("CV enregistré.");
    } catch (err) {
      setError((err as Error).message);
    }
    setPending(false);
  }

  function onPhoto(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update((draft) => ({ ...draft, identite: { ...draft.identite, photo_url: String(reader.result || "") } }));
    reader.readAsDataURL(file);
  }

  return (
    <>
    <div className="resume-layout">
      <div className="resume-form">
        <ProfileSwitcher
          onChange={(next) => {
            const normalized = normalizeResume(next);
            resumeFrRef.current = normalized;
            resumeEnRef.current = loadResumeEn();
            showResume(normalized, "fr");
            setReview(null);
            const meta = loadOriginalCvMeta();
            setOriginalMode(meta?.mode === "original");
            setOriginalName(meta?.filename || "");
            setPendingFile(null);
            setMessage("CV changé.");
          }}
        />
        <DossierTools
          onImported={(next) => {
            const normalized = normalizeResume(next);
            resumeFrRef.current = normalized;
            resumeEnRef.current = loadResumeEn();
            showResume(normalized, "fr");
            setReview(null);
            setMessage("Dossier importé.");
          }}
        />
        {alerts.length && !review ? (
          <ul className="alert-list">
            {alerts.map((alert) => (
              <li key={`${alert.field}-${alert.message}`}>{alert.message}</li>
            ))}
          </ul>
        ) : null}
        {review ? (
          <ImportReview
            resume={review}
            alerts={alerts}
            onChange={(next) => {
              setReview(next);
              setPreview(next);
              setAlerts(validateResume(next));
            }}
            onConfirm={() => {
              persistResume(review);
              resumeFrRef.current = review;
              showResume(review, "fr");
              setReview(null);
              setAlerts([]);
              setMessage("CV enregistré après vérification.");
            }}
            onCancel={() => {
              setReview(null);
              setAlerts([]);
              setPreview(dataRef.current);
              setMessage("Lecture annulée. Le CV précédent est conservé.");
            }}
          />
        ) : null}
        <form className="card stack" onSubmit={onUpload}>
          <p className="muted">Le fichier est lu dans le CV actif. Les autres CV enregistrés restent en place.</p>
          <h2>Déposer un CV</h2>
          <p className="muted">{originalName ? `Fichier actuel : ${originalName}` : "PDF, Word (.docx) ou texte."}</p>
          <label>
            Fichier
            <input
              name="file"
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(event) => {
                const file = event.target.files?.[0] || null;
                setPendingFile(file);
                setError("");
                setMessage(file ? "Choisissez comment utiliser ce CV." : "");
              }}
            />
          </label>
          {pendingFile ? (
            <div className="cv-upload-choices">
              <p>
                Fichier choisi : <strong>{pendingFile.name}</strong>
              </p>
              <button className="btn" type="button" disabled={pending} onClick={() => void onUseAsIs()}>
                Utiliser le CV tel quel
              </button>
              <button className="btn secondary" type="button" disabled={pending} onClick={() => void onOpenInEditor()}>
                Ouvrir dans l&apos;éditeur
              </button>
            </div>
          ) : null}
          {originalMode ? (
            <div className="stack">
              <p className="ok">Ce CV est utilisé tel quel. Le fichier d&apos;origine reste disponible.</p>
              <div className="toolbar">
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    downloadOriginalCv().catch((err: Error) => setError(err.message));
                  }}
                >
                  Télécharger le CV d&apos;origine
                </button>
                <button className="btn secondary" type="button" disabled={pending} onClick={() => void openStoredOriginalInEditor()}>
                  Ouvrir dans l&apos;éditeur
                </button>
              </div>
            </div>
          ) : null}
          <label>
            Poste recherché
            <input name="target_title" defaultValue={initialTitle} />
          </label>
          <label>
            Ville
            <input name="target_location" defaultValue={initialLocation} />
          </label>
          <label>
            Pays
            <input name="target_country" defaultValue={initialCountry || "France"} />
          </label>
          <label>
            Contrat
            <select name="target_contract" defaultValue={initialContract}>
              <option value="">Tous</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="interim">Intérim</option>
              <option value="stage">Stage</option>
              <option value="alternance">Alternance</option>
            </select>
          </label>
          {!pendingFile ? (
            <button className="btn secondary" type="submit" disabled={pending}>
              Enregistrer le profil
            </button>
          ) : null}
        </form>

        {hasCv ? (
          <>
            <div className="card">
              <CvThemePicker
                template={data.theme.template}
                onPick={(templateId, color) =>
                  update(
                    (draft) => ({
                      ...draft,
                      theme: { ...draft.theme, template: templateId, color },
                    }),
                    true,
                  )
                }
              />
              <TranslateBar
                busy={translateBusy}
                progress={translateProgress}
                currentLang={viewLang}
                onTranslate={async (target) => {
                  persistCurrent(dataRef.current);
                  if (target === "fr") {
                    showResume(resumeFrRef.current, "fr");
                    setTranslateProgress({ status: "Version française affichée.", progress: 100 });
                    return;
                  }
                  if (resumeEnRef.current) {
                    showResume(resumeEnRef.current, "en");
                    setTranslateProgress({ status: "Version anglaise affichée.", progress: 100 });
                    return;
                  }
                  setTranslateBusy(true);
                  setError("");
                  try {
                    const translated = await translateResume(resumeFrRef.current, "en", setTranslateProgress);
                    resumeEnRef.current = translated;
                    saveResumeEn(translated);
                    showResume(translated, "en");
                    setMessage("CV anglais enregistré. Vous pouvez le corriger sans modifier le CV français.");
                  } catch (err) {
                    setError((err as Error).message);
                  }
                  setTranslateBusy(false);
                }}
              />
              <label>
                Couleur du CV
                <input
                  type="color"
                  value={data.theme.color}
                  onChange={(event) => update((draft) => ({ ...draft, theme: { ...draft.theme, color: event.target.value } }))}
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
                    onClick={() => update((draft) => ({ ...draft, theme: { ...draft.theme, color } }), true)}
                  />
                ))}
              </div>
              <label>
                Taille du texte
                <input
                  type="range"
                  min={8.5}
                  max={13}
                  step={0.1}
                  value={data.theme.fontSize}
                  onChange={(event) =>
                    update((draft) => ({ ...draft, theme: { ...draft.theme, fontSize: Number(event.target.value) } }))
                  }
                />
              </label>
              <label>
                Espacement
                <input
                  type="range"
                  min={1.35}
                  max={1.7}
                  step={0.01}
                  value={data.theme.spacing}
                  onChange={(event) =>
                    update((draft) => ({ ...draft, theme: { ...draft.theme, spacing: Number(event.target.value) } }))
                  }
                />
              </label>
              <label>
                Photo
                <input type="file" accept="image/*" onChange={(event) => onPhoto(event.target.files?.[0])} />
              </label>
              {data.identite.photo_url ? (
                <div className="toolbar">
                  <label>
                    Zoom photo
                    <input
                      type="range"
                      min={0.6}
                      max={1.8}
                      step={0.05}
                      value={data.theme.photoScale}
                      onChange={(event) =>
                        update((draft) => ({ ...draft, theme: { ...draft.theme, photoScale: Number(event.target.value) } }))
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => update((draft) => ({ ...draft, identite: { ...draft.identite, photo_url: "" } }))}
                  >
                    Retirer la photo
                  </button>
                </div>
              ) : null}
              <p className="muted">
                Blocs remplis : {filledCount} / {FORM_BLOCKS.length}
              </p>
              <div className="toolbar">
                <button className="btn" type="button" onClick={onSaveClick} disabled={pending}>
                  Enregistrer
                </button>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    import("@/lib/client-pdf").then(({ exportResumePdf }) => exportResumePdf(preview, preview.theme, "dark"));
                  }}
                >
                  Télécharger le CV sombre
                </button>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => {
                    import("@/lib/client-pdf").then(({ exportResumePdf }) => exportResumePdf(preview, preview.theme, "light"));
                  }}
                >
                  Télécharger le CV clair
                </button>
              </div>
            </div>

            <LayoutTools
              data={data}
              selected={selected}
              onSelect={setSelected}
              onUndo={undo}
              onRedo={redo}
              canUndo={history.length > 0}
              canRedo={future.length > 0}
              onChange={(next) => {
                remember(dataRef.current);
                commit(next, true);
              }}
            />
            <AtsCheck data={data} />

            {FORM_BLOCKS.map((block) => {
              const filled = block.check.some((id) => blockFilled(data, id));
              return (
                <details
                  key={block.id}
                  className="accordion"
                  open={open === block.id}
                  onToggle={(event) => {
                    if ((event.target as HTMLDetailsElement).open) setOpen(String(block.id));
                  }}
                >
                  <summary>
                    <span>{block.title}</span>
                    <span className={filled ? "pill ok" : "pill"}>{filled ? "Rempli" : "À compléter"}</span>
                  </summary>
                  {open === block.id ? (
                  <div className="accordion-body stack">
                    {block.id === "identite" ? (
                      <>
                        <label>
                          Prénom
                          <input
                            value={data.identite.prenom}
                            onChange={(event) =>
                              update((draft) => ({ ...draft, identite: { ...draft.identite, prenom: event.target.value } }))
                            }
                          />
                        </label>
                        <label>
                          Nom
                          <input
                            value={data.identite.nom}
                            onChange={(event) =>
                              update((draft) => ({ ...draft, identite: { ...draft.identite, nom: event.target.value } }))
                            }
                          />
                        </label>
                        <label>
                          Titre du poste
                          <input
                            value={data.identite.titre_poste}
                            onChange={(event) =>
                              update((draft) => ({
                                ...draft,
                                identite: { ...draft.identite, titre_poste: event.target.value },
                              }))
                            }
                          />
                        </label>
                        <label>
                          Accroche
                          <textarea
                            rows={5}
                            value={data.identite.accroche}
                            onChange={(event) =>
                              update((draft) => ({
                                ...draft,
                                identite: { ...draft.identite, accroche: event.target.value },
                              }))
                            }
                          />
                        </label>
                        <label>
                          Âge <span className="muted">(optionnel)</span>
                          <input
                            value={data.identite.age}
                            onChange={(event) =>
                              update((draft) => ({ ...draft, identite: { ...draft.identite, age: event.target.value } }))
                            }
                          />
                        </label>
                        <label>
                          Date de naissance <span className="muted">(optionnel)</span>
                          <input
                            value={data.identite.date_naissance}
                            onChange={(event) =>
                              update((draft) => ({
                                ...draft,
                                identite: { ...draft.identite, date_naissance: event.target.value },
                              }))
                            }
                          />
                        </label>
                        <label>
                          Permis <span className="muted">(optionnel)</span>
                          <input
                            value={data.identite.permis}
                            onChange={(event) =>
                              update((draft) => ({ ...draft, identite: { ...draft.identite, permis: event.target.value } }))
                            }
                          />
                        </label>
                        <label>
                          Nationalité <span className="muted">(optionnel)</span>
                          <input
                            value={data.identite.nationalite}
                            onChange={(event) =>
                              update((draft) => ({
                                ...draft,
                                identite: { ...draft.identite, nationalite: event.target.value },
                              }))
                            }
                          />
                        </label>
                      </>
                    ) : null}

                    {block.id === "contact" ? (
                      <>
                        {(
                          [
                            ["telephone", "Téléphone", false],
                            ["email", "E-mail", false],
                            ["adresse", "Adresse", true],
                            ["code_postal", "Code postal", true],
                            ["ville", "Ville", false],
                            ["pays", "Pays", true],
                            ["linkedin", "LinkedIn", true],
                            ["portfolio", "Portfolio", true],
                            ["github", "GitHub", true],
                          ] as const
                        ).map(([key, label, optional]) => (
                          <label key={key}>
                            {label} {optional ? <span className="muted">(optionnel)</span> : null}
                            <input
                              value={data.contact[key]}
                              onChange={(event) =>
                                update((draft) => ({
                                  ...draft,
                                  contact: { ...draft.contact, [key]: event.target.value },
                                }))
                              }
                            />
                          </label>
                        ))}
                      </>
                    ) : null}

                    {block.id === "experiences"
                      ? data.experiences.map((item, index) => (
                          <ExperienceFields
                            key={index}
                            item={item}
                            index={index}
                            total={data.experiences.length}
                            onChange={(next) =>
                              update((draft) => {
                                draft.experiences[index] = next;
                                return draft;
                              })
                            }
                            onMove={(dir) =>
                              update((draft) => ({ ...draft, experiences: moveItem(draft.experiences, index, dir) }))
                            }
                            onDelete={() =>
                              update((draft) => ({
                                ...draft,
                                experiences: draft.experiences.filter((_, i) => i !== index),
                              }))
                            }
                          />
                        ))
                      : null}
                    {block.id === "experiences" ? (
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => update((draft) => ({ ...draft, experiences: [...draft.experiences, emptyExperience()] }))}
                      >
                        Ajouter une expérience
                      </button>
                    ) : null}

                    {block.id === "formations"
                      ? data.formations.map((item, index) => (
                          <FormationFields
                            key={index}
                            item={item}
                            index={index}
                            total={data.formations.length}
                            onChange={(next) =>
                              update((draft) => {
                                draft.formations[index] = next;
                                return draft;
                              })
                            }
                            onMove={(dir) =>
                              update((draft) => ({ ...draft, formations: moveItem(draft.formations, index, dir) }))
                            }
                            onDelete={() =>
                              update((draft) => ({
                                ...draft,
                                formations: draft.formations.filter((_, i) => i !== index),
                              }))
                            }
                          />
                        ))
                      : null}
                    {block.id === "formations" ? (
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => update((draft) => ({ ...draft, formations: [...draft.formations, emptyFormation()] }))}
                      >
                        Ajouter une formation
                      </button>
                    ) : null}

                    {block.id === "competences" ? (
                      <>
                        {data.competences.map((item, index) => (
                          <div className="row-fields" key={index}>
                            <input
                              value={item.nom}
                              placeholder="Compétence"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.competences[index].nom = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <select
                              value={item.categorie}
                              onChange={(event) =>
                                update((draft) => {
                                  draft.competences[index].categorie = event.target.value;
                                  return draft;
                                })
                              }
                            >
                              <option value="Technique">Technique</option>
                              <option value="Soft skill">Soft skill</option>
                              <option value="Outil">Outil</option>
                            </select>
                            <input
                              value={item.niveau}
                              placeholder="Niveau (optionnel)"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.competences[index].niveau = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <button
                              type="button"
                              className="btn secondary"
                              onClick={() =>
                                update((draft) => ({
                                  ...draft,
                                  competences: draft.competences.filter((_, i) => i !== index),
                                }))
                              }
                            >
                              Retirer
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn secondary"
                          onClick={() =>
                            update((draft) => ({
                              ...draft,
                              competences: [...draft.competences, { nom: "", categorie: "Technique", niveau: "" }],
                            }))
                          }
                        >
                          Ajouter une compétence
                        </button>
                      </>
                    ) : null}

                    {block.id === "langues" ? (
                      <>
                        {data.langues.map((item, index) => (
                          <div className="row-fields" key={index}>
                            <input
                              value={item.langue}
                              placeholder="Langue"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.langues[index].langue = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <input
                              value={item.niveau}
                              placeholder="Niveau"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.langues[index].niveau = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <button
                              type="button"
                              className="btn secondary"
                              onClick={() =>
                                update((draft) => ({ ...draft, langues: draft.langues.filter((_, i) => i !== index) }))
                              }
                            >
                              Retirer
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn secondary"
                          onClick={() =>
                            update((draft) => ({ ...draft, langues: [...draft.langues, { langue: "", niveau: "" }] }))
                          }
                        >
                          Ajouter une langue
                        </button>
                      </>
                    ) : null}

                    {block.id === "atouts" ? (
                      <label>
                        Un atout par ligne
                        <textarea
                          rows={5}
                          value={data.atouts.join("\n")}
                          onChange={(event) => update((draft) => ({ ...draft, atouts: lines(event.target.value) }))}
                        />
                      </label>
                    ) : null}
                    {block.id === "certifications" ? (
                      <label>
                        Une certification par ligne <span className="muted">(optionnel)</span>
                        <textarea
                          rows={4}
                          value={data.certifications.join("\n")}
                          onChange={(event) => update((draft) => ({ ...draft, certifications: lines(event.target.value) }))}
                        />
                      </label>
                    ) : null}
                    {block.id === "centres_interet" ? (
                      <label>
                        Un centre d&apos;intérêt par ligne
                        <textarea
                          rows={4}
                          value={data.centres_interet.join("\n")}
                          onChange={(event) => update((draft) => ({ ...draft, centres_interet: lines(event.target.value) }))}
                        />
                      </label>
                    ) : null}
                    {block.id === "blocs_custom" ? (
                      <>
                        <label>
                          Texte d&apos;origine
                          <textarea
                            rows={10}
                            value={data.raw_text}
                            onChange={(event) => update((draft) => ({ ...draft, raw_text: event.target.value }))}
                          />
                        </label>
                        <p className="muted">Tout le texte lu dans le fichier reste ici. Vous pouvez le corriger sans rien perdre.</p>
                        {data.blocs_custom.map((item, index) => (
                          <div className="stack" key={index}>
                            <input
                              value={item.titre}
                              placeholder="Titre du bloc"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.blocs_custom[index].titre = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <textarea
                              rows={3}
                              value={item.contenu}
                              placeholder="Contenu"
                              onChange={(event) =>
                                update((draft) => {
                                  draft.blocs_custom[index].contenu = event.target.value;
                                  return draft;
                                })
                              }
                            />
                            <button
                              type="button"
                              className="btn secondary"
                              onClick={() =>
                                update((draft) => ({
                                  ...draft,
                                  blocs_custom: draft.blocs_custom.filter((_, i) => i !== index),
                                }))
                              }
                            >
                              Retirer ce bloc
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="btn secondary"
                          onClick={() =>
                            update((draft) => ({
                              ...draft,
                              blocs_custom: [...draft.blocs_custom, { titre: "", contenu: "" }],
                            }))
                          }
                        >
                          Ajouter un bloc
                        </button>
                      </>
                    ) : null}
                  </div>
                  ) : null}
                </details>
              );
            })}
          </>
        ) : null}
        {message ? <p className="ok">{message}</p> : null}
        {error ? <p className="error">{error}</p> : null}
      </div>
      {hasCv ? (
        <div className="resume-preview">
          {originalMode ? (
            <OriginalCvPreview rawText={preview.raw_text} />
          ) : (
            <A4Studio
              resume={preview}
              selected={selected}
              onSelect={setSelected}
              onChange={(next) => {
                remember(dataRef.current);
                commit(next, true);
              }}
            />
          )}
        </div>
      ) : null}
    </div>
    {hasCv && originalMode ? (
      <section className="cv-download-versions">
        <h2>Télécharger le CV</h2>
        <p className="muted">Le fichier envoyé est conservé tel quel, sans modèle reconstruit.</p>
        <button
          className="btn"
          type="button"
          onClick={() => {
            downloadOriginalCv().catch((err: Error) => setError(err.message));
          }}
        >
          Télécharger le CV d&apos;origine
        </button>
      </section>
    ) : null}
    {hasCv && !originalMode ? (
      <section className="cv-download-versions">
        <h2>Télécharger le CV</h2>
        <p className="muted">Deux versions du même CV. Le CV clair garde le thème clair et les couleurs choisies.</p>
        <CvThemePicker
          compact
          template={data.theme.template}
          onPick={(templateId, color) =>
            update(
              (draft) => ({
                ...draft,
                theme: { ...draft.theme, template: templateId, color },
              }),
              true,
            )
          }
        />
        <div className="cv-version-grid">
          <article className="cv-version-card">
            <h3>CV sombre</h3>
            <div className="cv-version-preview">
              <CvVersionFrame resume={preview} appearance="dark" title="CV sombre" />
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => {
                import("@/lib/client-pdf").then(({ exportResumePdf }) => exportResumePdf(preview, preview.theme, "dark"));
              }}
            >
              Télécharger le CV sombre
            </button>
          </article>
          <article className="cv-version-card">
            <h3>Aperçu clair</h3>
            <div className="cv-version-preview">
              <CvVersionFrame resume={preview} appearance="light" title="Aperçu clair" />
            </div>
            <button
              className="btn"
              type="button"
              onClick={() => {
                import("@/lib/client-pdf").then(({ exportResumePdf }) => exportResumePdf(preview, preview.theme, "light"));
              }}
            >
              Télécharger le CV clair
            </button>
          </article>
        </div>
      </section>
    ) : null}
    </>
  );
}

function ExperienceFields({
  item,
  index,
  total,
  onChange,
  onMove,
  onDelete,
}: {
  item: ResumeExperience;
  index: number;
  total: number;
  onChange: (item: ResumeExperience) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  return (
    <article className="nested-card stack">
      <div className="toolbar">
        <strong>Expérience {index + 1}</strong>
        <button type="button" className="btn secondary" disabled={index === 0} onClick={() => onMove(-1)}>
          Monter
        </button>
        <button type="button" className="btn secondary" disabled={index === total - 1} onClick={() => onMove(1)}>
          Descendre
        </button>
        <button type="button" className="btn secondary" onClick={onDelete}>
          Supprimer
        </button>
      </div>
      <label>
        Poste
        <input value={item.poste} onChange={(event) => onChange({ ...item, poste: event.target.value })} />
      </label>
      <label>
        Entreprise
        <input value={item.entreprise} onChange={(event) => onChange({ ...item, entreprise: event.target.value })} />
      </label>
      <label>
        Secteur <span className="muted">(optionnel)</span>
        <input value={item.secteur} onChange={(event) => onChange({ ...item, secteur: event.target.value })} />
      </label>
      <label>
        Type de contrat <span className="muted">(optionnel)</span>
        <select value={item.type_contrat} onChange={(event) => onChange({ ...item, type_contrat: event.target.value })}>
          <option value="">Non précisé</option>
          <option value="CDI">CDI</option>
          <option value="CDD">CDD</option>
          <option value="Stage">Stage</option>
          <option value="Alternance">Alternance</option>
          <option value="Freelance">Freelance</option>
          <option value="Intérim">Intérim</option>
        </select>
      </label>
      <label>
        Ville <span className="muted">(optionnel)</span>
        <input value={item.ville} onChange={(event) => onChange({ ...item, ville: event.target.value })} />
      </label>
      <div className="row-fields">
        <input
          value={item.date_debut_mois}
          placeholder="Mois début (01-12)"
          onChange={(event) => onChange({ ...item, date_debut_mois: event.target.value })}
        />
        <input
          value={item.date_debut_annee}
          placeholder="Année début"
          onChange={(event) => onChange({ ...item, date_debut_annee: event.target.value })}
        />
        <input
          value={item.date_fin_mois}
          placeholder="Mois fin"
          disabled={item.en_cours}
          onChange={(event) => onChange({ ...item, date_fin_mois: event.target.value })}
        />
        <input
          value={item.date_fin_annee}
          placeholder="Année fin"
          disabled={item.en_cours}
          onChange={(event) => onChange({ ...item, date_fin_annee: event.target.value })}
        />
      </div>
      <label className="inline">
        <input
          type="checkbox"
          checked={item.en_cours}
          onChange={(event) => onChange({ ...item, en_cours: event.target.checked })}
        />
        Poste en cours
      </label>
      <p className="muted">Missions</p>
      {item.missions.map((mission, missionIndex) => (
        <div className="row-fields" key={missionIndex}>
          <input
            value={mission}
            onChange={(event) => {
              const missions = [...item.missions];
              missions[missionIndex] = event.target.value;
              onChange({ ...item, missions });
            }}
          />
          <button
            type="button"
            className="btn secondary"
            disabled={missionIndex === 0}
            onClick={() => onChange({ ...item, missions: moveItem(item.missions, missionIndex, -1) })}
          >
            Monter
          </button>
          <button
            type="button"
            className="btn secondary"
            disabled={missionIndex === item.missions.length - 1}
            onClick={() => onChange({ ...item, missions: moveItem(item.missions, missionIndex, 1) })}
          >
            Descendre
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => onChange({ ...item, missions: item.missions.filter((_, i) => i !== missionIndex) })}
          >
            Retirer
          </button>
        </div>
      ))}
      <button type="button" className="btn secondary" onClick={() => onChange({ ...item, missions: [...item.missions, ""] })}>
        Ajouter une mission
      </button>
    </article>
  );
}

function FormationFields({
  item,
  index,
  total,
  onChange,
  onMove,
  onDelete,
}: {
  item: ResumeFormation;
  index: number;
  total: number;
  onChange: (item: ResumeFormation) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  return (
    <article className="nested-card stack">
      <div className="toolbar">
        <strong>Formation {index + 1}</strong>
        <button type="button" className="btn secondary" disabled={index === 0} onClick={() => onMove(-1)}>
          Monter
        </button>
        <button type="button" className="btn secondary" disabled={index === total - 1} onClick={() => onMove(1)}>
          Descendre
        </button>
        <button type="button" className="btn secondary" onClick={onDelete}>
          Supprimer
        </button>
      </div>
      <label>
        Diplôme
        <input value={item.diplome} onChange={(event) => onChange({ ...item, diplome: event.target.value })} />
      </label>
      <label>
        Établissement
        <input value={item.etablissement} onChange={(event) => onChange({ ...item, etablissement: event.target.value })} />
      </label>
      <label>
        Ville <span className="muted">(optionnel)</span>
        <input value={item.ville} onChange={(event) => onChange({ ...item, ville: event.target.value })} />
      </label>
      <div className="row-fields">
        <input
          value={item.date_debut_annee}
          placeholder="Année début (optionnel)"
          onChange={(event) => onChange({ ...item, date_debut_annee: event.target.value })}
        />
        <input
          value={item.date_fin_annee}
          placeholder="Année fin"
          onChange={(event) => onChange({ ...item, date_fin_annee: event.target.value })}
        />
      </div>
      <label>
        Mention ou détails <span className="muted">(optionnel)</span>
        <input
          value={item.mention_ou_details}
          onChange={(event) => onChange({ ...item, mention_ou_details: event.target.value })}
        />
      </label>
    </article>
  );
}
