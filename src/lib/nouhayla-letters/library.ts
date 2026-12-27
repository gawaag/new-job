import type { NouhaylaLetterFamily, NouhaylaLetterLang, NouhaylaLetterModel } from "./types";

/**
 * Bibliothèque des 70 lettres humaines de Nouhayla Chebaibi.
 * Textes importés tels quels. Ne pas reformuler.
 */
function familyForId(id: number): NouhaylaLetterFamily {
  if (id <= 15) return "controle_gestion";
  if (id <= 30) return "controle_financier";
  if (id <= 45) return "audit_interne";
  if (id <= 60) return "audit_externe";
  return "data_bi";
}

function languageForId(id: number): NouhaylaLetterLang {
  return id === 30 || id === 45 || id === 60 || id === 70 ? "en" : "fr";
}

function emptySlot(id: number): NouhaylaLetterModel {
  return {
    id,
    title: "",
    family: familyForId(id),
    language: languageForId(id),
    subject: "",
    body: "",
  };
}

function imported(
  id: number,
  title: string,
  subject: string,
  body: string,
): NouhaylaLetterModel {
  return {
    id,
    title,
    family: familyForId(id),
    language: languageForId(id),
    subject,
    body,
  };
}

const IMPORTED_MODELS: NouhaylaLetterModel[] = [
  imported(
    1,
    "Contrôleuse de gestion opérationnelle (Polyvalent & Performance)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Contrôleuse de gestion diplômée du Mastère Spécialisé de SKEMA Business School, je souhaite aujourd'hui mettre mon expérience au service de la performance économique de {{entreprise}} en rejoignant vos équipes à {{ville}} en tant que {{poste}}.

Au cours de mon expérience de près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai assuré le pilotage financier de 20 périmètres, dont 16 entités bancaires internationales. J'y ai pris en charge la production des comptes de résultat, les clôtures mensuelles, trimestrielles et annuelles, le suivi des provisions ainsi que l'élaboration des budgets et des rolling forecasts, avec une analyse détaillée des écarts réalisée pour le management.

Mes expériences précédentes chez Triumph International et KBH Consulting m'ont également permis d'affiner ma maîtrise des coûts de revient et de la comptabilité générale. Grâce à ma pratique avancée d'Excel (VBA), Power Query, Power BI et SAP FI/CO, j'ai automatisé 6 fichiers de reporting et regroupé 8 macros VBA en une seule, générant plusieurs heures de gain chaque mois.

Rigoureuse, proactive et dotée d'une forte capacité d'apprentissage, je suis appréciée pour mon esprit analytique et ma capacité à fiabiliser durablement les processus. Disponible immédiatement et mobile sur toute la France, je m'intègre vite dans des environnements exigeants avec un objectif simple : fournir des chiffres justes pour éclairer les décisions.

Rejoindre {{entreprise}} représente une réelle opportunité de m'investir sur vos enjeux financiers et opérationnels. Je serais ravie d'échanger avec vous lors d'un entretien sur la valeur ajoutée que je peux apporter à votre équipe.

Dans cette attente, je vous remercie pour l'attention portée à ma candidature et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    2,
    "Contrôleuse de gestion industrielle (Coûts de revient & Production)",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Le pilotage d'une activité industrielle repose sur une lecture précise des coûts de revient et des aléas de production. C'est cette rigueur terrain que je souhaite apporter à {{entreprise}} au poste de {{poste}}.

Lors de mon expérience chez Triumph International, j'ai analysé les coûts de production et les prix de revient — matières premières, main-d'œuvre et charges indirectes — ainsi que les écarts entre coûts standards et coûts réels afin d'identifier des leviers d'optimisation. J'y ai également conçu des tableaux de bord de suivi des KPI industriels.

J'ai ensuite consolidé ma maîtrise financière pendant près de deux ans chez Amundi (Groupe Crédit Agricole), où j'ai piloté 20 périmètres : clôtures, budgets, rolling forecasts, analyse des marges et suivi des charges. En m'appuyant sur Excel (VBA), Power Query, SAP FI/CO et Power BI, j'ai automatisé plusieurs reportings pour consacrer davantage de temps à l'analyse opérationnelle.

Rigoureuse, curieuse et proactive, j'aime comprendre concrètement l'activité derrière chaque ligne du compte de résultat. Cette proximité avec les équipes terrain facilite le dialogue et permet de mettre en place des actions correctives réellement appliquées.

Disponible immédiatement et mobile en France, je serais heureuse de contribuer à la maîtrise des coûts et à la rentabilité de {{entreprise}} dans le secteur {{secteur}}. Je reste à votre disposition pour en discuter lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    3,
    "Contrôleuse de gestion Projet & Transformation",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Suivre des budgets de bout en bout, anticiper les dérives et coordonner plusieurs interlocuteurs autour d'indicateurs fiables : c'est ce qui m'anime et la raison pour laquelle je postule au poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), en parallèle du pilotage financier de 20 périmètres (P&L, budgets, rolling forecasts, clôtures), j'ai contribué activement aux projets transverses SI Finance : fiabilisation des données, harmonisation des procédures et formation des nouveaux collaborateurs. J'ai aussi automatisé 6 fichiers de reporting via Power Query et consolidé 8 macros VBA en une seule.

J'ai également développé mon sens de la gestion de projet dans le cadre associatif, notamment comme Chef de projet du Forum des Entreprises de l'ENCG (budget de 15 k€, 4 équipes coordonnées, 25 partenariats). À l'aise sur SAP FI/CO, Power BI, SQL et Power Automate (certifiée Power Platform PL-900), je sais structurer des outils de suivi clairs et fiables.

Rigoureuse, organisée et dotée d'une forte capacité d'adaptation, je garde du recul face aux échéances serrées tout en maintenant un haut niveau d'exigence sur la qualité de la donnée.

Votre offre à {{ville}} correspond pleinement à mon projet professionnel. Disponible immédiatement, je serais très heureuse de vous présenter mon parcours plus en détail lors d'un prochain entretien.

Je vous remercie pour votre considération et vous prie d'agréer, Madame, Monsieur, mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    4,
    "Contrôleuse de gestion Business Partner (Aide à la décision)",
    "Objet : {{poste}} – Candidature de Nouhayla Chebaibi",
    `Madame, Monsieur,

Un contrôle de gestion utile ne se limite pas à constater des écarts en fin de mois : il sert avant tout à éclairer les arbitrages des opérationnels. C'est dans cet esprit de Business Partner que je vous adresse ma candidature pour le poste de {{poste}} au sein de {{entreprise}}.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai exercé en tant que Contrôleuse de gestion Business Partner Retail sur 20 périmètres, dont 16 entités bancaires internationales. J'y produisais et analysais les comptes de résultat, suivais les budgets et rolling forecasts, et réalisais des analyses ad hoc de rentabilité pour accompagner les équipes dans leurs décisions.

Diplômée de SKEMA Business School en Contrôle de gestion, Audit et Systèmes d'Information, je m'appuie sur Power BI (DAX), Power Query, SQL, Excel avancé et SAP FI/CO pour transformer des données complexes en tableaux de bord lisibles et directement exploitables par le management.

Proactive, rigoureuse et à l'écoute, j'accorde autant d'importance à la qualité du dialogue métier qu'à la précision des chiffres. Savoir comprendre les contraintes opérationnelles tout en restant garante de la discipline budgétaire est, selon moi, la clé d'une collaboration réussie.

Disponible immédiatement et mobile à {{ville}} comme dans toute la France, je serais ravie de mettre cette approche au service des équipes de {{entreprise}}. Je reste à votre disposition pour convenir d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    5,
    "Contrôleuse de gestion Commercial / Retail (CA, Marges & KPI)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Dans un secteur aussi réactif que {{secteur}}, suivre au plus près le chiffre d'affaires, les marges et la performance commerciale est essentiel pour prendre les bonnes décisions au bon moment. C'est ce défi qui m'attire dans le poste de {{poste}} proposé par {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai piloté la performance financière de 20 périmètres Retail, dont 16 entités internationales : suivi du PNB, de la collecte nette, des encours, des charges et des KPI. J'ai participé aux budgets, aux rolling forecasts et à l'analyse des écarts afin d'identifier les leviers de rentabilité.

Mon passage chez Triumph International m'a également sensibilisée à l'analyse fine des coûts et des marges opérationnelles. Grâce à Excel (VBA), Power BI, Power Query et Qlik Sense, j'ai conçu des tableaux de bord dynamiques et automatisé 6 fichiers de reporting pour accélérer la prise de décision.

Proactive, rigoureuse et curieuse du business, j'apprécie les environnements dynamiques où l'analyse financière débouche sur des actions concrètes.

Disponible dès maintenant et mobile à {{ville}}, je serais ravie de contribuer au développement de {{entreprise}} et d'échanger avec vous sur vos priorités lors d'un entretien.

Dans cette attente, je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    6,
    "Contrôleuse de gestion Corporate / Groupe (Siège & Multi-entités)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Évoluer au sein d'une direction financière groupe demande une vision structurée, de la méthode et une fiabilité irréprochable sur les remontées de gestion. C'est avec cette exigence que je vous propose ma candidature au poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai assuré le suivi financier de 20 périmètres, dont 16 entités bancaires internationales. J'ai activement participé aux clôtures mensuelles, trimestrielles et annuelles, au suivi des provisions, à la fiabilisation des données ainsi qu'à la restitution des écarts réalisé/budget auprès du management.

Titulaire d'un double diplôme en Audit et Contrôle de gestion complété par le Mastère Spécialisé de SKEMA BS, je maîtrise les outils standards des grands groupes : SAP FI/CO, SAP BusinessObjects, Excel avancé (VBA), Power BI et Power Query. Je parle également anglais à un niveau courant professionnel, un atout pour collaborer avec des filiales étrangères.

Rigoureuse et organisée, je sais tenir des calendriers de clôture serrés sans compromis sur la qualité des contrôles. Mon esprit de synthèse me permet de présenter des analyses claires à des interlocuteurs exigeants.

Mettre mon parcours au service de {{entreprise}} à {{ville}} représente une étape cohérente et stimulante. Disponible immédiatement, je me tiens à votre disposition pour un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    7,
    "Contrôleuse de gestion Clôtures & Comptabilité analytique",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Assurer des clôtures fiables et dans les délais tout en garantissant la cohérence entre comptabilité et gestion est une exigence que je maîtrise concrètement. Je vous soumets aujourd'hui ma candidature pour le poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai produit et analysé les comptes de résultat de 20 périmètres lors des clôtures mensuelles, trimestrielles et annuelles, en assurant le suivi des provisions et la fiabilisation des données financières. Auparavant, chez KBH Consulting, j'avais consolidé mes bases comptables sous Sage : comptabilité générale et auxiliaire, rapprochements bancaires, lettrage, TVA et suivi des factures.

Cette double lecture comptable et analytique, renforcée par ma maîtrise de SAP FI/CO, Excel avancé (VBA) et Power Query, me permet de repérer vite les anomalies, de sécuriser les allocations de coûts et d'automatiser les contrôles récurrents.

Méthodique, rigoureuse et proactive, je m'intègre rapidement dans une équipe financière pour sécuriser les arrêtés comptables et faire gagner du temps sur les reportings.

Disponible immédiatement et mobile à {{ville}}, je serais ravie d'échanger avec vous sur vos attentes lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    8,
    "Contrôleuse de gestion SI / Automatisation & Data",
    "Objet : Candidature – {{poste}} (Finance & SI) – {{entreprise}}",
    `Madame, Monsieur,

Les directions financières recherchent aujourd'hui des profils capables autant d'analyser un compte de résultat que d'automatiser les outils de pilotage. Diplômée du Mastère Spécialisé Expert en Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA BS, je vous propose cette double compétence pour le poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), au-delà du pilotage financier de 20 périmètres (P&L, clôtures, budgets, rolling forecasts), j'ai automatisé 6 fichiers de reporting via Power Query et consolidé 8 macros VBA en une seule, dégageant plusieurs heures de gain mensuel. J'ai aussi pris part aux projets transverses SI Finance et à la formation des nouveaux collaborateurs.

Certifiée Microsoft Power Platform (PL-900), formée à Microsoft 365 Copilot et en préparation des certifications Power BI (PL-300) et Excel Expert (MO-201), je maîtrise Power BI (DAX), SQL, Power Automate Desktop, Power Apps et SAP FI/CO.

Proactive, analytique et pédagogue, je fais facilement le lien entre les besoins des financiers et les solutions techniques.

Disponible immédiatement à {{ville}}, je serais ravie de contribuer à la fois à votre pilotage financier et à la modernisation de vos processus. Je reste à votre disposition pour un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    9,
    "Contrôleuse de gestion Banque / Assurance / Gestion d'actifs",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Évoluant dans le secteur bancaire et la gestion d'actifs depuis près de deux ans chez Amundi (Groupe Crédit Agricole), je souhaite mettre mon expertise financière au service de {{entreprise}} au poste de {{poste}}.

Au sein de la direction Retail, j'assurais le pilotage de 20 périmètres dont 16 entités bancaires internationales : suivi du PNB, des encours, de la collecte nette, des charges, des provisions et des KPI financiers. J'ai participé aux clôtures mensuelles, trimestrielles et annuelles ainsi qu'aux exercices de budget et de rolling forecast.

Habituée aux environnements exigeants et aux volumes de données importants, je maîtrise Excel avancé (VBA), SAP FI/CO, SAP BusinessObjects, Power BI (DAX) et Power Query — outils avec lesquels j'ai automatisé 6 fichiers de reporting et unifié 8 macros VBA.

Rigoureuse, fiable et dotée d'un fort esprit d'analyse, je suis à l'aise avec les échéances strictes et les standards de qualité du secteur financier, en français comme en anglais (courant professionnel).

Disponible immédiatement à {{ville}}, je serais ravie d'échanger avec vous sur les enjeux de {{entreprise}} lors d'un prochain entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    10,
    "Contrôleuse de gestion OPEX / Cost Control & Frais généraux",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Maîtriser les charges, optimiser l'OPEX et sécuriser les marges demande une lecture précise des données et un regard critique sur chaque dérive. C'est cette approche que j'ai développée au fil de mes expériences et que je souhaite apporter à {{entreprise}} comme {{poste}}.

Chez Amundi (Groupe Crédit Agricole), j'ai suivi les charges, les provisions et la rentabilité de 20 périmètres internationaux, tout en analysant les écarts entre réalisé, budget et prévisions pour identifier des leviers d'optimisation. Chez Triumph International, j'avais déjà pratiqué le Cost Control industriel en décortiquant les coûts de revient et les écarts coûts standards / coûts réels.

Grâce à Power Query, VBA, SQL et Power BI, j'automatise la production des suivis afin de consacrer l'essentiel de mon temps à l'analyse des causes et aux recommandations concrètes pour les opérationnels.

Rigoureuse, proactive et autonome, j'apprécie les environnements où chaque analyse financière se traduit par une meilleure maîtrise des coûts.

Disponible dès maintenant et mobile en France, je serais heureuse d'échanger avec vous sur vos objectifs à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    11,
    "Contrôleuse de gestion Budget, Forecast & Reporting",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Votre offre de {{poste}} chez {{entreprise}} retient toute mon attention car elle place la construction budgétaire, les prévisions et le reporting au cœur du poste — trois domaines dans lesquels je suis pleinement opérationnelle.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai contribué à l'élaboration des budgets et des rolling forecasts sur 20 périmètres, suivi l'évolution des P&L et restitué les analyses d'écarts au management. J'ai également conçu des tableaux de bord financiers et automatisé 6 fichiers de reporting sous Power Query pour fiabiliser les délais de production.

Ma formation (Mastère Spécialisé SKEMA BS et Master Programme Grande École Clermont SB) ainsi que ma maîtrise d'Excel (VBA), Power BI, Power Pivot et SAP FI/CO me permettent d'être rapide sur la modélisation comme sur l'analyse.

Rigoureuse, structurée et dotée d'un bon sens de la synthèse, je veille toujours à livrer des reportings clairs et directement actionnables.

Disponible immédiatement et mobile à {{ville}}, je serais ravie de vous rencontrer pour échanger sur vos prochains cycles budgétaires.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    12,
    "Contrôleuse de gestion Junior / Confirmée (Dynamique & Opérationnelle)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Diplômée de SKEMA Business School et riche de près de deux ans d'expérience en contrôle de gestion chez Amundi (Groupe Crédit Agricole), je souhaite m'engager durablement au poste de {{poste}} au sein de {{entreprise}} à {{ville}}.

Chez Amundi, j'ai été rapidement responsabilisée sur 20 périmètres (dont 16 entités bancaires internationales) : production des comptes de résultat, clôtures mensuelles et trimestrielles, budgets, rolling forecasts et analyses de rentabilité. J'ai aussi pris l'initiative d'automatiser 6 fichiers de reporting sous Power Query et de regrouper 8 macros VBA en une seule.

Mes stages chez Triumph International (contrôle de gestion industriel) et KBH Consulting (comptabilité sous Sage) complètent cette polyvalence. Opérationnelle sur Excel avancé, Power BI, SQL et SAP FI/CO, j'apprends vite et j'aime rendre les outils plus efficaces.

Rigoureuse, proactive et enthousiaste, je souhaite m'investir pleinement dans une entreprise ambitieuse où je pourrai apporter une contribution concrète dès les premières semaines.

Disponible immédiatement et mobile sur toute la France, je serais très heureuse de vous présenter ma motivation lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    13,
    "Contrôleuse de gestion Environnement International (Anglais courant)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Évoluer dans un contexte international et multi-entités est une dimension que j'apprécie particulièrement. C'est pourquoi le poste de {{poste}} au sein de {{entreprise}} correspond pleinement à mes aspirations.

Chez Amundi (Groupe Crédit Agricole), j'ai assuré le pilotage financier de 20 périmètres incluant 16 entités bancaires internationales : suivi du P&L, des charges, des provisions, clôtures périodiques, budgets et rolling forecasts. Bilingue en français et parlant anglais à un niveau courant professionnel, je suis habituée à manipuler des reportings consolidés et à échanger dans un environnement international.

Mon Mastère Spécialisé à SKEMA BS et ma maîtrise de SAP FI/CO, SAP BusinessObjects, Power BI (DAX), Power Query et Excel/VBA me permettent de m'adapter rapidement aux exigences d'un grand groupe.

Rigoureuse, adaptable et dotée d'une forte capacité d'apprentissage, je m'investis avec sérieux pour fiabiliser les chiffres et accompagner la performance des équipes.

Disponible immédiatement et mobile à {{ville}}, je serais ravie d'échanger avec vous sur les enjeux de {{entreprise}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    14,
    "Contrôleuse de gestion via Cabinet de recrutement (Client confidentiel)",
    "Objet : Candidature au poste de {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre annonce pour un poste de {{poste}} basé à {{ville}} correspond très précisément à mon profil et au type de responsabilités dans lesquelles je souhaite m'investir aujourd'hui.

Diplômée de SKEMA Business School (Mastère Spécialisé Contrôle de gestion, Audit & SI), je m'appuie sur près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole) en tant que Contrôleuse de gestion Business Partner Retail. J'y ai piloté 20 périmètres (dont 16 entités bancaires internationales) : P&L, clôtures, provisions, budgets, rolling forecasts, analyse d'écarts et automatisation de reportings via Power Query et VBA.

Mes expériences antérieures chez Triumph International (industrie) et KBH Consulting (comptabilité) renforcent ma polyvalence. Opérationnelle sur Excel avancé, Power BI, SQL, SAP FI/CO et Sage, je suis également courante en anglais.

Rigoureuse, proactive et disponible immédiatement (mobile France entière), je serais ravie d'échanger avec vous afin de valider l'adéquation de mon parcours avec les attentes de votre client dans le secteur {{secteur}}.

Dans l'attente de votre retour, je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    15,
    "Contrôleuse de gestion — Candidature spontanée ciblée",
    "Objet : Candidature spontanée – Contrôleuse de gestion / FP&A | {{entreprise}}",
    `Madame, Monsieur,

Je suis avec intérêt le développement de {{entreprise}} dans le secteur {{secteur}}, et je souhaite aujourd'hui vous proposer ma candidature spontanée pour un poste de {{poste}} au sein de votre direction financière à {{ville}}.

Diplômée du Mastère Spécialisé de SKEMA Business School, j'ai passé près de deux ans chez Amundi (Groupe Crédit Agricole) à piloter la performance financière de 20 périmètres, dont 16 entités bancaires internationales : comptes de résultat, clôtures, provisions, budgets, rolling forecasts et accompagnement des opérationnels. J'y ai aussi automatisé 6 fichiers de reporting sous Power Query et consolidé 8 macros VBA en une seule.

À l'aise sur Excel avancé, Power BI (DAX), SQL, SAP FI/CO et Sage, je combine une solide rigueur financière avec une vraie capacité à optimiser les outils de pilotage.

Proactive, organisée et disponible immédiatement (mobile sur toute la France), je serais très heureuse d'échanger avec vous si un besoin venait à se présenter dans vos équipes.

Je vous remercie pour votre attention et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    16,
    "Contrôleuse financière polyvalente (Corporate)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Diplômée du Mastère Spécialisé Expert en Contrôle de Gestion, Audit et Systèmes d'Information de SKEMA Business School, je souhaite rejoindre {{entreprise}} à {{ville}} en tant que {{poste}} pour contribuer directement à la fiabilité de vos états financiers et au pilotage de votre rentabilité.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai assuré le suivi financier de 20 périmètres, dont 16 entités bancaires internationales. J'ai pris part aux clôtures mensuelles, trimestrielles et annuelles, à la production des comptes de résultat, au suivi des provisions ainsi qu'à l'élaboration des budgets et des rolling forecasts.

Mes expériences antérieures chez KBH Consulting (comptabilité générale et auxiliaire sous Sage, rapprochements bancaires, TVA) et Triumph International (coûts de revient) complètent cette vision globale. Grâce à Excel avancé (VBA), SAP FI/CO, Power Query et Power BI, j'ai automatisé 6 fichiers de reporting et fusionné 8 macros VBA en une seule, générant un gain de temps mensuel significatif.

Rigoureuse, proactive et dotée d'un solide esprit d'analyse, je veille à produire des chiffres fiables dans des délais serrés tout en restant à l'écoute des équipes métiers. Disponible immédiatement et mobile en France, je serais ravie d'échanger avec vous sur les enjeux financiers de {{entreprise}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    17,
    "Analyste FP&A (Budget, Forecast & Modélisation)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Construire des prévisions fiables, modéliser différents scénarios et traduire les écarts en décisions concrètes : c'est la dimension du métier de {{poste}} qui m'intéresse particulièrement au sein de {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai participé activement aux cycles budgétaires et aux rolling forecasts sur 20 périmètres, dont 16 entités internationales. J'analysais les écarts entre réalisé, budget et prévisions, suivais les marges et les charges, et préparais les supports de restitution pour le management afin d'éclairer les arbitrages.

Formée à la modélisation financière et aux systèmes d'information à SKEMA Business School, je m'appuie au quotidien sur Excel avancé (VBA), Power BI (DAX), Power Pivot, Power Query et SQL. J'y ai notamment automatisé 6 fichiers de reporting pour sécuriser les données et accélérer la production des analyses.

Autonome, méthodique et dotée d'une forte capacité d'apprentissage, je m'adapte vite à de nouveaux modèles économiques. Rejoindre {{entreprise}} à {{ville}} représenterait une belle opportunité de mettre mes compétences FP&A au service de votre croissance.

Dans l'attente de notre échange, je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    18,
    "Contrôleuse financière Clôtures & Comptes de résultat (P&L)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

La qualité d'un pilotage financier commence par des clôtures propres et une lecture sans zone d'ombre du compte de résultat. Votre offre de {{poste}} chez {{entreprise}} correspond directement à ce que j'ai pratiqué au quotidien ces deux dernières années.

Chez Amundi (Groupe Crédit Agricole), j'ai assuré la production et l'analyse des P&L de 20 périmètres lors des clôtures mensuelles, trimestrielles et annuelles, en suivant les provisions, les charges et la fiabilisation des données. Auparavant, chez KBH Consulting, j'avais consolidé mes bases en comptabilité générale et auxiliaire sous Sage, lettrage et rapprochements bancaires.

À l'aise sur SAP FI/CO, Excel (VBA) et Power Query, j'ai optimisé les circuits de clôture en consolidant 8 macros VBA en un seul outil et en automatisant 6 reportings récurrents. Cette approche réduit le risque d'erreur manuelle et libère du temps pour l'analyse de fond.

Rigoureuse, organisée et fiable face aux échéances, je suis disponible immédiatement et mobile sur toute la France. Je serais heureuse de vous rencontrer à {{ville}} pour échanger sur vos enjeux de clôture et de reporting.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    19,
    "Contrôleuse financière Multi-entités / Groupe international",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Piloter des entités multiples dans un contexte international demande de la méthode, une bonne maîtrise des outils groupe et un anglais opérationnel. C'est précisément dans ce cadre que j'ai évolué chez Amundi et que je souhaite poursuivre chez {{entreprise}} comme {{poste}}.

Au sein du Groupe Crédit Agricole, j'ai suivi la performance financière de 20 périmètres incluant 16 entités bancaires internationales : P&L, PNB, encours, collecte nette, charges, provisions et KPI. J'ai participé aux clôtures périodiques, aux budgets et aux rolling forecasts, en veillant à l'harmonisation des données remontées.

Titulaire d'un double Master en Audit et Contrôle de gestion ainsi que du Mastère Spécialisé de SKEMA BS, je travaille couramment sur SAP FI/CO, SAP BusinessObjects, Power BI, Power Query et Excel avancé. Bilingue en français et courante en anglais professionnel, j'échange aisément avec des interlocuteurs basés à l'étranger.

Proactive, structurée et adaptable, je suis prête à m'investir dès maintenant dans les équipes financières de {{entreprise}} à {{ville}}. Je reste à votre disposition pour convenir d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    20,
    "Contrôleuse financière Trésorerie, BFR & Cash-Flow",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

La maîtrise de la rentabilité ne va pas sans une surveillance attentive du BFR et des flux de trésorerie. Votre recherche d'une {{poste}} au sein de {{entreprise}} à {{ville}} répond pleinement à mon souhait d'intervenir sur des enjeux financiers concrets.

Durant mon parcours chez Amundi (Groupe Crédit Agricole), j'ai suivi de près les comptes de résultat, les provisions, les charges et les indicateurs clés sur 20 périmètres, tout en réalisant des analyses ad hoc de rentabilité pour appuyer la direction. Chez KBH Consulting, j'ai également pratiqué le suivi des factures clients et fournisseurs, les rapprochements bancaires, le lettrage et la préparation des paiements sous Sage.

Grâce à ma maîtrise d'Excel (VBA), Power Query, Power BI et SQL, je sais fiabiliser les bases de suivi, automatiser les tableaux de bord et repérer rapidement les décalages ou anomalies de flux.

Rigoureuse, analytique et soucieuse du détail, je m'intègre vite et j'apprécie de contribuer directement à la solidité financière d'une entreprise. Disponible immédiatement, je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    21,
    "Contrôleuse financière Business Partner (Proximité Opérationnels)",
    "Objet : {{poste}} – Candidature de Nouhayla Chebaibi",
    `Madame, Monsieur,

Être {{poste}} chez {{entreprise}}, c'est à la fois garantir la discipline financière et accompagner les opérationnels dans la lecture de leurs résultats. C'est ce rôle d'interface qui m'a le plus plu chez Amundi et que je souhaite retrouver dans votre équipe à {{ville}}.

En tant que Contrôleuse de gestion Business Partner Retail chez Amundi (Groupe Crédit Agricole), j'ai produit et commenté les comptes de résultat de 20 périmètres auprès du management. Au-delà des clôtures et des budgets, j'ai mené des études de rentabilité ciblées et aidé les équipes à identifier des leviers d'amélioration concrets.

Ma double formation Finance et Systèmes d'Information (SKEMA BS) me permet de construire des tableaux de bord clairs sous Power BI (DAX), Power Query et Excel/VBA, afin que chaque manager dispose d'indicateurs lisibles et à jour.

Proactive, pédagogue et rigoureuse, je sais écouter les réalités du terrain tout en défendant la cohérence des chiffres. Disponible dès maintenant, je serais heureuse de vous rencontrer pour évoquer les priorités de {{entreprise}}.

Bien cordialement,

Nouhayla Chebaibi`,
  ),
  imported(
    22,
    "Contrôleuse financière Banque / Assurance / Asset Management",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Après près de deux ans au sein d'Amundi (Groupe Crédit Agricole), je connais les exigences propres aux acteurs de la finance et de la gestion d'actifs : rigueur réglementaire, précision des clôtures et maîtrise des volumes de données. Je vous propose aujourd'hui ma candidature au poste de {{poste}} chez {{entreprise}}.

Sur mon périmètre de 20 entités (dont 16 entités bancaires internationales), j'ai assuré le suivi du PNB, des encours, de la collecte nette, des charges et des provisions. J'ai également contribué aux budgets, aux rolling forecasts et à l'automatisation de 6 fichiers de reporting sous Power Query ainsi qu'à la refonte de 8 macros VBA en un outil unique.

Maîtrisant SAP FI/CO, SAP BusinessObjects, Excel avancé, Power BI et SQL, je combine solidité financière et efficacité technique. Je parle par ailleurs anglais à un niveau courant professionnel.

Fiable, analytique et habituée aux calendriers serrés, je suis disponible immédiatement à {{ville}}. Je serais ravie d'échanger avec vous sur vos besoins lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    23,
    "Contrôleuse financière Secteur Industriel & Services",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Dans le secteur {{secteur}}, la performance financière passe par une compréhension fine des coûts, des marges et de la structure d'exploitation. C'est cette approche concrète que je souhaite apporter à {{entreprise}} en tant que {{poste}}.

Lors de mon expérience chez Triumph International, j'ai analysé les coûts de revient (matières premières, main-d'œuvre, charges indirectes) et les écarts entre coûts standards et coûts réels. J'ai ensuite exercé près de deux ans chez Amundi (Groupe Crédit Agricole), où j'ai piloté les P&L, clôtures, budgets, rolling forecasts et provisions de 20 périmètres.

À l'aise sur SAP FI/CO, Sage, Excel (VBA), Power Query et Power BI, je sais fiabiliser les remontées financières et automatiser les reportings mensuels pour gagner en réactivité.

Rigoureuse, curieuse et mobile sur toute la France, je suis disponible dès maintenant pour rejoindre vos équipes à {{ville}}. Je serais ravie d'échanger avec vous de vive voix sur vos enjeux.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    24,
    "Contrôleuse financière Transformation & Outils (Finance & SI)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Moderniser la fonction finance tout en sécurisant la production des chiffres est un défi que j'ai déjà relevé sur le terrain. Diplômée du Mastère Spécialisé Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA BS, je postule avec enthousiasme au poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), en parallèle du pilotage financier de 20 périmètres (clôtures, budgets, rolling forecasts, P&L), j'ai automatisé 6 fichiers de reporting via Power Query et consolidé 8 macros VBA en une seule. J'ai aussi participé aux projets transverses SI Finance, à la formalisation des procédures et à la formation des nouveaux arrivants.

Certifiée Microsoft Power Platform (PL-900), formée à Microsoft 365 Copilot et en préparation des certifications Power BI (PL-300) et Excel Expert (MO-201), j'utilise au quotidien Power BI (DAX), SQL, Power Automate Desktop et SAP FI/CO.

Proactive, organisée et pédagogue, je sais faire dialoguer enjeux financiers et solutions digitales. Disponible immédiatement à {{ville}}, je serais heureuse de vous rencontrer pour en discuter.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    25,
    "Contrôleuse financière PME / ETI en croissance (Polyvalence)",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Rejoindre une structure agile comme {{entreprise}} pour y apporter de la visibilité financière, structurer les reportings et accompagner les décisions du management correspond exactement à ce que je recherche au poste de {{poste}}.

Chez Amundi (Groupe Crédit Agricole), j'ai appris à gérer des clôtures rigoureuses, des budgets, des rolling forecasts et des analyses de rentabilité sur 20 périmètres. Auparavant, chez KBH Consulting et Triumph International, j'ai touché à la comptabilité sous Sage, à la TVA, aux rapprochements bancaires et aux coûts de revient.

Cette polyvalence me permet d'intervenir aussi bien sur la fiabilisation comptable que sur la création de tableaux de bord automatisés sous Excel (VBA), Power Query et Power BI. J'ai par exemple déjà fait gagner plusieurs heures par mois à mon ancienne équipe en refondant ses outils de suivi.

Autonome, réactive et force de proposition, je m'adapte vite et j'aime voir l'impact concret de mon travail. Disponible immédiatement à {{ville}}, je serais ravie d'échanger avec vous.

Bien cordialement,

Nouhayla Chebaibi`,
  ),
  imported(
    26,
    "Contrôleuse financière & Reporting Groupe (Normes & Fiabilisation)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

La crédibilité d'un reporting financier repose sur la qualité des contrôles en amont et la clarté des analyses restituées. Votre annonce pour le poste de {{poste}} chez {{entreprise}} à {{ville}} fait directement écho à mon expérience.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai produit et fiabilisé les comptes de résultat de 20 périmètres (dont 16 entités bancaires internationales) lors des arrêtés mensuels, trimestriels et annuels. J'ai assuré le suivi des provisions, justifié les écarts budgétaires et harmonisé des procédures de gestion.

Dotée d'un double Master en Audit et Contrôle de gestion complété par SKEMA BS, je maîtrise SAP FI/CO, SAP BusinessObjects, Excel avancé (VBA), Power Query et Power BI.

Méthodique, exigeante sur la justesse des données et capable de synthétiser des sujets complexes, je suis disponible immédiatement pour renforcer votre direction financière. Je reste à votre disposition pour un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    27,
    "Contrôleuse financière Junior / Confirmée (Évolutive)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Diplômée de SKEMA Business School et forte de près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole), je souhaite aujourd'hui franchir une nouvelle étape en rejoignant {{entreprise}} comme {{poste}}.

Chez Amundi, j'ai eu l'opportunité de piloter un périmètre large de 20 entités, ce qui m'a rendue rapidement opérationnelle sur les clôtures, le suivi des provisions, les budgets, les rolling forecasts et l'analyse de rentabilité. J'y ai également pris l'initiative d'automatiser 6 reportings sous Power Query et de regrouper 8 macros VBA en un seul fichier.

Complétée par mes expériences en comptabilité (KBH Consulting) et en industrie (Triumph International), ma maîtrise d'Excel/VBA, Power BI, SQL et SAP FI/CO me permet d'apporter une vraie valeur ajoutée dès mon arrivée.

Rigoureuse, proactive et animée par l'envie d'apprendre, je suis disponible immédiatement et mobile en France. Je serais ravie de vous présenter ma motivation lors d'un entretien à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    28,
    "Contrôleuse financière — Cabinet de recrutement",
    "Objet : Candidature au poste de {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre offre pour un poste de {{poste}} à {{ville}} a retenu toute mon attention car elle correspond précisément à mon parcours en finance d'entreprise et en pilotage de la performance.

Titulaire du Mastère Spécialisé Contrôle de gestion, Audit & SI de SKEMA BS, j'ai exercé près de deux ans chez Amundi (Groupe Crédit Agricole) sur 20 périmètres (dont 16 entités internationales) : clôtures mensuelles, trimestrielles et annuelles, P&L, provisions, budgets, rolling forecasts et analyses d'écarts. J'ai aussi automatisé plusieurs fichiers de reporting sous Power Query et VBA.

Mes expériences antérieures chez Triumph International et KBH Consulting renforcent mon aisance en comptabilité et en contrôle des coûts. Opérationnelle sur SAP FI/CO, Sage, Excel avancé, Power BI et SQL, je parle anglais à un niveau courant professionnel.

Disponible immédiatement et mobile sur toute la France, je serais ravie d'échanger avec vous pour valider l'adéquation de mon profil avec les attentes de votre client dans le secteur {{secteur}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    29,
    "Contrôleuse financière — Candidature spontanée",
    "Objet : Candidature spontanée – Contrôleuse financière / FP&A | {{entreprise}}",
    `Madame, Monsieur,

Attirée par le positionnement de {{entreprise}} dans le secteur {{secteur}}, je me permets de vous adresser ma candidature spontanée pour un poste de {{poste}} au sein de votre direction financière à {{ville}}.

Diplômée de SKEMA Business School, je m'appuie sur près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole), où j'ai piloté la performance financière de 20 périmètres internationaux : P&L, clôtures, provisions, budgets, rolling forecasts et accompagnement des opérationnels. J'y ai également automatisé 6 fichiers de reporting sous Power Query et unifié 8 macros VBA.

Maîtrisant SAP FI/CO, Sage, Excel/VBA, Power BI (DAX) et SQL, j'allie rigueur financière et sens de l'amélioration continue. Disponible immédiatement et mobile en France, je serais très heureuse d'échanger avec vous si un besoin se présentait dans vos équipes.

Je vous remercie pour votre attention et vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    30,
    "Financial Controller / FP&A Analyst (Version Anglaise complète)",
    "Subject: Application for {{poste}} – {{entreprise}}",
    `Dear Hiring Manager,

Holding a Specialized Master's in Management Control, Audit & Information Systems from SKEMA Business School, I am eager to join {{entreprise}} in {{ville}} as a {{poste}} and support your team's financial performance.

Over nearly two years at Amundi (Crédit Agricole Group), I managed financial steering across 20 scopes, including 16 international banking entities. My responsibilities covered P&L production and analysis, monthly, quarterly, and annual closings, provisions tracking, budgeting, and rolling forecasts, along with variance analysis and management reporting.

Earlier roles at Triumph International (industrial cost control) and KBH Consulting (general accounting on Sage) broadened my operational foundation. Proficient in Excel (VBA), Power BI (DAX), Power Query, SQL, and SAP FI/CO, I automated 6 reporting files and consolidated 8 VBA macros into one, saving several hours every month.

Detail-oriented, proactive, and quick to adapt, I thrive in demanding international environments. Bilingual in French and fluent in English, I am immediately available and mobile across France. I would welcome the opportunity to discuss how I can contribute to {{entreprise}}.

Kind regards,

Nouhayla Chebaibi`,
  ),
  imported(
    31,
    "Auditrice interne financière (Polyvalente)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Garantir la fiabilité de l'information financière, identifier les zones de risque et proposer des recommandations réellement applicables : c'est la mission qui m'attire dans le poste de {{poste}} chez {{entreprise}}.

Titulaire d'un double Master en Audit et Contrôle de Gestion et du Mastère Spécialisé Expert en Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA Business School, j'ai développé une solide compréhension des processus financiers. Chez Amundi (Groupe Crédit Agricole), j'ai veillé pendant près de deux ans à la fiabilisation des données de 20 périmètres (dont 16 entités bancaires internationales), au contrôle des clôtures, au suivi des provisions et à l'harmonisation des procédures.

Auparavant, chez KBH Consulting, j'ai pratiqué le contrôle des écritures comptables sous Sage, les rapprochements bancaires et le lettrage. À l'aise sur Excel avancé (VBA), Power Query, SQL, Power BI et SAP FI/CO, je sais exploiter de gros volumes de données pour détecter rapidement des anomalies ou des écarts inhabituels.

Rigoureuse, indépendante d'esprit et dotée d'un bon sens de l'écoute, je suis disponible immédiatement et mobile à {{ville}} comme dans toute la France. Je serais ravie d'échanger avec vous sur les missions de votre direction d'audit interne.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    32,
    "Auditrice interne & Contrôle interne (Procédures & Conformité)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Sécuriser les processus financiers tout en accompagnant les équipes dans la mise en œuvre de procédures claires est un équilibre que je connais bien. Votre offre de {{poste}} chez {{entreprise}} à {{ville}} correspond directement à mon parcours et à mes aspirations.

Lors de mon expérience chez Amundi (Groupe Crédit Agricole), j'ai participé à la fiabilisation des données financières sur 20 périmètres internationaux, à la formalisation et à l'harmonisation des procédures internes ainsi qu'à la formation des nouveaux collaborateurs. J'y ai également contrôlé les comptes de résultat, les provisions et les écarts lors des clôtures mensuelles, trimestrielles et annuelles.

Ma formation spécialisée en Audit, Contrôle de gestion et SI (SKEMA BS) et ma maîtrise d'Excel/VBA, Power Query, SQL et SAP FI/CO me permettent d'auditer efficacement les flux de données et d'automatiser les tests de contrôle.

Méthodique, diplomate et objective, j'accorde une grande importance à la clarté des restitutions. Disponible dès maintenant, je serais heureuse de vous rencontrer pour évoquer vos enjeux de contrôle interne.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    33,
    "Auditrice interne Banque / Assurance / Services financiers",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Ayant évolué près de deux ans au sein d'Amundi (Groupe Crédit Agricole), je mesure pleinement l'importance du dispositif d'audit et de contrôle interne dans le secteur bancaire et financier. Je vous propose aujourd'hui ma candidature au poste de {{poste}} chez {{entreprise}}.

Sur un périmètre de 20 entités dont 16 entités bancaires internationales, j'ai assuré le contrôle et l'analyse du P&L, du PNB, des encours, de la collecte nette et des provisions. J'ai également contribué à la fiabilisation des données, aux projets transverses SI Finance et à l'harmonisation des procédures.

Diplômée de SKEMA Business School en Audit, Contrôle de gestion & SI, je maîtrise SAP FI/CO, SAP BusinessObjects, Excel avancé (VBA), Power Query, Power BI et SQL, ce qui me permet de mener des analyses de données poussées lors des missions d'audit. Je travaille aisément en français comme en anglais professionnel.

Rigoureuse, discrète et dotée d'un fort esprit critique, je suis disponible immédiatement à {{ville}}. Je serais ravie de vous présenter ma motivation lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    34,
    "Auditrice interne IT / Systèmes d'Information & Data Analytics",
    "Objet : Candidature – {{poste}} (Audit & Data) – {{entreprise}}",
    `Madame, Monsieur,

L'audit interne s'appuie de plus en plus sur l'analyse de données et la maîtrise des systèmes d'information pour fiabiliser ses constats. Titulaire du Mastère Spécialisé Expert en Contrôle de Gestion, Audit & SI de SKEMA BS, je vous propose cette double compétence pour le poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai travaillé sur des projets transverses SI Finance (fiabilisation de données, recettes, harmonisation de procédures) tout en automatisant 6 fichiers de reporting via Power Query et en consolidant 8 macros VBA en une seule. J'ai ainsi l'habitude d'examiner des chaînes de traitement de données de bout en bout.

Certifiée Microsoft Power Platform (PL-900) et à l'aise sur SQL, Power BI (DAX), Power Query, Power Automate, SAP FI/CO et Python/Pandas (notions), je peux rapidement concevoir des tests automatisés et détecter des incohérences sur de larges bases.

Analytique, rigoureuse et curieuse, je suis disponible immédiatement et mobile en France. Je serais ravie d'échanger avec vous sur vos missions à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    35,
    "Auditrice interne Opérationnelle & Processus métiers",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Auditer un processus, c'est d'abord comprendre comment travaillent les équipes sur le terrain pour identifier les risques réels et les leviers d'efficacité. C'est cette approche pragmatique qui me donne envie de rejoindre {{entreprise}} en tant que {{poste}}.

Au fil de mes expériences, j'ai pu observer des environnements très variés : pilotage de 20 périmètres internationaux et harmonisation de procédures chez Amundi, analyse des processus et coûts de production en milieu industriel chez Triumph International, et contrôle comptable chez KBH Consulting.

Ma double formation en Audit et Contrôle de gestion (ENCG / Clermont SB / SKEMA BS) ainsi que ma maîtrise d'Excel/VBA, Power BI, SQL et SAP FI/CO me donnent les outils pour évaluer la robustesse des contrôles et formuler des recommandations concrètes.

À l'écoute, rigoureuse et dotée d'un bon sens relationnel, je sais conduire des entretiens avec tact tout en gardant un regard objectif. Disponible immédiatement à {{ville}}, je reste à votre disposition pour un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    36,
    "Auditrice interne Groupe international (Déplacements & Multi-filiales)",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Intervenir sur des filiales variées, comprendre leurs spécificités locales et évaluer la conformité de leurs pratiques financières : c'est exactement la richesse du poste de {{poste}} chez {{entreprise}} qui m'attire.

Chez Amundi (Groupe Crédit Agricole), j'ai travaillé pendant près de deux ans sur 16 entités bancaires internationales, ce qui m'a habituée aux enjeux multi-filiales, à la fiabilisation des remontées financières et aux échanges en anglais professionnel. Mon parcours académique entre la France (SKEMA BS, Clermont SB) et le Maroc (ENCG Fès) a également développé mon ouverture culturelle et ma capacité d'adaptation.

À l'aise sur SAP FI/CO, Power BI, Power Query, SQL et Excel (VBA), je sais analyser vite des données hétérogènes et formaliser des synthèses claires à destination du management.

Mobile en France et à l'international (Permis B), rigoureuse et autonome, je suis disponible immédiatement. Je serais heureuse de vous rencontrer à {{ville}} pour discuter de votre plan d'audit.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    37,
    "Auditrice interne Industrielle / Supply & Coûts",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Dans le secteur {{secteur}}, la maîtrise des risques opérationnels et financiers passe par un contrôle attentif des flux, des stocks et des coûts de production. Je vous adresse ma candidature au poste de {{poste}} chez {{entreprise}} avec l'envie de m'investir sur ces sujets.

Mon expérience chez Triumph International m'a confrontée aux réalités d'un site industriel : analyse des matières premières, de la main-d'œuvre, des charges indirectes et des écarts entre coûts standards et coûts réels. Chez Amundi (Groupe Crédit Agricole), j'ai ensuite renforcé ma maîtrise de la fiabilisation financière, des clôtures, des provisions et de l'harmonisation des procédures sur 20 périmètres.

Diplômée en Audit et Contrôle de gestion (SKEMA BS) et à l'aise sur SAP FI/CO, Excel/VBA, Power Query et Power BI, je sais croiser données financières et indicateurs terrain pour formuler des constats solides.

Rigoureuse, curieuse et mobile France entière, je suis disponible immédiatement. Je serais ravie d'échanger avec vous lors d'un entretien à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    38,
    "Chargée de contrôle interne & Cartographie des risques",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Construire une cartographie des risques pertinente, tester les contrôles clés et suivre les plans d'action demande de la méthode et de la constance. Votre poste de {{poste}} au sein de {{entreprise}} s'inscrit directement dans cette logique.

Formée à l'Audit et au Contrôle interne (double Master ENCG/Clermont SB et Mastère Spécialisé SKEMA BS), j'ai mis ces principes en pratique chez Amundi (Groupe Crédit Agricole). J'y ai contribué à la fiabilisation des données financières de 20 périmètres, au suivi des provisions, à la formalisation des procédures et à la formation des équipes.

Auparavant, chez KBH Consulting, j'ai assuré le contrôle des écritures comptables, les rapprochements bancaires et le lettrage sous Sage. Grâce à Excel (VBA), Power Query, Power BI et SAP FI/CO, je sais structurer des matrices de suivi et automatiser les contrôles récurrents.

Méthodique, proactive et fiable, je suis disponible immédiatement à {{ville}}. Je serais heureuse de vous présenter mon parcours lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    39,
    "Auditrice interne Comptable & Financière (Clôtures & Fiabilité)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

S'assurer de la sincérité des comptes et de la conformité des écritures exige à la fois une base comptable solide et un vrai sens de l'investigation. C'est ce que je souhaite apporter à {{entreprise}} au poste de {{poste}}.

Mon expérience chez KBH Consulting m'a familiarisée avec la comptabilité générale et auxiliaire sous Sage : saisie et contrôle des écritures, rapprochements bancaires, lettrage, TVA et facturation. Chez Amundi (Groupe Crédit Agricole), j'ai ensuite piloté les clôtures mensuelles, trimestrielles et annuelles, les comptes de résultat et le suivi des provisions sur 20 périmètres internationaux.

Diplômée de SKEMA Business School en Audit, Contrôle de gestion & SI, je maîtrise SAP FI/CO, Excel avancé (VBA), Power Query et SQL pour mener des revues analytiques rapides et approfondies.

Rigoureuse, organisée et attentive aux détails, je suis disponible immédiatement et mobile en France. Je serais ravie d'échanger avec vous à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    40,
    "Auditrice interne Retail / Distribution / Services",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Dans un réseau multi-sites ou un environnement {{secteur}}, l'audit interne joue un rôle clé pour sécuriser les marges, fiabiliser les processus et diffuser les bonnes pratiques. Votre offre de {{poste}} chez {{entreprise}} correspond pleinement à ce que je recherche.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai accompagné les activités Retail sur 20 périmètres : analyse des revenus, des charges et des écarts, fiabilisation des données et harmonisation des procédures. J'ai également conduit des projets associatifs mobilisant plusieurs équipes et un budget de 15 k€ (Forum des Entreprises ENCG), ce qui a renforcé mon sens de l'organisation et du dialogue.

À l'aise sur Excel (VBA), Power BI, Power Query, SQL et SAP FI/CO, je sais exploiter rapidement les données pour cibler les anomalies et rédiger des recommandations claires.

Proactive, rigoureuse et mobile (Permis B), je suis disponible dès maintenant. Je serais heureuse de vous rencontrer pour échanger sur vos prochaines missions d'audit.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    41,
    "Auditrice interne Junior (Diplômée Audit & Expérience Finance)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Diplômée d'un double Master en Audit et Contrôle de Gestion et du Mastère Spécialisé de SKEMA Business School, je souhaite rejoindre l'équipe d'audit interne de {{entreprise}} à {{ville}} en tant que {{poste}}.

Mes près de deux années chez Amundi (Groupe Crédit Agricole) m'ont donné une connaissance concrète du fonctionnement d'une grande direction financière : clôtures, P&L, provisions, budgets, fiabilisation des données sur 20 périmètres et formalisation des procédures. Complétée par mes stages en comptabilité (KBH Consulting) et en industrie (Triumph International), cette expérience me permet d'aborder une mission d'audit avec un regard déjà opérationnel.

Ma maîtrise d'Excel/VBA, Power Query, Power BI, SQL et SAP FI/CO constitue un atout supplémentaire pour automatiser les contrôles et analyser des bases volumineuses.

Rigoureuse, curieuse et dotée d'une forte capacité d'apprentissage, je suis disponible immédiatement et mobile en France. Je serais ravie de vous rencontrer pour vous exposer ma motivation.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    42,
    "Auditrice interne Risques & Conformité / Gouvernance",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Prévenir les risques opérationnels et financiers, vérifier l'application des règles internes et contribuer à une gouvernance saine sont des missions qui demandent rigueur et sens des responsabilités. C'est dans cette perspective que je postule au poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), environnement fortement encadré, j'ai assuré pendant près de deux ans la fiabilisation des données financières de 20 périmètres (dont 16 entités bancaires internationales), le suivi des provisions et l'harmonisation des procédures internes. Ma formation à SKEMA BS (Audit, Contrôle de gestion & SI) m'a également dotée d'une solide méthodologie d'évaluation des risques.

Grâce à Excel avancé, Power Query, SQL, Power BI et SAP FI/CO, je sais structurer des tests de conformité fiables et suivre les plans de remédiation avec précision.

Objectivité, discrétion et clarté rédactionnelle guident ma façon de travailler. Disponible immédiatement à {{ville}}, je reste à votre disposition pour convenir d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    43,
    "Auditrice interne — Cabinet de recrutement",
    "Objet : Candidature au poste de {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre annonce pour un poste de {{poste}} à {{ville}} correspond exactement à mon double parcours en audit, contrôle de gestion et systèmes d'information.

Diplômée de SKEMA Business School (Mastère Spécialisé Contrôle de gestion, Audit & SI) et d'un double Master en Audit et Contrôle de gestion, j'ai travaillé près de deux ans chez Amundi (Groupe Crédit Agricole) sur 20 périmètres internationaux : fiabilisation des données, clôtures, provisions, P&L et harmonisation des procédures. J'ai aussi pratiqué le contrôle comptable chez KBH Consulting et le contrôle de gestion industriel chez Triumph International.

Opérationnelle sur SAP FI/CO, Sage, Excel (VBA), Power Query, Power BI et SQL, je parle anglais à un niveau courant professionnel.

Rigoureuse, adaptable et disponible immédiatement (mobile France entière), je serais ravie d'échanger avec vous sur les attentes de votre client dans le secteur {{secteur}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    44,
    "Auditrice interne — Candidature spontanée",
    "Objet : Candidature spontanée – Auditrice interne | {{entreprise}}",
    `Madame, Monsieur,

Je vous adresse ma candidature spontanée pour un poste de {{poste}} au sein de la direction de l'audit interne de {{entreprise}} à {{ville}}.

Titulaire d'un double Master en Audit et Contrôle de Gestion et du Mastère Spécialisé de SKEMA BS, j'ai acquis près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole) sur 20 périmètres, dont 16 entités bancaires internationales. J'y ai assuré la fiabilisation des données financières, le suivi des clôtures et des provisions, l'harmonisation des procédures ainsi que l'automatisation de 6 fichiers de reporting sous Power Query.

Ma maîtrise de SAP FI/CO, Excel/VBA, Power BI et SQL, associée à un anglais courant professionnel, me permet d'intervenir rapidement sur des missions financières, opérationnelles ou orientées data.

Disponible immédiatement et mobile en France, je serais très heureuse d'échanger avec vous si un besoin se présentait dans votre équipe.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    45,
    "Internal Auditor (Version Anglaise complète)",
    "Subject: Application for {{poste}} – {{entreprise}}",
    `Dear Hiring Manager,

Holding a Double Master's in Audit and Management Control as well as a Specialized Master's from SKEMA Business School, I am eager to join {{entreprise}} in {{ville}} as an {{poste}}.

For nearly two years at Amundi (Crédit Agricole Group), I contributed to the financial steering and data reliability of 20 business scopes, including 16 international banking entities. Beyond monthly, quarterly, and annual closings and provisions tracking, I took part in cross-functional Finance & IT projects, procedure harmonization, and reporting automation (6 Power Query workflows and 8 VBA macros consolidated into one). Earlier experience at KBH Consulting also strengthened my accounting control fundamentals on Sage.

Proficient in SAP FI/CO, Excel (VBA), Power BI, Power Query, and SQL, I can leverage data analytics to test controls efficiently and identify anomalies. Bilingual in French and fluent in English, I am thorough, objective, and immediately available across France.

I would welcome the opportunity to discuss how I can support your internal audit team.

Kind regards,

Nouhayla Chebaibi`,
  ),
  imported(
    46,
    "Auditrice financière externe — Big Four / Grands cabinets",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Rejoindre un cabinet exigeant comme {{entreprise}} en tant que {{poste}} représente pour moi l'environnement idéal pour confronter ma rigueur financière à des enjeux clients variés et complexes.

Diplômée d'un double Master en Audit et Contrôle de Gestion et du Mastère Spécialisé de SKEMA Business School, j'ai déjà pratiqué la finance d'entreprise au plus près des comptes. Chez Amundi (Groupe Crédit Agricole), j'ai suivi pendant près de deux ans les clôtures mensuelles, trimestrielles et annuelles, les comptes de résultat et les provisions de 20 périmètres internationaux. Chez KBH Consulting, j'avais auparavant assuré le contrôle des écritures comptables, les rapprochements bancaires et le lettrage sous Sage.

Habituée aux volumes de données importants et aux délais serrés, je maîtrise Excel avancé (VBA), Power Query, Power BI, SQL et SAP FI/CO — des outils précieux pour fiabiliser les revues analytiques et les tests d'audit.

Rigoureuse, endurante et dotée d'un fort esprit d'équipe, je suis disponible immédiatement à {{ville}} et prête à m'investir pleinement dès la prochaine saison d'audit. Je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    47,
    "Auditrice externe Banque, Assurance & Asset Management (FSO)",
    "Objet : Candidature – {{poste}} (Secteur Financier) | {{entreprise}}",
    `Madame, Monsieur,

Mon expérience de près de deux ans chez Amundi (Groupe Crédit Agricole) m'a donné une connaissance directe des mécanismes comptables et financiers du secteur bancaire et de la gestion d'actifs. C'est cet atout que je souhaite mettre au service des équipes FSO de {{entreprise}} au poste de {{poste}}.

Au sein d'Amundi, j'ai piloté le suivi financier de 20 périmètres incluant 16 entités bancaires internationales : analyse du P&L, du PNB, des encours, de la collecte nette, des charges et des provisions lors des arrêtés périodiques. J'ai également fiabilisé les données de gestion et automatisé 6 fichiers de reporting sous Power Query.

Titulaire du Mastère Spécialisé Audit, Contrôle de gestion & SI de SKEMA BS, je maîtrise Excel (VBA), SAP FI/CO, SAP BusinessObjects, Power BI et SQL, et je travaille couramment en anglais.

Fiable, analytique et habituée aux standards élevés du secteur financier, je suis disponible immédiatement à {{ville}}. Je serais heureuse de vous rencontrer pour évoquer vos missions auprès de vos clients bancaires et financiers.

Je vous prie d'agréer, Madame, Monsieur, mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    48,
    "Auditrice externe Industrie, Services & Middle Market",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

La richesse de l'audit externe tient à la diversité des entreprises accompagnées et à la compréhension rapide de leurs modèles économiques. Votre poste de {{poste}} chez {{entreprise}} à {{ville}} correspond pleinement à l'exigence et à la variété que je recherche.

Au fil de mon parcours, j'ai travaillé aussi bien sur la comptabilité générale et auxiliaire sous Sage (KBH Consulting) que sur les coûts de production et prix de revient en milieu industriel (Triumph International) et sur les clôtures multi-entités (Amundi – Groupe Crédit Agricole, 20 périmètres).

Diplômée en Audit et Contrôle de gestion (ENCG / Clermont SB / SKEMA BS), je m'appuie sur Excel avancé (VBA), Power Query, Power BI et SAP FI/CO pour conduire des analyses rapides et sécuriser les contrôles de cycles comptables.

Proactive, curieuse et mobile (Permis B), j'apprécie le travail en équipe et le contact client. Disponible dès maintenant, je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    49,
    "Auditrice externe IT / Audit des SI & Data Analytics",
    "Objet : Candidature – {{poste}} (Audit SI & Data) – {{entreprise}}",
    `Madame, Monsieur,

Les missions d'audit financier reposent aujourd'hui largement sur la fiabilité des systèmes d'information et l'exploitation de la donnée. Diplômée du Mastère Spécialisé Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA BS, je souhaite rejoindre {{entreprise}} comme {{poste}}.

Chez Amundi (Groupe Crédit Agricole), j'ai contribué aux projets transverses SI Finance (fiabilisation des données, recettes fonctionnelles, harmonisation des procédures) et automatisé 6 fichiers de reporting via Power Query ainsi que 8 macros VBA regroupées en un seul outil.

Certifiée Microsoft Power Platform (PL-900) et à l'aise sur SQL, Power BI (DAX), Power Query, SAP FI/CO et Python/Pandas (notions), je sais analyser des journaux comptables volumineux et identifier rapidement les anomalies de paramétrage ou de flux.

Rigoureuse, logique et pédagogue face aux interlocuteurs clients, je suis disponible immédiatement à {{ville}}. Je serais ravie d'échanger avec vous sur vos missions d'audit SI et data.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    50,
    "Collaboratrice Audit légal & Commissariat aux comptes (CAC)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Certifier la régularité et la sincérité des comptes demande une solide base comptable, de la méthode et un réel sens de l'éthique. C'est avec cet engagement que je vous propose ma candidature au poste de {{poste}} au sein de {{entreprise}}.

Formée en Audit et Contrôle de gestion (double Master ENCG / Clermont SB et Mastère Spécialisé SKEMA BS), j'ai pratiqué la révision et le contrôle des écritures chez KBH Consulting (Sage, lettrage, rapprochements bancaires, TVA) avant d'exercer près de deux ans chez Amundi (Groupe Crédit Agricole) sur les clôtures mensuelles, trimestrielles et annuelles, les comptes de résultat et les provisions de 20 périmètres.

À l'aise sur Excel (VBA), Power Query, SAP FI/CO et Sage, je suis rapide dans l'exploitation des balances et des grands livres.

Sérieuse, organisée et dotée d'un bon relationnel client, je suis disponible immédiatement et mobile à {{ville}} comme dans toute la France. Je serais heureuse de vous rencontrer pour en discuter.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    51,
    "Auditrice externe Cabinet à taille humaine (Proximité & Autonomie)",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Intégrer un cabinet à taille humaine comme {{entreprise}} pour gagner rapidement en autonomie sur les dossiers et travailler au plus près des associés et des clients correspond tout à fait à mon projet professionnel.

Diplômée de SKEMA Business School en Audit, Contrôle de gestion et SI, j'apporte près de deux ans d'expérience chez Amundi (clôtures, P&L, provisions, analyse d'écarts sur 20 périmètres) ainsi que des expériences concrètes en comptabilité générale sous Sage (KBH Consulting) et en industrie (Triumph International).

Ma maîtrise d'Excel avancé (VBA), Power Query, Power BI et SAP FI/CO me permet d'être efficace dès les premiers dossiers, tant sur les contrôles de cycles que sur la préparation des notes de synthèse.

Impliquée, rigoureuse et agréable en équipe, je suis disponible immédiatement et titulaire du permis B. Je serais ravie d'échanger avec vous sur vos prochaines missions à {{ville}}.

Bien cordialement,

Nouhayla Chebaibi`,
  ),
  imported(
    52,
    "Auditrice externe Junior (Première saison d'audit / Diplômée Audit)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Diplômée d'un double Master en Audit et Contrôle de Gestion et du Mastère Spécialisé de SKEMA Business School, je souhaite rejoindre {{entreprise}} en tant que {{poste}} à {{ville}}.

Avant de m'orienter vers l'audit externe, j'ai consolidé ma compréhension de l'entreprise pendant près de deux ans chez Amundi (Groupe Crédit Agricole), en participant aux clôtures mensuelles, trimestrielles et annuelles, au suivi des provisions et à l'analyse des P&L sur 20 périmètres. J'ai également pratiqué la comptabilité générale sous Sage chez KBH Consulting.

Ce vécu côté entreprise me permet de comprendre vite les enjeux des clients audités et d'être immédiatement à l'aise avec les outils d'analyse (Excel/VBA, Power Query, SQL, SAP FI/CO).

Rigoureuse, dynamique et habituée aux périodes intenses, je suis disponible dès maintenant. Je serais très heureuse de vous rencontrer pour vous présenter ma motivation.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    53,
    "Auditrice externe & Conseil financier (Transaction / TS / Advisory)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Analyser la qualité des résultats, décortiquer la rentabilité, le BFR et les écarts de performance pour éclairer des opérations financières : c'est cette exigence analytique qui m'attire vers le poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai produit et analysé pendant près de deux ans les P&L, budgets, rolling forecasts et marges de 20 périmètres (dont 16 entités bancaires internationales), en réalisant de nombreuses analyses ad hoc pour le management. Ma maîtrise d'Excel avancé (VBA), Power Query, Power BI et SQL m'a permis d'automatiser 6 reportings et de fiabiliser des bases de données complexes.

Diplômée de SKEMA Business School en Contrôle de gestion, Audit & SI, je combine solidité comptable (KBH Consulting), sens du business (Triumph International, Amundi) et aisance en anglais professionnel.

Analytique, réactive et rigoureuse sous pression, je suis disponible immédiatement à {{ville}}. Je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    54,
    "Auditrice externe — Consolidation & Normes groupes internationaux",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Intervenir sur des groupes multi-entités et des liasses financières complexes exige une grande rigueur et une bonne lecture des enjeux internationaux. C'est ce qui motive ma candidature au poste de {{poste}} chez {{entreprise}}.

Lors de mon expérience chez Amundi (Groupe Crédit Agricole), j'ai suivi 20 périmètres dont 16 entités bancaires internationales, en participant aux clôtures périodiques, au suivi des provisions, à la fiabilisation des remontées financières et à l'analyse des écarts. Bilingue en français et courante en anglais professionnel, je suis à l'aise dans des environnements internationaux.

Titulaire du Mastère Spécialisé Audit, Contrôle de gestion & SI de SKEMA BS, j'utilise quotidiennement SAP FI/CO, Excel (VBA), Power Query et Power BI pour contrôler et croiser efficacement les données.

Méthodique, organisée et disponible immédiatement à {{ville}}, je serais heureuse de vous rencontrer pour échanger sur vos mandats groupes.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    55,
    "Auditrice externe — Expertise comptable & Révision (Mixte Audit / Compta)",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre offre de {{poste}} chez {{entreprise}} retient toute mon attention car elle allie la rigueur de l'audit légal à la proximité de la révision comptable et du conseil aux dirigeants.

J'ai déjà pratiqué la comptabilité générale et auxiliaire chez KBH Consulting sous Sage (saisie, contrôle d'écritures, lettrage, rapprochements bancaires, TVA, facturation), avant d'évoluer près de deux ans chez Amundi (Groupe Crédit Agricole) sur les clôtures mensuelles, trimestrielles et annuelles, les comptes de résultat et les provisions de 20 périmètres.

Diplômée en Audit et Contrôle de gestion (SKEMA BS / Clermont SB / ENCG), je maîtrise Excel avancé (VBA), Power Query, Sage et SAP FI/CO.

Rigoureuse, à l'écoute et soucieuse de la qualité du service client, je suis disponible immédiatement et mobile (Permis B). Je serais ravie d'échanger avec vous lors d'un entretien à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    56,
    "Auditrice externe — Secteur Public, Associations & Économie sociale",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Sécuriser la gestion financière d'acteurs d'intérêt général et accompagner la transparence de leurs comptes est une mission qui a du sens. Je vous soumets ma candidature pour le poste de {{poste}} au sein de {{entreprise}}.

Diplômée de SKEMA Business School en Audit, Contrôle de gestion & SI, j'ai développé ma rigueur financière chez Amundi (clôtures, P&L, provisions, fiabilisation de 20 périmètres) et chez KBH Consulting (contrôle comptable sous Sage). Parallèlement, mon engagement associatif — Présidente du club Proshare (20+ événements, 2 000+ participants) et Chef de projet du Forum des Entreprises de l'ENCG (budget de 15 k€) — m'a sensibilisée aux réalités de gestion du monde associatif.

À l'aise sur Excel (VBA), Power Query, Power BI et SAP FI/CO, je sais structurer des contrôles clairs et restituer mes analyses avec pédagogie.

Sérieuse, engagée et disponible immédiatement à {{ville}}, je serais heureuse de vous rencontrer pour en discuter.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    57,
    "Auditrice externe — Immobilier, Énergie & Infrastructures",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Les secteurs à forts enjeux d'actifs et de flux comme {{secteur}} exigent des auditeurs capables d'analyser finement les comptes, les provisions et les modèles de rentabilité. C'est ce défi qui m'attire au poste de {{poste}} chez {{entreprise}}.

Chez Amundi (Groupe Crédit Agricole), j'ai assuré pendant près de deux ans le suivi financier de 20 périmètres internationaux : clôtures, comptes de résultat, provisions, budgets et analyses d'écarts. Mes expériences antérieures chez Triumph International et KBH Consulting ont complété ma maîtrise des coûts et de la comptabilité générale.

Diplômée en Audit, Contrôle de gestion & SI (SKEMA BS), je m'appuie sur Excel avancé (VBA), Power Query, SQL, Power BI et SAP FI/CO pour mener des revues analytiques rapides et fiables.

Rigoureuse, adaptable et mobile (Permis B), je suis disponible dès maintenant à {{ville}}. Je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    58,
    "Auditrice externe — Cabinet de recrutement",
    "Objet : Candidature au poste de {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre annonce pour un poste de {{poste}} basé à {{ville}} correspond directement à mon parcours en audit, finance d'entreprise et systèmes d'information.

Titulaire d'un double Master en Audit et Contrôle de gestion et du Mastère Spécialisé de SKEMA Business School, j'ai acquis près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole) sur les clôtures, comptes de résultat, provisions et fiabilisation des données de 20 périmètres internationaux, après une expérience en comptabilité sous Sage chez KBH Consulting.

