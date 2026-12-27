"use client";

import { blockStyleFor, moveBlockOrder, shiftVisibleOrder } from "@/lib/resume";
import { visibleColumnBlocks } from "@/lib/cv-templates";
import type { BlockAlign, BlockStyle, BlockValign, CvSelection, PhotoFit, PhotoShape, ResumeBlockId, ResumeData } from "@/lib/types";

const BLOCK_LABELS: Record<ResumeBlockId, string> = {
  identite: "Identité",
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

export function LayoutTools({
  data,
  selected,
  onSelect,
  onChange,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: {
  data: ResumeData;
  selected: CvSelection;
  onSelect: (id: CvSelection) => void;
  onChange: (next: ResumeData) => void;
  onUndo: () => void;
  onRedo?: () => void;
  canUndo: boolean;
  canRedo?: boolean;
}) {
  const blockId = selected === "photo" ? null : selected;
  const style = blockStyleFor(data.theme, blockId || "accroche");
  const movable = data.theme.blockOrder;

  function patchTheme(partial: Partial<ResumeData["theme"]>) {
    onChange({ ...data, theme: { ...data.theme, ...partial } });
  }

  function patchBlock(partial: Partial<BlockStyle>) {
    if (!blockId) return;
    onChange({
      ...data,
      theme: {
        ...data.theme,
        blockStyles: {
          ...data.theme.blockStyles,
          [blockId]: { ...style, ...partial },
        },
      },
    });
  }

  function moveBlock(id: ResumeBlockId, dir: -1 | 1) {
    const visible = visibleColumnBlocks(data, data.theme, id);
    patchTheme({ blockOrder: shiftVisibleOrder(data.theme.blockOrder, id, dir, visible) });
  }

  function reorder(fromId: ResumeBlockId, toId: ResumeBlockId) {
    patchTheme({ blockOrder: moveBlockOrder(data.theme.blockOrder, fromId, toId) });
  }

  function nudge(delta: number) {
    patchBlock({ marginTop: Math.min(36, Math.max(0, style.marginTop + delta)) });
  }

  return (
    <div className="card stack layout-tools">
      <h2>Mise en page</h2>
      <p className="muted">Réglez l&apos;espace entre les blocs, la photo et l&apos;alignement. L&apos;aperçu se met à jour tout de suite.</p>
      <div className="toolbar">
        <button className="btn secondary" type="button" onClick={onUndo} disabled={!canUndo}>
          Annuler
        </button>
        {onRedo ? (
          <button className="btn secondary" type="button" onClick={onRedo} disabled={!canRedo}>
            Rétablir
          </button>
        ) : null}
      </div>
      <label>
        Densité générale
        <input
          type="range"
          min={1.35}
          max={1.7}
          step={0.01}
          value={data.theme.spacing}
          onChange={(event) => patchTheme({ spacing: Number(event.target.value) })}
        />
      </label>
      <label>
        Espace entre les blocs
        <input
          type="range"
          min={0}
          max={28}
          step={1}
          value={data.theme.blockGap}
          onChange={(event) => patchTheme({ blockGap: Number(event.target.value) })}
        />
      </label>
      <label>
        Taille du texte
        <input
          type="range"
          min={8.5}
          max={13}
          step={0.1}
          value={data.theme.fontSize}
          onChange={(event) => patchTheme({ fontSize: Number(event.target.value) })}
        />
      </label>

      <h3>Photo</h3>
      <label className="inline">
        <input
          type="checkbox"
          checked={data.theme.photoVisible}
          onChange={(event) => patchTheme({ photoVisible: event.target.checked })}
        />
        Afficher la photo
      </label>
      <label>
        Forme
        <select
          value={data.theme.photoShape}
          onChange={(event) => patchTheme({ photoShape: event.target.value as PhotoShape })}
        >
          <option value="circle">Ronde</option>
          <option value="rounded">Arrondie</option>
          <option value="square">Carrée</option>
        </select>
      </label>
      <label>
        Taille
        <input type="range" min={48} max={140} value={data.theme.photoSize} onChange={(event) => patchTheme({ photoSize: Number(event.target.value) })} />
      </label>
      <label>
        Zoom / recadrage
        <input type="range" min={0.6} max={2.2} step={0.05} value={data.theme.photoScale} onChange={(event) => patchTheme({ photoScale: Number(event.target.value) })} />
      </label>
      <label>
        Position horizontale
        <input type="range" min={0} max={100} value={data.theme.photoX} onChange={(event) => patchTheme({ photoX: Number(event.target.value) })} />
      </label>
      <label>
        Position verticale
        <input type="range" min={0} max={100} value={data.theme.photoY} onChange={(event) => patchTheme({ photoY: Number(event.target.value) })} />
      </label>
      <div className="toolbar">
        <button
          type="button"
          className={`btn secondary ${data.theme.photoX === 50 && data.theme.photoY === 50 ? "active-template" : ""}`}
          onClick={() => patchTheme({ photoX: 50, photoY: 50, photoAlign: "center" })}
        >
          Centrer dans le cadre
        </button>
        {(["cover", "contain"] as PhotoFit[]).map((fit) => (
          <button
            key={fit}
            type="button"
            className={`btn secondary ${data.theme.photoFit === fit ? "active-template" : ""}`}
            onClick={() => patchTheme({ photoFit: fit, photoX: 50, photoY: 50 })}
          >
            {fit === "cover" ? "Remplir le cadre" : "Voir toute la photo"}
          </button>
        ))}
      </div>
      <div className="toolbar">
        {(["left", "center", "right"] as BlockAlign[]).map((align) => (
          <button
            key={align}
            type="button"
            className={`btn secondary ${data.theme.photoAlign === align ? "active-template" : ""}`}
            onClick={() => patchTheme({ photoAlign: align })}
          >
            Photo {align === "left" ? "à gauche" : align === "center" ? "au centre" : "à droite"}
          </button>
        ))}
      </div>
      <label>
        Espace entre la photo et le nom
        <input
          type="range"
          min={0}
          max={48}
          value={data.theme.photoGap ?? 14}
          onChange={(event) => patchTheme({ photoGap: Number(event.target.value) })}
        />
      </label>
      <div className="toolbar">
        <button type="button" className="btn secondary" onClick={() => onSelect("photo")}>
          Sélectionner la photo
        </button>
        <button type="button" className="btn" onClick={() => patchTheme({ photoGap: Math.min(48, (data.theme.photoGap ?? 14) + 4) })}>
          Plus d&apos;espace sous la photo
        </button>
      </div>

      <h3>Ordre des blocs</h3>
      <p className="muted">Glissez un bloc par la poignée, ou utilisez Monter / Descendre. L&apos;aperçu A4 suit le même ordre.</p>
      <ul className="block-order">
        {movable.map((id) => (
          <li
            key={id}
            className={`drop-target ${selected === id ? "active-template" : ""}`}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", id);
              event.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }}
            onDrop={(event) => {
              event.preventDefault();
              const fromId = event.dataTransfer.getData("text/plain") as ResumeBlockId;
              if (fromId) reorder(fromId, id);
            }}
          >
            <span className="drag-handle" aria-hidden="true">
              ⋮⋮
            </span>
            <button type="button" className="btn secondary" draggable={false} onClick={() => onSelect(id)}>
              {BLOCK_LABELS[id]}
            </button>
            <button type="button" className="btn secondary" draggable={false} onClick={() => moveBlock(id, -1)}>
              Monter
            </button>
            <button type="button" className="btn secondary" draggable={false} onClick={() => moveBlock(id, 1)}>
              Descendre
            </button>
          </li>
        ))}
      </ul>

      <h3>{selected === "photo" ? "Photo sélectionnée" : `Bloc sélectionné : ${BLOCK_LABELS[selected]}`}</h3>
      {selected === "photo" ? (
        <p className="muted">Utilisez l&apos;espace sous la photo pour écarter le nom. Centrer, Remplir et Ajuster restent disponibles plus haut.</p>
      ) : null}
      {selected !== "photo" ? (
      <>
      <p className="muted">Alignement horizontal</p>
      <div className="toolbar align-bar">
        {H_ALIGN.map((align) => (
          <button
            key={align.id}
            type="button"
            className={`btn secondary ${style.align === align.id ? "active-template" : ""}`}
            onClick={() => patchBlock({ align: align.id })}
          >
            {align.label}
          </button>
        ))}
      </div>
      <p className="muted">Alignement vertical</p>
      <div className="toolbar align-bar">
        {V_ALIGN.map((align) => (
          <button
            key={align.id}
            type="button"
            className={`btn secondary ${style.valign === align.id ? "active-template" : ""}`}
            onClick={() => patchBlock({ valign: align.id })}
          >
            {align.label}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <button type="button" className="btn secondary" onClick={() => nudge(-4)}>
          Monter le bloc
        </button>
        <button type="button" className="btn secondary" onClick={() => nudge(4)}>
          Descendre le bloc
        </button>
      </div>
      <label>
        Marge au-dessus
        <input type="range" min={0} max={36} value={style.marginTop} onChange={(event) => patchBlock({ marginTop: Number(event.target.value) })} />
      </label>
      <label>
        Marge en-dessous
        <input type="range" min={0} max={36} value={style.marginBottom} onChange={(event) => patchBlock({ marginBottom: Number(event.target.value) })} />
      </label>
      <label>
        Marge intérieure
        <input type="range" min={0} max={20} value={style.padding} onChange={(event) => patchBlock({ padding: Number(event.target.value) })} />
      </label>
      <label>
        Taille du texte du bloc
        <input type="range" min={0} max={16} step={0.5} value={style.fontSize} onChange={(event) => patchBlock({ fontSize: Number(event.target.value) })} />
      </label>
      <label>
        Interligne du bloc
        <input type="range" min={1.35} max={1.8} step={0.01} value={style.lineHeight} onChange={(event) => patchBlock({ lineHeight: Number(event.target.value) })} />
      </label>
      </>
      ) : null}
    </div>
  );
}
