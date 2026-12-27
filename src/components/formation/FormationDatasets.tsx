"use client";

import { useEffect, useState } from "react";
import {
  DATASET_NOTICE,
  DATASET_ZIP,
  FORMATION_DATASETS,
  datasetHref,
  type FormationDataset,
} from "@/lib/formation-datasets";

type Preview = { headers: string[]; rows: string[][] };

function parseCsvPreview(text: string, maxRows = 6): Preview {
  const clean = text.replace(/^\uFEFF/, "");
  const lines = clean.split(/\r?\n/).filter((line) => line.trim());
  const split = (line: string) => line.split(";");
  const headers = split(lines[0] || "");
  const rows = lines.slice(1, 1 + maxRows).map(split);
  return { headers, rows };
}

export function FormationDatasets() {
  const [selectedDataset, setSelectedDataset] = useState(FORMATION_DATASETS[0].id);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewError, setPreviewError] = useState("");
  const dataset = FORMATION_DATASETS.find((item) => item.id === selectedDataset) || FORMATION_DATASETS[0];

  useEffect(() => {
    let cancelled = false;
    setPreview(null);
    setPreviewError("");
    fetch(datasetHref(dataset.file))
      .then(async (response) => {
        if (!response.ok) throw new Error("Fichier introuvable.");
        return response.text();
      })
      .then((text) => {
        if (!cancelled) setPreview(parseCsvPreview(text));
      })
      .catch(() => {
        if (!cancelled) setPreviewError("Impossible de lire l'aperçu de ce fichier.");
      });
    return () => {
      cancelled = true;
    };
  }, [dataset.file]);

  return <DatasetSection dataset={dataset} preview={preview} previewError={previewError} onSelect={setSelectedDataset} />;
}

function DatasetSection({
  dataset,
  preview,
  previewError,
  onSelect,
}: {
  dataset: FormationDataset;
  preview: Preview | null;
  previewError: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="card stack">
      <h2>Jeux de données d&apos;entraînement</h2>
      <p>{DATASET_NOTICE}</p>
      <p className="muted">
        Fichiers CSV séparés par des points-virgules, encodage UTF-8 avec BOM, pour Excel et Power BI. Société fictive :
        Hyperysco Industrie SAS, exercices 2025 et 2026.
      </p>
      <div className="toolbar">
        <a className="btn" href={datasetHref(DATASET_ZIP.file)} download>
          Tout télécharger
        </a>
      </div>
      <div className="formation-datasets">
        {FORMATION_DATASETS.map((item) => (
          <article className="nested-card" key={item.id}>
            <p className="chip">{item.group}</p>
            <h3>{item.title}</h3>
            <p className="muted">{item.file}</p>
            <p>{item.description}</p>
            <div className="toolbar">
              <button className="btn secondary" type="button" onClick={() => onSelect(item.id)}>
                Aperçu
              </button>
              <a className="btn" href={datasetHref(item.file)} download>
                Télécharger
              </a>
            </div>
          </article>
        ))}
      </div>
      <div className="stack">
        <h3>Aperçu des colonnes — {dataset.title}</h3>
        {previewError ? <p className="error">{previewError}</p> : null}
        {!preview && !previewError ? <p className="muted">Chargement de l&apos;aperçu…</p> : null}
        {preview ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {preview.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row, index) => (
                  <tr key={index}>
                    {preview.headers.map((header, cell) => (
                      <td key={header}>{row[cell] || ""}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <h3>Dictionnaire des données — {dataset.title}</h3>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Colonne</th>
                <th>Signification</th>
              </tr>
            </thead>
            <tbody>
              {dataset.columns.map((column) => (
                <tr key={column.name}>
                  <td>
                    <code>{column.name}</code>
                  </td>
                  <td>{column.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