Opérationnelle sur Excel avancé (VBA), Power Query, Power BI, SQL, SAP FI/CO et Sage, je parle anglais à un niveau courant professionnel.

Rigoureuse, impliquée et disponible immédiatement (mobile France entière, Permis B), je serais ravie d'échanger avec vous sur l'adéquation de mon profil avec les attentes du cabinet que vous accompagnez.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    59,
    "Auditrice externe — Candidature spontanée Cabinet",
    "Objet : Candidature spontanée – Auditrice financière externe | {{entreprise}}",
    `Madame, Monsieur,

Souhaitant m'investir durablement en cabinet d'audit, je vous adresse ma candidature spontanée pour un poste de {{poste}} au sein de {{entreprise}} à {{ville}}.

Diplômée de SKEMA Business School (Mastère Spécialisé Audit, Contrôle de gestion & SI) et d'un double Master en Audit et Contrôle de gestion, j'ai exercé près de deux ans chez Amundi (Groupe Crédit Agricole) sur 20 périmètres internationaux : clôtures périodiques, P&L, provisions, fiabilisation des données et automatisation de 6 fichiers de reporting sous Power Query. J'ai également pratiqué la comptabilité générale sous Sage chez KBH Consulting.

Ma maîtrise d'Excel/VBA, SQL, Power BI et SAP FI/CO, combinée à mon anglais courant, me permet d'être rapidement opérationnelle sur vos missions.

Disponible immédiatement et mobile en France, je serais très heureuse de vous rencontrer si vos équipes recrutent prochainement.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    60,
    "External Financial Auditor (Version Anglaise complète)",
    "Subject: Application for {{poste}} – {{entreprise}}",
    `Dear Hiring Manager,

