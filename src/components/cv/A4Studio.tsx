"use client";

import { useEffect, useRef, useState } from "react";
import { CvThemePicker } from "@/components/cv/CvThemePicker";
import { autofitResume } from "@/lib/cv-autofit";
import { blockStyleFor, moveBlockOrder, shiftVisibleOrder } from "@/lib/resume";
import { renderResumeSheet, sheetCss, visibleColumnBlocks } from "@/lib/cv-templates";
import type { BlockAlign, BlockStyle, BlockValign, CvSelection, PhotoFit, PhotoShape, ResumeBlockId, ResumeData } from "@/lib/types";

function applyField(data: ResumeData, field: string, value: string, exp?: string, mission?: string): ResumeData {
  const next = structuredClone(data);
  const text = value.replace(/\s+/g, " ").trim();
  if (field === "name") {
    const parts = text.split(/\s+/).filter(Boolean);
    next.identite.prenom = parts[0] || "";
    next.identite.nom = parts.slice(1).join(" ");
  } else if (field === "title") next.identite.titre_poste = text;
  else if (field === "accroche") next.identite.accroche = text;
  else if (field === "mission" && exp != null && mission != null) {
    const row = next.experiences[Number(exp)];
    if (row) row.missions[Number(mission)] = text;
  }
  return next;
}

const BLOCK_LABELS: Record<ResumeBlockId, string> = {
  identite: "Nom et titre",
  contact: "Contact",
  accroche: "Accroche",
  experiences: "Expériences",
  formations: "Formations",
  competences: "Compétences",
  langues: "Langues",
  certifications: "Certifications",
  atouts: "Atouts",
  centres_interet: "Centres d'intérêt",
  projets: "Projets",
  references: "Références",
  blocs_custom: "Blocs personnalisés",
};

const H_ALIGN: Array<{ id: BlockAlign; label: string }> = [
  { id: "left", label: "Gauche" },
  { id: "center", label: "Centre" },
  { id: "right", label: "Droite" },
];

const V_ALIGN: Array<{ id: BlockValign; label: string }> = [
  { id: "top", label: "Haut" },
  { id: "middle", label: "Milieu" },
  { id: "bottom", label: "Bas" },
];

