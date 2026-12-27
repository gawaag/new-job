# Hyperysco Jobs

Site simple pour aider des personnes au chômage à préparer leurs candidatures.

Chaque personne peut enregistrer plusieurs CV dans le navigateur, voit des offres, coche celles à garder, puis récupère :

- le lien de l'annonce d'origine ;
- un CV au modèle choisi, avec une couleur au choix ;
- une lettre construite uniquement à partir de ce CV.

La personne postule elle-même. Le site n'envoie jamais de candidature.

## Hébergement Netlify (ordinateur du propriétaire éteint)

Le site public est un export statique. Il n'a pas besoin du PC du propriétaire pour :

- remplir et enregistrer plusieurs CV (dans le navigateur) ;
- choisir un modèle et une couleur ;
- passer le site en mode clair ou sombre ;
- passer le CV et la lettre en anglais ;
- exporter le PDF par l'impression du navigateur.

Limites honnêtes de cette solution gratuite, sans API à configurer :

- les CV sont stockés dans **ce navigateur** (`localStorage`), pas sur un serveur partagé ;
- les comptes restent dans ce navigateur : chaque compte ne voit que ses CV et ses offres ;
- compte d'exemple : `amine@exemple.local` / `demo-demo` ;
- les nouvelles offres n'apparaissent que lorsque le PC a scrapé **et** publié `public/jobs.json`, puis que le site a été redéployé (ou que le fichier a été mis en ligne) ;
- le PDF s'obtient via la fenêtre d'impression du navigateur (« Enregistrer au format PDF ») ;
- la traduction anglaise du texte libre est automatique et simple : il faut la relire.

## Démarrer le site en local

```powershell
cd "c:\Users\Dellp\Desktop\Job scrapper\app"
npm install
npm run dev
```

Ouvrez [http://localhost:3001](http://localhost:3001).

La page **Formation** (`/formation`) rassemble des liens de cours (audit, contrôle de gestion, SAP, Anaplan, Excel, Power BI, Power Query) et des jeux de données fictifs Hyperysco Industrie SAS. Pour régénérer les CSV : `npm run datasets`.

Pour Netlify : commande `npm run build`, dossier publié `out`.

## Recherche quotidienne sur l'ordinateur du propriétaire

La recherche lit uniquement des pages publiques, avec une pause de 10 à 15 secondes entre les pages de liste, un plafond de 900 offres par exécution, et le nom `HyperyscoJobs/1.0`.

```powershell
cd "c:\Users\Dellp\Desktop\Job scrapper\app"
npm run worker:daily
```

Le script écrit `public/jobs.json`. Publiez ensuite ce fichier avec le site.

Les critères (poste, ville, pays, contrat) se règlent sur la page **Recherche**. Téléchargez `scrape-criteria.json` et placez-le dans `app/data` avant de lancer la recherche.

## CV et lettres, sans service payant

Aucun compte OpenAI, Gemini ou autre n'est demandé.

1. Plusieurs CV peuvent être enregistrés (par exemple « CDG » et « Audit »). Un fichier peut être lu dans le navigateur, ou saisi à la main.
2. Sur une offre, on choisit le CV, le modèle, la couleur, puis on peut modifier les blocs.
3. Les missions déjà présentes sont réordonnées selon l'offre.
4. La lettre reprend uniquement ces faits. Chaque reformulation change quelques phrases.
5. Le bouton anglais traduit les titres, puis propose un texte libre modifiable.

## Exemple

Les fichiers d'exemple, construits à partir du CV d'Amine Chebaibi, sont dans `output/`.