With a Double Master's in Audit and Management Control and a Specialized Master's from SKEMA Business School, I am eager to join {{entreprise}} in {{ville}} as an {{poste}}.

My nearly two years at Amundi (Crédit Agricole Group) gave me direct hands-on exposure to financial closings, P&L analysis, provisions tracking, and data reliability across 20 scopes, including 16 international banking entities. Previously, at KBH Consulting, I handled general and auxiliary accounting, bank reconciliations, and account matching on Sage.

Strong in data handling, I work daily with Excel (VBA), Power Query, Power BI, SQL, and SAP FI/CO, having automated 6 reporting workflows and unified 8 VBA macros into a single tool. Bilingual in French and fluent in English, I am thorough, resilient during peak periods, and immediately available across France.

I would be delighted to discuss how I can contribute to your audit engagements.

Kind regards,

Nouhayla Chebaibi`,
  ),
  imported(
    61,
    "Data Analyst Finance / BI (Power BI, SQL & Automatisation)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Transformer des données financières brutes en tableaux de bord fiables, rapides et directement utiles au management : c'est exactement la mission qui m'anime dans votre offre de {{poste}} chez {{entreprise}}.

Diplômée du Mastère Spécialisé Expert en Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA Business School, j'ai exercé près de deux ans chez Amundi (Groupe Crédit Agricole) sur 20 périmètres internationaux. Au-delà du pilotage financier, j'y ai automatisé 6 fichiers de reporting via Power Query et consolidé 8 macros VBA en une seule, générant plusieurs heures de gain mensuel pour l'équipe.

Certifiée Microsoft Power Platform (PL-900) et en cours de préparation sur Power BI (PL-300) et Excel Expert (MO-201), je maîtrise Power BI (Desktop, Service, DAX), Power Query, Power Pivot, SQL, SAP BusinessObjects, Qlik Sense, Power Automate Desktop et Python/Pandas (notions).

Analytique, rigoureuse et proactive, je sais autant dialoguer avec les métiers financiers que structurer proprement un modèle de données. Disponible immédiatement à {{ville}}, je serais ravie d'échanger avec vous lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    62,
    "Business Intelligence (BI) Analyst — Tableaux de bord & KPI",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Un bon tableau de bord ne se contente pas d'afficher des graphiques : il répond vite aux vraies questions des décideurs. C'est avec cette exigence métier que je postule au poste de {{poste}} au sein de {{entreprise}} à {{ville}}.

Chez Amundi (Groupe Crédit Agricole), j'ai conçu et maintenu des tableaux de bord de pilotage couvrant 20 périmètres (PNB, encours, collecte nette, charges, P&L, KPI), tout en accompagnant les opérationnels dans l'interprétation des résultats. Chez Triumph International, j'avais déjà développé des tableaux de bord de suivi de la performance industrielle.

Formée à la BI et aux SI à SKEMA BS, j'utilise Power BI (DAX, Service), Power Query, Power Pivot, SQL, Qlik Sense, SAP BusinessObjects et Excel (VBA) pour fiabiliser les flux de données et rendre les restitutions fluides.

Curieuse, structurée et pédagogue, je m'intègre vite dans des équipes orientées performance. Disponible dès maintenant, je serais heureuse de vous rencontrer pour évoquer vos projets BI.

Bien cordialement,

Nouhayla Chebaibi`,
  ),
  imported(
    63,
    "Data Analyst Reporting & Automatisation (Power Platform & VBA)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Réduire les tâches manuelles répétitives, fiabiliser les calculs et accélérer la mise à disposition des reportings : c'est un terrain sur lequel j'ai déjà obtenu des résultats concrets et que je souhaite poursuivre chez {{entreprise}} en tant que {{poste}}.

Pendant près de deux ans chez Amundi (Groupe Crédit Agricole), j'ai automatisé 6 fichiers de reporting mensuel grâce à Power Query et regroupé 8 macros VBA en un outil unique, faisant gagner plusieurs heures par mois tout en réduisant le risque d'erreur. J'ai également participé à des projets transverses SI Finance et à la formalisation des procédures.

Certifiée Microsoft Power Platform Fundamentals (PL-900) et formée à Microsoft 365 Copilot, je travaille avec Power Automate Desktop, Power Apps, Power BI (DAX), SQL et Excel avancé.

Proactive, méthodique et orientée solutions, je suis disponible immédiatement et mobile en France. Je serais ravie de discuter de vos chantiers d'automatisation à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    64,
    "Data Analyst Banque / Assurance / Fintech",
    "Objet : Candidature – {{poste}} ({{ville}})",
    `Madame, Monsieur,

Exploiter de grands volumes de données financières dans un cadre exigeant est un quotidien que je connais déjà. Après près de deux ans chez Amundi (Groupe Crédit Agricole), je vous propose ma candidature au poste de {{poste}} chez {{entreprise}}.

Sur 20 périmètres dont 16 entités bancaires internationales, j'ai fiabilisé les données de gestion, suivi les encours, la collecte nette, le PNB et les charges, et automatisé plusieurs chaînes de reporting sous Power Query et VBA.

Mon Mastère Spécialisé en Contrôle de gestion, Audit & SI (SKEMA BS) ainsi que ma pratique de Power BI (DAX), SQL, SAP BusinessObjects, SAP FI/CO et Python/Pandas (notions) me permettent de faire le lien entre la donnée brute et la lecture financière. Je parle également anglais à un niveau courant professionnel.

Rigoureuse, analytique et disponible immédiatement à {{ville}}, je serais heureuse d'échanger avec vous sur vos enjeux data dans le secteur financier.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations respectueuses.

Nouhayla Chebaibi`,
  ),
  imported(
    65,
    "Data Analyst Commercial / Retail & Performance",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Dans le secteur {{secteur}}, la qualité de l'analyse de données fait directement la différence sur le pilotage des ventes, des marges et de la rentabilité. Votre offre de {{poste}} chez {{entreprise}} correspond pleinement à ma double culture business et data.

Chez Amundi (Groupe Crédit Agricole), j'ai accompagné les équipes Retail sur 20 périmètres : suivi des revenus, analyse des écarts, études ad hoc de rentabilité et conception de tableaux de bord décisionnels. J'ai aussi développé des outils de suivi de KPI opérationnels chez Triumph International.

À l'aise sur Power BI (DAX), Power Query, SQL, Qlik Sense et Excel avancé (VBA), je transforme rapidement des bases hétérogènes en indicateurs lisibles pour les opérationnels.

Proactive, curieuse et rigoureuse, je suis disponible dès maintenant à {{ville}}. Je serais ravie de vous présenter mes réalisations lors d'un entretien.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    66,
    "Data Analyst Transformation Digitale, IA & Projets SI (AMOA)",
    "Objet : Candidature – {{poste}} | {{entreprise}}",
    `Madame, Monsieur,

Accompagner la transformation digitale d'une direction métier demande autant de compréhension fonctionnelle que de maîtrise technique. Titulaire du Mastère Spécialisé Contrôle de Gestion, Audit & Systèmes d'Information de SKEMA BS, je souhaite rejoindre {{entreprise}} au poste de {{poste}}.

Chez Amundi (Groupe Crédit Agricole), j'ai pris part aux projets transverses SI Finance : expression des besoins, fiabilisation des données, harmonisation des procédures et formation des nouveaux collaborateurs, en parallèle de l'automatisation de 6 reportings via Power Query et VBA.

Certifiée Microsoft Power Platform (PL-900) et formée à Microsoft 365 Copilot, je maîtrise Power BI, SQL, Power Automate Desktop, Power Apps, SAP FI/CO ainsi que les usages concrets de l'IA générative pour accélérer l'analyse et la documentation.

Pédagogue, structurée et adaptable, je suis disponible immédiatement à {{ville}}. Je serais heureuse d'échanger avec vous sur votre feuille de route digitale.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    67,
    "Data Analyst Junior / Confirmée (Forte courbe d'apprentissage)",
    "Objet : Candidature au poste de {{poste}} – {{entreprise}}",
    `Madame, Monsieur,

Diplômée de SKEMA Business School (Mastère Spécialisé Contrôle de gestion, Audit & SI) et riche de près de deux ans d'expérience chez Amundi (Groupe Crédit Agricole), je souhaite aujourd'hui mettre mes compétences en analyse de données au service de {{entreprise}} en tant que {{poste}}.

Chez Amundi, j'ai manipulé quotidiennement les données de 20 périmètres internationaux pour produire des analyses de performance, fiabiliser les bases et concevoir des tableaux de bord. J'y ai automatisé 6 fichiers de reporting sous Power Query et unifié 8 macros VBA, avec un gain de temps mesurable chaque mois.

Opérationnelle sur Power BI (DAX), Power Query, SQL, Excel avancé et certifiée Power Platform (PL-900), je prépare actuellement la certification Power BI Data Analyst Associate (PL-300) et développe ma pratique de Python/Pandas.

Curieuse, rigoureuse et autonome, je suis disponible immédiatement et mobile en France. Je serais ravie de vous rencontrer à {{ville}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    68,
    "Data Analyst — Cabinet de recrutement",
    "Objet : Candidature au poste de {{poste}} ({{ville}})",
    `Madame, Monsieur,

Votre annonce pour un poste de {{poste}} basé à {{ville}} correspond très précisément à mon profil hybride Finance, BI et Data.

Diplômée du Mastère Spécialisé Contrôle de Gestion, Audit & SI de SKEMA Business School, j'ai travaillé près de deux ans chez Amundi (Groupe Crédit Agricole) sur le pilotage et la fiabilisation de données de 20 périmètres internationaux. J'y ai automatisé 6 fichiers de reporting via Power Query, consolidé 8 macros VBA en une seule et conçu des tableaux de bord décisionnels.

Je maîtrise Power BI (Desktop, Service, DAX), Power Query, Power Pivot, SQL, SAP BusinessObjects, Qlik Sense, Excel/VBA et Power Platform (certifiée PL-900, PL-300 en préparation), avec un anglais courant professionnel.

Disponible immédiatement et mobile sur toute la France, je serais ravie d'échanger avec vous pour valider l'adéquation de mon profil avec les attentes de votre client dans le secteur {{secteur}}.

Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    69,
    "Data Analyst — Candidature spontanée",
    "Objet : Candidature spontanée – Data / BI Analyst Finance | {{entreprise}}",
    `Madame, Monsieur,

Attirée par les projets de {{entreprise}} dans le secteur {{secteur}}, je vous propose ma candidature spontanée pour un poste de {{poste}} au sein de vos équipes data ou finance à {{ville}}.

Diplômée de SKEMA Business School en Contrôle de gestion, Audit & Systèmes d'Information, j'ai passé près de deux ans chez Amundi (Groupe Crédit Agricole) à fiabiliser les données de 20 périmètres, concevoir des tableaux de bord et automatiser 6 fichiers de reporting via Power Query et VBA.

À l'aise sur Power BI (DAX), SQL, Power Query, Qlik Sense, SAP BusinessObjects, Power Automate et Python/Pandas (notions), je suis certifiée Power Platform (PL-900) et prépare actuellement la certification Power BI (PL-300).

Rigoureuse, proactive et disponible immédiatement, je serais très heureuse d'échanger avec vous si un besoin se présentait dans votre équipe.

Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.

Nouhayla Chebaibi`,
  ),
  imported(
    70,
    "Finance Data / BI Analyst (Version Anglaise complète)",
    "Subject: Application for {{poste}} – {{entreprise}}",
    `Dear Hiring Manager,

Combining a strong finance background with hands-on BI and automation skills, I am eager to join {{entreprise}} in {{ville}} as a {{poste}}.

Holding a Specialized Master's in Management Control, Audit & Information Systems from SKEMA Business School, I spent nearly two years at Amundi (Crédit Agricole Group) analyzing performance data across 20 scopes, including 16 international banking entities. Beyond building financial dashboards and ad hoc profitability analyses, I automated 6 reporting workflows using Power Query and consolidated 8 VBA macros into a single tool, saving several hours every month.

Microsoft Power Platform certified (PL-900) and currently preparing for Power BI Data Analyst Associate (PL-300), I work with Power BI (DAX, Service), SQL, Power Query, SAP BusinessObjects, Qlik Sense, Excel (VBA), and Python/Pandas (basics). Bilingual in French and fluent in English, I am immediately available and mobile across France.

I would welcome the chance to discuss how I can bring value to your data and finance teams.

Kind regards,

Nouhayla Chebaibi`,
  ),
];

export const NOUHAYLA_LETTER_MODELS: NouhaylaLetterModel[] = Array.from({ length: 70 }, (_, index) => {
  const id = index + 1;
  const found = IMPORTED_MODELS.find((item) => item.id === id);
  if (!found) return emptySlot(id);
  return found;
});

export function nouhaylaLetterById(id: number) {
  return NOUHAYLA_LETTER_MODELS.find((item) => item.id === id) || NOUHAYLA_LETTER_MODELS[0];
}

export function nouhaylaLibraryReady() {
  return NOUHAYLA_LETTER_MODELS.length === 70 && NOUHAYLA_LETTER_MODELS.every((item) => item.body.trim().length > 0);
}

export function nouhaylaImportedCount() {
  return NOUHAYLA_LETTER_MODELS.filter((item) => item.body.trim().length > 0).length;
}

export function modelsInFamily(family: NouhaylaLetterFamily, language?: NouhaylaLetterLang) {
  return NOUHAYLA_LETTER_MODELS.filter(
    (item) => item.family === family && (language ? item.language === language : true),
  );
}