export function A4Studio({
  resume,
  selected,
  onSelect,
  onChange,
}: {
  resume: ResumeData;
  selected: CvSelection;
  onSelect: (id: CvSelection) => void;
  onChange: (next: ResumeData) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetHost = useRef<HTMLDivElement>(null);
  const dragBlock = useRef<ResumeBlockId | null>(null);
  const [zoom, setZoom] = useState(0.78);
  const html = renderResumeSheet(resume, resume.theme);
  const css = sheetCss(resume.theme);
  const blockId = selected === "photo" ? null : selected;
  const style = blockId ? blockStyleFor(resume.theme, blockId) : blockStyleFor(resume.theme, "accroche");
  const photoGap = resume.theme.photoGap ?? 14;

  useEffect(() => {
    const root = sheetHost.current;
    if (!root) return;
    const sheet = root.querySelector<HTMLElement>(".sheet");
    root.querySelectorAll<HTMLElement>("[data-field]").forEach((node) => {
      node.contentEditable = "true";
      node.spellcheck = false;
      node.draggable = false;
    });
    root.querySelectorAll<HTMLElement>(".cv-inline-tools").forEach((node) => node.remove());
    root.querySelectorAll<HTMLElement>("[data-block]").forEach((node) => {
      node.draggable = true;
      node.classList.toggle("cv-selected", node.dataset.block === selected);
      if (!node.querySelector(".cv-drag-handle")) {
        const handle = document.createElement("span");
        handle.className = "cv-drag-handle";
        handle.textContent = "⋮⋮";
        handle.title = "Glisser pour déplacer";
        handle.draggable = true;
        node.prepend(handle);
      }
      if (node.dataset.block === selected) {
        const tools = document.createElement("div");
        tools.className = "cv-inline-tools";
        tools.innerHTML =
          '<button type="button" data-move="-1">Monter</button><button type="button" data-move="1">Descendre</button><button type="button" data-space="4">Plus d\'espace</button><button type="button" data-space="-4">Moins d\'espace</button>';
        node.prepend(tools);
      }
    });
    const photo = root.querySelector<HTMLElement>(".cv-photo");
    if (photo) {
      photo.dataset.photo = "1";
      photo.dataset.select = "photo";
      photo.classList.toggle("cv-selected", selected === "photo");
      photo.title = "Cliquer pour modifier la photo";
      if (selected === "photo") {
        const tools = document.createElement("div");
        tools.className = "cv-inline-tools cv-photo-tools";
        tools.innerHTML =
          '<button type="button" data-photo-gap="4">Plus d\'espace</button><button type="button" data-photo-gap="-4">Moins d\'espace</button>';
        photo.after(tools);
      }
    }
    if (sheet) sheet.dataset.a4 = "1";
  }, [html, selected]);

  function patchTheme(partial: Partial<ResumeData["theme"]>) {
    onChange({ ...resume, theme: { ...resume.theme, ...partial } });
  }

  function patchBlock(partial: Partial<BlockStyle>) {
    if (!blockId) return;
    onChange({
      ...resume,
      theme: {
        ...resume.theme,
        blockStyles: { ...resume.theme.blockStyles, [blockId]: { ...style, ...partial } },
      },
    });
  }

  function moveSelected(dir: -1 | 1) {
    if (!blockId) return;
    const visible = visibleColumnBlocks(resume, resume.theme, blockId);
    patchTheme({ blockOrder: shiftVisibleOrder(resume.theme.blockOrder, blockId, dir, visible) });
  }

  function dropBlock(fromId: ResumeBlockId, toId: ResumeBlockId | undefined) {
    if (!fromId || !toId || fromId === toId) return;
    patchTheme({ blockOrder: moveBlockOrder(resume.theme.blockOrder, fromId, toId) });
  }

  return (
    <div className="a4-studio">
      <CvThemePicker
        compact
        template={resume.theme.template}
        onPick={(templateId, color) =>
          onChange({
            ...resume,
            theme: { ...resume.theme, template: templateId, color },
          })
        }
      />
      <p className="muted studio-hint">Cliquez un bloc ou la photo sur le CV. Les boutons Monter, Descendre et l&apos;espace apparaissent alors.</p>
      <div className="toolbar studio-bar">
        <label className="inline">
          Zoom
          <input type="range" min={0.6} max={1.3} step={0.02} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
          <span>{Math.round(zoom * 100)}%</span>
        </label>
        <button
          className="btn secondary"
          type="button"
          onClick={() => {
            const sheet = sheetHost.current?.querySelector<HTMLElement>(".sheet") || null;
            onChange(autofitResume(resume, sheet));
          }}
        >
          Ajuster sur 1 page
        </button>
      </div>
      {selected === "photo" ? (
        <div className="selection-panel card">
          <strong>Photo sélectionnée</strong>
          <p className="muted">Réglez le cadre, le centrage et l&apos;espace entre la photo et le nom.</p>
          <div className="toolbar">
            {(["circle", "rounded", "square"] as PhotoShape[]).map((shape) => (
              <button
                key={shape}
                type="button"
                className={`btn secondary ${resume.theme.photoShape === shape && resume.theme.photoVisible ? "active-template" : ""}`}
                onClick={() => patchTheme({ photoShape: shape, photoVisible: true })}
              >
                {shape === "circle" ? "Ronde" : shape === "rounded" ? "Arrondie" : "Carrée"}
              </button>
            ))}
            <button
              className={`btn secondary ${resume.theme.photoX === 50 && resume.theme.photoY === 50 ? "active-template" : ""}`}
              type="button"
              onClick={() => patchTheme({ photoX: 50, photoY: 50, photoAlign: "center" })}
            >
              Centrer la photo
            </button>
            {(["cover", "contain"] as PhotoFit[]).map((fit) => (
              <button
                key={fit}
                type="button"
                className={`btn secondary ${resume.theme.photoFit === fit ? "active-template" : ""}`}
                onClick={() => patchTheme({ photoFit: fit, photoX: 50, photoY: 50 })}
              >
                {fit === "cover" ? "Remplir" : "Ajuster"}
              </button>
            ))}
            <button type="button" className="btn secondary" onClick={() => patchTheme({ photoVisible: false })}>
              Masquer
            </button>
          </div>
          <div className="toolbar">
            <button type="button" className="btn" onClick={() => patchTheme({ photoGap: Math.min(48, photoGap + 4) })}>
              Plus d&apos;espace sous la photo
            </button>
            <button type="button" className="btn secondary" onClick={() => patchTheme({ photoGap: Math.max(0, photoGap - 4) })}>
              Moins d&apos;espace sous la photo
            </button>
          </div>
          <label>
            Espace entre la photo et le nom
            <input type="range" min={0} max={48} value={photoGap} onChange={(event) => patchTheme({ photoGap: Number(event.target.value) })} />
          </label>
          <label>
            Taille de la photo
            <input type="range" min={48} max={140} value={resume.theme.photoSize} onChange={(event) => patchTheme({ photoSize: Number(event.target.value) })} />
          </label>
        </div>
      ) : (
        <div className="selection-panel card">
          <strong>Bloc sélectionné : {BLOCK_LABELS[selected]}</strong>
          <p className="muted">Monter et Descendre changent l&apos;ordre dans la même colonne. L&apos;espace décale le bloc.</p>
          <div className="toolbar">
            <button type="button" className="btn" data-testid="move-block-up" onClick={() => moveSelected(-1)}>
              Monter le bloc sélectionné
            </button>
            <button type="button" className="btn" data-testid="move-block-down" onClick={() => moveSelected(1)}>
              Descendre le bloc sélectionné
            </button>
            <button type="button" className="btn secondary" onClick={() => patchBlock({ marginTop: Math.min(36, style.marginTop + 4) })}>
              Plus d&apos;espace
            </button>
            <button type="button" className="btn secondary" onClick={() => patchBlock({ marginTop: Math.max(0, style.marginTop - 4) })}>
              Moins d&apos;espace
            </button>
          </div>
          <div className="toolbar">
            {H_ALIGN.map((align) => (
              <button key={align.id} type="button" className={`btn secondary ${style.align === align.id ? "active-template" : ""}`} onClick={() => patchBlock({ align: align.id })}>
                {align.label}
              </button>
            ))}
            {V_ALIGN.map((align) => (
              <button key={align.id} type="button" className={`btn secondary ${style.valign === align.id ? "active-template" : ""}`} onClick={() => patchBlock({ valign: align.id })}>
                {align.label}
              </button>
            ))}
            <button
              type="button"
              className="btn secondary"
              onClick={() =>
                patchTheme({
                  hiddenBlocks: resume.theme.hiddenBlocks.includes(selected)
                    ? resume.theme.hiddenBlocks.filter((id) => id !== selected)
                    : [...resume.theme.hiddenBlocks, selected],
                })
              }
            >
              {resume.theme.hiddenBlocks.includes(selected) ? "Afficher" : "Masquer"}
            </button>
          </div>
          <label className="inline">
            Marge au-dessus
            <input type="range" min={0} max={36} value={style.marginTop} onChange={(event) => patchBlock({ marginTop: Number(event.target.value) })} />
          </label>
        </div>
      )}
      <div className="toolbar photo-bar">
        {(["circle", "rounded", "square"] as PhotoShape[]).map((shape) => (
          <button
            key={shape}
            type="button"
            className={`btn secondary ${resume.theme.photoShape === shape && resume.theme.photoVisible ? "active-template" : ""}`}
            onClick={() => patchTheme({ photoShape: shape, photoVisible: true })}
          >
            {shape === "circle" ? "Ronde" : shape === "rounded" ? "Arrondie" : "Carrée"}
          </button>
        ))}
        <button className="btn secondary" type="button" onClick={() => onSelect("photo")}>
          Modifier la photo
        </button>
        <button
          className={`btn secondary ${resume.theme.photoX === 50 && resume.theme.photoY === 50 ? "active-template" : ""}`}
          type="button"
          onClick={() => patchTheme({ photoX: 50, photoY: 50, photoAlign: "center" })}
        >
          Centrer la photo
        </button>
        {(["cover", "contain"] as PhotoFit[]).map((fit) => (
          <button
            key={fit}
            type="button"
            className={`btn secondary ${resume.theme.photoFit === fit ? "active-template" : ""}`}
            onClick={() => patchTheme({ photoFit: fit, photoX: 50, photoY: 50 })}
          >
            {fit === "cover" ? "Remplir" : "Ajuster"}
          </button>
        ))}
      </div>
      <div className="resume-preview" ref={wrapRef}>
        <div
          className="cv-preview-wrap"
          ref={sheetHost}
          style={{ zoom }}
          onClick={(event) => {
            const target = event.target as HTMLElement;
            const move = target.closest<HTMLElement>("[data-move]");
            const space = target.closest<HTMLElement>("[data-space]");
            const photoGapBtn = target.closest<HTMLElement>("[data-photo-gap]");
            if (move && blockId) {
              event.preventDefault();
              moveSelected(Number(move.dataset.move) as -1 | 1);
              return;
            }
            if (space && blockId) {
              event.preventDefault();
              patchBlock({ marginTop: Math.min(36, Math.max(0, style.marginTop + Number(space.dataset.space))) });
              return;
            }
            if (photoGapBtn) {
              event.preventDefault();
              patchTheme({ photoGap: Math.min(48, Math.max(0, photoGap + Number(photoGapBtn.dataset.photoGap))) });
              return;
            }
            if (target.closest(".cv-photo, [data-select='photo']")) {
              onSelect("photo");
              return;
            }
            const block = target.closest<HTMLElement>("[data-block]");
            if (block?.dataset.block) onSelect(block.dataset.block as ResumeBlockId);
          }}
          onBlur={(event) => {
            const node = (event.target as HTMLElement).closest<HTMLElement>("[data-field]");
            if (!node?.dataset.field) return;
            onChange(applyField(resume, node.dataset.field, node.textContent || "", node.dataset.exp, node.dataset.mission));
          }}
          onDragStart={(event) => {
            const block = (event.target as HTMLElement).closest<HTMLElement>("[data-block]");
            if (!block?.dataset.block) {
              event.preventDefault();
              return;
            }
            event.dataTransfer.setData("text/plain", block.dataset.block);
            event.dataTransfer.effectAllowed = "move";
            onSelect(block.dataset.block as ResumeBlockId);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const fromId = event.dataTransfer.getData("text/plain") as ResumeBlockId;
            const toId = (event.target as HTMLElement).closest<HTMLElement>("[data-block]")?.dataset.block as ResumeBlockId | undefined;
            dropBlock(fromId, toId);
          }}
          onPointerUp={(event) => {
            const fromId = dragBlock.current;
            dragBlock.current = null;
            if (!fromId) return;
            const toId = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-block]")?.dataset.block as
              | ResumeBlockId
              | undefined;
            dropBlock(fromId, toId);
          }}
          onPointerDown={(event) => {
            const target = event.target as HTMLElement;
            if (target.closest(".cv-inline-tools")) return;
            const handle = target.closest<HTMLElement>(".cv-drag-handle");
            const block = target.closest<HTMLElement>("[data-block]");
            if (handle && block?.dataset.block) {
              dragBlock.current = block.dataset.block as ResumeBlockId;
              onSelect(block.dataset.block as ResumeBlockId);
              event.currentTarget.setPointerCapture(event.pointerId);
              event.preventDefault();
              return;
            }
            const photo = target.closest<HTMLElement>(".cv-photo");
            if (!photo) return;
            onSelect("photo");
            const startX = event.clientX;
            const startY = event.clientY;
            const originX = resume.theme.photoX;
            const originY = resume.theme.photoY;
            const move = (next: PointerEvent) => {
              patchTheme({
                photoX: Math.min(100, Math.max(0, originX + (next.clientX - startX) / 2)),
                photoY: Math.min(100, Math.max(0, originY + (next.clientY - startY) / 2)),
              });
            };
            const up = () => {
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", up);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", up);
          }}
          onWheel={(event) => {
            if (!(event.target as HTMLElement).closest(".cv-photo")) return;
            event.preventDefault();
            const nextScale = Math.min(2.2, Math.max(0.6, resume.theme.photoScale + (event.deltaY > 0 ? -0.05 : 0.05)));
            const nextSize = Math.min(140, Math.max(48, resume.theme.photoSize + (event.deltaY > 0 ? -2 : 2)));
            patchTheme({ photoScale: nextScale, photoSize: nextSize });
          }}
        >
          <style>{css}</style>
          <div dangerouslySetInnerHTML={{ __html: html }} suppressHydrationWarning />
        </div>
      </div>
    </div>
  );
}
