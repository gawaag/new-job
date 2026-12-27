"use client";

import { FormationDatasets } from "@/components/formation/FormationDatasets";
import { FormationNav } from "@/components/formation/FormationNav";

export function FormationLibraryClient() {
  return (
    <div className="lh-formation stack">
      <FormationNav />
      <h1>Bibliothèque</h1>
      <p className="lead">Dossier local des jeux de données pédagogiques. Aucun fichier n&apos;est envoyé à un serveur.</p>
      <article className="card">
        <p className="chip">Dossier</p>
        <h2>Hyperysco Industrie SAS 2025-2026</h2>
        <p>Grand livre, marges, personnel, capex, IFRS 16 et dimensions Power BI.</p>
      </article>
      <FormationDatasets />
    </div>
  );
}
