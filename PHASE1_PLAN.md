# Phase 1 — plan (état réel du code)

1. `src/lib/cv-extract-browser.ts` lit déjà les PDF via pdf.js (`transform[4]`/`[5]`) ; `cv-columns.ts` coupe par trous de couverture, pas par distribution horizontale stricte gauche/droite.
2. `cv-parse.ts` mappe vers `CvData` puis `cvDataToResume()` → `ResumeData` ; le CV Amine sort déjà nom/titre/compétences, mais entreprises en CAPITALES et fragments de ville (Guyancourt, Mesnil-Amelot, Créteil).
3. L’upload `/mon-cv` accepte `.docx` dans le champ fichier, mais `extractResumeInBrowser` refuse tout sauf PDF/texte ; stockage = `localStorage` scopé `offrescv.{userId}.*` (`client-store.ts`).
4. Phase 1 : refonte colonnes pdf.js (colonneGauche / colonneDroite, tri y↓ puis x↑), parse séparé, support mammoth `.docx`, `cv-cleaner.ts` + écran de validation avant enregistrement.
5. Ajouter export/import JSON du dossier (profils CV, lettres, candidatures) limité au compte connecté, sans toucher aux autres comptes.
6. Conserver `output: "export"` ; aucune API payante ; n’écrire que les faits lus dans le fichier.
