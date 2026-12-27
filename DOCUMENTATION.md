# Hyperysco Jobs — Documentation complète (A à Z)

> Ce fichier décrit l'application **Hyperysco Jobs** telle qu'elle existe dans le dossier `app/`.
> Rédigé pour un propriétaire non-développeur, avec une section technique à la fin.
> Une copie identique est tenue à la racine du projet (`DOCUMENTATION.md`).

---

## Table des matières

1. [Présentation](#1-présentation)
2. [Fonctionnalités pour l'utilisateur](#2-fonctionnalités-pour-lutilisateur)
3. [Fonctionnalités propriétaire](#3-fonctionnalités-propriétaire)
4. [La recherche d'offres](#4-la-recherche-doffres)
5. [CV, lettre, traduction, sans API payante](#5-cv-lettre-traduction-sans-api-payante)
6. [Architecture technique](#6-architecture-technique)
7. [Installation et lancement en local](#7-installation-et-lancement-en-local)
8. [Déploiement sur Netlify](#8-déploiement-sur-netlify)
9. [La recherche quotidienne sur le PC du propriétaire](#9-la-recherche-quotidienne-sur-le-pc-du-propriétaire)
10. [FAQ, limites connues et sécurité](#10-faq-limites-connues-et-sécurité)
11. [Glossaire](#11-glossaire)

---

## 1. Présentation

**Hyperysco Jobs** aide à préparer des candidatures, sans abonnement et sans service payant.

Pour chaque personne, le site permet de :

- enregistrer **plusieurs CV** dans le navigateur ;
- importer un CV **PDF, Word (.docx) ou texte**, puis relire le résultat avant de l'enregistrer ;
- suivre les offres sur un **tableau Kanban** ;
- coller une offre à la main (LinkedIn, Indeed, HelloWork, etc.) ;
- pour une offre : CV adapté, lettre, score ATS, textes d'envoi, préparation d'entretien, export PDF.

**La personne postule elle-même.** Le site **n'envoie jamais** de candidature.

### Règles volontaires

- **Gratuit** : aucun service payant, aucune carte bancaire.
- **Pas d'API payante** : lecture de CV, lettre, traduction locale et PDF se font dans le navigateur ou sur le PC.
- **Pas de candidature automatique**.
- **Pas de contournement de blocage** : pages publiques uniquement, pauses, plafond, user-agent `HyperyscoJobs/1.0`.
- **Rien d'inventé** : le CV adapté réordonne vos informations ; la lettre et les textes d'envoi ne citent que des faits du CV (`ResumeData`).

### Deux parties

| Partie | Où elle tourne | Rôle | Données |
| :--- | :--- | :--- | :--- |
| **Le site public** | Navigateur (export statique, Netlify) | Comptes, CV, offres, lettres, PDF | `localStorage` |
| **Le worker de recherche** | PC du propriétaire | Lit des pages publiques et écrit `public/jobs.json` | SQLite locale `app/data/offrescv.sqlite` |

`public/jobs.json` est le pont entre les deux. Les offres collées à la main restent dans le navigateur.

---

## 2. Fonctionnalités pour l'utilisateur

### 2.1 Compte

- Pages **Créer un compte** (`/inscription`) et **Me connecter** (`/connexion`).
- E-mail + mot de passe (6 caractères minimum) ; le nom est demandé à l'inscription.
- Comptes **locaux au navigateur**. Mot de passe haché côté navigateur (SHA-256), pas une sécurité serveur.
- Comptes de démonstration, uniquement en local (`localhost`) : `test.local@example.com`, `amine@exemple.local` et `autre@exemple.local`, mot de passe `demo-demo`. Ils ne fonctionnent pas sur le site Netlify.

### 2.2 Déposer un CV

- Page **Mon CV** (`/mon-cv`).
- Formats lus **dans le navigateur** : **PDF**, **Word `.docx`**, **texte `.txt`**.
- PDF : `pdf.js`, avec détection des CV en **deux colonnes**.
- Word : `mammoth`.
- Après lecture, un **écran de relecture** montre le CV nettoyé et les alertes (coordonnées manquantes, etc.). Rien n'est enregistré tant que vous n'avez pas validé.
- On peut aussi saisir le CV à la main.

### 2.3 Plusieurs CV

- Bloc « Mes CV enregistrés ».
- Choisir, renommer, créer, dupliquer, supprimer (il faut garder au moins un CV).
- Chaque CV garde son contenu, son modèle et sa couleur.

### 2.4 Dossier JSON

- Sur **Mon CV**, bloc **Mon dossier**.
- **Exporter** télécharge un fichier JSON : CV, lettres, suivi des candidatures, offres collées à la main.
- **Importer** recharge ce fichier sur un autre navigateur, pour le compte connecté seulement.

### 2.5 Studio A4

L'aperçu A4 est un studio visuel, sur **Mon CV** et sur la page d'une offre.

- **Photo** : glisser pour recadrer, molette pour zoomer / redimensionner ; formes **Ronde**, **Arrondie**, **Carrée**, **Masquer**.
- **Blocs** : cliquer pour sélectionner, glisser pour réordonner sur la feuille.
- **Texte** : nom, titre, accroche et missions se modifient directement sur la feuille ; le CV enregistré suit.
- **Barre du bloc** : taille, alignement, interligne, masquer / afficher.
- **Zoom** de 60 % à 130 %.
- **Annuler / Rétablir** : Ctrl+Z / Ctrl+Y, jusqu'à 25 états.
- **Ajuster sur 1 page** : mesure la hauteur réelle de la feuille A4 (297 mm) et réduit police, interligne et espaces entre blocs, sans couper le texte.

### 2.6 Modèles

15 modèles, contrat unique `render(data, theme)` :

- **Homme** : Marine photo, Noir accent, Frise claire
- **Femme** : Pastel élégant, Élégant doré, Sauge
- **ATS** : Épuré ATS, ATS classique, ATS finance
- **Finance / Corporate** : Finance marine, Finance ardoise
- **Tech / Moderne** : Tech cyan, Tech nuit
- **Créatif** : Créatif corail, Créatif atelier

Les blocs vides ne s'affichent pas. Les barres de compétences n'apparaissent que si un niveau connu est indiqué.

### 2.7 Couleurs et thème du site

- Palette de 8 couleurs + sélecteur libre pour le CV.
- **Mode clair / Mode sombre** dans l'en-tête, mémorisé dans le navigateur.

### 2.8 Tableau des offres (`/tableau`)

Sur **Offres** et **Recherche**, en local, le bouton **Lancer la recherche** lit de nouvelles offres publiques, site par site. Sur le site hébergé, il filtre seulement la liste publiée (`jobs.json`) et les offres collées à la main. Le navigateur n’appelle pas les sites d’emploi.

Des recherches prêtes (métier, ville, contrat, combinaisons) remplissent les champs et affichent les résultats. Les filtres de date **Aujourd’hui**, **Hier**, **Cette semaine**, **Ce mois** utilisent uniquement la date déjà stockée sur l’offre. Une offre sans date reste visible dans **Toutes**. L’ordre **Plus récente** (par défaut) ou **Plus ancienne** suit la date de publication, sinon la date de lecture. Une offre sans date reste en bas. Le choix d’ordre est gardé dans ce navigateur.

Kanban en 5 colonnes :

1. **À postuler**
2. **Candidature envoyée**
3. **Relance J+7**
4. **Entretien**
5. **Refus / Offre**

Chaque carte montre la date de candidature. Si 7 jours se sont écoulés, un rappel visuel **Relance à faire (J+7)** apparaît.

**Coller une offre manuellement** : titre, entreprise, texte de l'offre. Utile pour APEC, Indeed, JobTeaser et Welcome to the Jungle. Aucun serveur n'est appelé.

Les offres publiées viennent toujours de `jobs.json`. On peut retirer une offre puis la remettre.

### 2.9 Page d'une offre (`/offre?id=…`)

- Résumé de l'annonce, missions, outils, texte original.
- Choix du CV, du modèle et de la couleur pour cette offre.
- Studio A4 du CV adapté (missions réordonnées, rien d'ajouté).
- Lettre :
  - pour les autres profils : lettre construite uniquement à partir du CV, paragraphe par paragraphe, avec **Autre formulation** et le choix du ton ;
  - pour le profil **Nouhayla Chebaibi** : choix automatique d’un modèle parmi 70 lettres françaises, d’après le titre du poste. Si l’offre est en anglais, un modèle parmi 50 lettres anglaises est proposé. L’utilisateur peut changer de modèle, puis modifier le texte (gras, italique, souligné, listes, alignement, annuler / rétablir). Seuls le poste, l’entreprise, la ville et le secteur de l’offre sont remplis. Si la ville ou le secteur manque, la phrase est nettoyée. Le PDF reprend l’en-tête de Nouhayla Chebaibi, en anglais lorsque la lettre anglaise est utilisée.
- **Traduire le CV et la lettre en anglais** : modèle local dans le navigateur, barre de progression, texte ensuite modifiable. Ce bouton reste distinct des modèles de lettres anglaises. Le premier téléchargement du modèle peut prendre du temps ; ensuite il reste en cache.
- Sur la page de l’offre, le CV et la lettre se choisissent et se modifient à tout moment.
- Onglets **Score ATS**, **Textes d'envoi**, **Entretien**.
- **Télécharger le CV** et **Télécharger la lettre** (impression du navigateur → PDF).

### 2.10 Score ATS, envoi, entretien

- **Score / 100**, mots de l'offre présents (vert) ou absents (orange), part des missions qui commencent par un verbe d'action, contrôle « tient sur 1 page ».
- Un mot absent n'est ajouté aux compétences **que si vous confirmez l'avoir vraiment**.
- **Textes d'envoi** à copier : e-mail court, message LinkedIn, relance J+7, message HelloWork. Rien n'est envoyé tout seul.
- **Entretien** : 8 à 10 questions probables, plans STAR remplis avec l'expérience réelle du CV (si un résultat n'est pas dans le CV, il est indiqué comme non renseigné), présentation en 30 secondes.

### 2.11 Formation (`/formation`)

- Catalogue de cours (cartes, recherche), page cours (chapitres et leçons), page leçon, **Parcours** et **Bibliothèque**.
- Liens vers des cours et sites officiels : audit, contrôle de gestion, SAP, Anaplan, Excel, Power BI, Power Query.
- Chaque fiche a un bouton **Ouvrir**, une case **Vu / Terminé** et des notes, enregistrés dans le navigateur (par compte si vous êtes connecté).
- Vous pouvez ajouter un lien YouTube. Seuls les liens YouTube sont acceptés ; la lecture passe par youtube-nocookie.com.
- Jeux de données fictifs **Hyperysco Industrie SAS** 2025-2026 (grand livre, marges, personnel, capex, IFRS 16, dimensions Power BI), clairement marqués comme pédagogiques.
- Régénération : `npm run datasets` (`scripts/generate-finance-datasets.ts` → `public/datasets/`).
- Aucun serveur LearnHouse, aucune API de cours : tout est local.

### 2.12 Export PDF

- Impression du navigateur (« Enregistrer au format PDF »).
- Document A4 HTML/CSS, texte sélectionnable.
- Aucun serveur.

---

## 3. Fonctionnalités propriétaire

- Pas de back-office multi-utilisateurs sur le site statique.
- Page **Administration** (`/admin`) : rappelle que la recherche ne tourne pas sur Netlify.
- Page **Recherche** (`/bots`) : recherches prêtes, bouton **Lancer la recherche**, filtres de date, et téléchargement de `scrape-criteria.json` pour le worker.
- Le propriétaire lance ensuite le worker sur son PC et publie `jobs.json`.

---

## 4. La recherche d'offres

En local, **Lancer la recherche** démarre le lecteur local (`scripts/live-worker.ts`) : il lit des **pages publiques**, ajoute seulement les offres nouvelles, puis met à jour `jobs.json`. Sur Netlify, le site statique ne peut pas lancer cette lecture.

### 4.1 Sources

- **France Travail**, **Meteojob**, **HelloWork**, **LinkedIn** (pages publiques, sans connexion)
- **APEC**, **Indeed**, **Welcome to the Jungle**, **JobTeaser** : coller à la main, car les pages publiques sont bloquées ou demandent un contrôle anti-robot

### 4.2 Politesse

- User-agent `HyperyscoJobs/1.0`
- Pause 10 à 15 secondes entre deux pages de liste
- Plafond 900 offres par exécution quotidienne
- Une plateforme après l'autre
- Pagination des pages publiques uniquement
- Pas de connexion, pas de VPN, pas de contournement de CAPTCHA

### 4.3 Offres vues ailleurs

Si un site ne peut pas être lu sans connexion ou sans contourner un blocage, collez le titre, l'entreprise et le texte sur `/tableau`.

---

## 5. CV, lettre, traduction, sans API payante

### 5.1 Lecture du CV

- PDF dans le navigateur (`pdf.js` + worker local).
- Détection deux colonnes, puis nettoyage (entreprise, lieu, missions).
- Word `.docx` via `mammoth`.
- Texte `.txt` lu tel quel.

### 5.2 `ResumeData`

Structure centrale du CV (identité, contact, expériences, formations, compétences, thème, texte brut). Tout le studio, la lettre et l'ATS lisent uniquement ces faits.

### 5.3 `render(data, theme)`

- `src/lib/cv-templates.ts` produit le HTML de la feuille A4.
- `sheetCss(theme)` produit le CSS.
- Les blocs vides sont omis.

### 5.4 Lettre

- Banque de phrases FR/EN (`src/lib/skills/phrase-bank.ts`), 4 tons, verbes par famille de métier.
- Clichés interdits, notamment « C'est avec un vif intérêt », « tirées de mon CV », « figurent sur mon CV ».
- Les missions nominales sont reformulées en phrases conjuguées, sans ajouter de faits.
- Les noms d'entreprise trop longs sont raccourcis.
- Une même mission n'est pas citée deux fois.
- La structure de la lettre varie.
- La mémoire de style (`localStorage`) retient le ton, les phrases favorites, les phrases bannies, les formulations corrigées et les 10 dernières structures.

### 5.5 Traduction FR → EN

- `@huggingface/transformers` dans un Web Worker.
- Modèle `Xenova/opus-mt-fr-en`, mis en cache après le premier téléchargement.
- Traduit le CV entier et la lettre entière. Le résultat est modifiable.
- Aucune API de traduction payante.

### 5.6 Anglais du CV (titres)

Le bouton « Version anglaise » traduit aussi les titres de rubriques. La traduction complète passe par le bouton dédié, puis une relecture.

### 5.7 Ollama (facultatif, désactivé)

Un chemin local Ollama existe encore pour le worker, uniquement si `OLLAMA_POLISH=1`. Il n'est pas utilisé par le site statique et n'est pas une API cloud payante.

---

## 6. Architecture technique

### 6.1 Pile

- Next.js 15.5.9, React 19, TypeScript
- Export statique : `output: "export"`, dossier `out/`
- `pdfjs-dist`, `mammoth`, `@huggingface/transformers`
- Worker PC : `cheerio`, `node:sqlite`, `tsx`

### 6.2 Dossiers (`app/`)

```
app/
├─ src/app/            pages
├─ src/components/     interface (studio, offre, Kanban, lettre)
├─ src/lib/            CV, ATS, lettre, stockage
├─ src/lib/skills/     phrases, style, ATS, entretien, traduction
├─ src/workers/        worker de traduction
├─ src/legacy-api/     anciennes routes serveur, non servies en statique
├─ scripts/            worker quotidien
├─ public/             jobs.json, pdf.worker
└─ out/                export statique
```

### 6.3 Pages

| Route | Rôle |
| :--- | :--- |
| `/` | Accueil |
| `/connexion`, `/inscription` | Comptes locaux |
| `/mon-cv` | Studio CV |
| `/tableau` | Kanban + coller une offre |
| `/offre?id=…` | Candidature |
| `/dashboard` | Tableau de bord |
| `/bots` | Critères de recherche |
| `/admin` | Info propriétaire |

### 6.4 Stockage navigateur (`offrescv.`)

- comptes, session, thème du site
- par compte : CV, lettres, état Kanban (`statut` + `appliedAt`), thèmes d'offre, **offres manuelles**, **mémoire de style**

### 6.5 Ancien code serveur

`src/legacy-api/` n'est **pas** servi par l'export statique. Les anciens composants qui appelaient `/api/...` ont été retirés. Le site public n'utilise aucune route `/api`.

### 6.6 Fichiers utiles

- Studio A4 : `src/components/cv/A4Studio.tsx`, `src/lib/cv-autofit.ts`
- Lettre : `src/components/LetterStudio.tsx`, `src/lib/tailor.ts`
- ATS / envoi / entretien : `src/lib/skills/ats-analyzer.ts`, `send-kit.ts`, `interview-prep.ts`
- Kanban : `src/components/JobsClient.tsx`
- PDF : `src/lib/client-pdf.ts`

---

## 7. Installation et lancement en local

```powershell
cd "c:\Users\Dellp\Desktop\Job scrapper\app"
npm install
npm run dev
```

Ouvrir **http://localhost:3001**.

Build :

```powershell
npm run build
```

Si un serveur de dev tourne déjà sur 3001, construire sans écraser son cache :

```powershell
$env:NEXT_DIST_DIR = ".next-prod"
npm run build
```

Puis recopier l'export vers `out/` si besoin. Un `npm run build` standard (sans serveur de dev) écrit directement `out/`.

Comptes démo locaux uniquement : `test.local@example.com` / `demo-demo`.

| Commande | Rôle |
| :--- | :--- |
| `npm run dev` | Dev sur le port 3001 |
| `npm run build` | Export statique |
| `npm run lint` | ESLint |
| `npm run worker:daily` | Recherche quotidienne |

---

## 8. Déploiement sur Netlify

- Build : `npm run build`
- Dossier publié : `out`
- Pour mettre à jour les offres publiées : relancer le worker, puis publier `jobs.json`.
- Les comptes, CV et offres collées restent dans le navigateur de chaque personne.

---

## 9. La recherche quotidienne sur le PC

```powershell
cd "c:\Users\Dellp\Desktop\Job scrapper\app"
npm run worker:daily
```

Le script lit `app/data/scrape-criteria.json` s'il existe, scrape France Travail et Meteojob, écrit `public/jobs.json`.

Tâche Windows possible : `scripts/install-windows-task.ps1` (tous les jours à 7h30). La publication du fichier reste manuelle.

---

## 10. FAQ, limites connues et sécurité

**Le site postule-t-il à ma place ?** Non.

**Contourne-t-il des blocages ?** Non.

**Où sont mes CV ?** Dans le navigateur. Exportez le dossier JSON ou les PDF pour ne pas les perdre.

**Les comptes sont-ils une vraie sécurité serveur ?** Non.

**Puis-je déposer un Word ?** Oui, un fichier `.docx`.

**La traduction anglaise est-elle parfaite ?** Non. C'est un petit modèle local. Relisez toujours le texte. Le premier usage télécharge le modèle (connexion internet nécessaire une fois).

**Puis-je coller un lien LinkedIn pour importer l'annonce tout seul ?** Non. Collez le titre, l'entreprise et le texte de l'offre.

**Le CV ou la lettre inventent-ils des faits ?** Non. Si un résultat d'entretien n'est pas dans le CV, le plan STAR l'indique au lieu d'inventer un chiffre.

**Le score ATS est-il celui d'un vrai logiciel d'entreprise ?** Non. C'est un contrôle local (mots de l'offre, verbes, une page).

**L'ajustement 1 page peut-il tout faire tenir ?** Il réduit police, interligne et espaces jusqu'à un plancher lisible. Un CV très long peut encore dépasser.

---

## 11. Glossaire

- **ATS** : logiciel de recrutement qui lit les CV.
- **Export statique** : site figé dans `out/`, sans serveur applicatif.
- **Kanban** : tableau de suivi des candidatures.
- **STAR** : Situation, Tâche, Action, Résultat, pour préparer une réponse d'entretien.
- **`ResumeData`** : contenu réel du CV.
- **`jobs.json`** : offres publiées par le propriétaire.
- **Worker** : script de recherche sur le PC.
