import { cvDataToResume } from "./resume";
import type { ResumeData } from "./types";

export function demoLocalTestResume(): ResumeData {
  return cvDataToResume({
    name: "Camille Martin",
    prenom: "Camille",
    nom: "Martin",
    professional_title: "Analyste financier",
    email: "test.local@example.com",
    phone: "06 00 00 00 00",
    location: "Lyon, France",
    linkedin: "",
    photo: null,
    summary:
      "Profil fictif réservé aux essais locaux. Analyse de tableaux de bord, suivi budgétaire et préparation de reportings mensuels.",
    skills: ["Excel", "Power BI", "Reporting"],
    languages: ["Français : langue maternelle", "Anglais : niveau intermédiaire"],
    strengths: [],
    interests: [],
    certifications: [],
    education: [
      {
        degree: "Master Finance",
        institution: "Université Exemple",
        location: "Lyon",
        year: "2022",
      },
    ],
    experience: [
      {
        job_title: "Analyste financier",
        company: "Société Exemple",
        location: "Lyon",
        start_date: "janv. 2023",
        end_date: "déc. 2025",
        bullets: [
          "Préparation du reporting mensuel pour le suivi du budget.",
          "Contrôle des écarts entre prévision et réalisé.",
        ],
      },
    ],
    raw_text: "",
    layout: {
      template: "maxime-navy",
      color: "#1e3a5f",
      fontSize: 10.5,
      spacing: 1.4,
      sectionOrder: ["profil", "experiences", "formations", "competences", "certifications", "langues", "atouts", "centres_interet"],
      hiddenSections: [],
      extraBlocks: [],
      photoScale: 1,
      photoX: 50,
      photoY: 50,
    },
  });
}

export function demoAmineResume(): ResumeData {
  return cvDataToResume({
    name: "Amine Chebaibi",
    prenom: "Amine",
    nom: "Chebaibi",
    professional_title: "Contrôleur de gestion opérationnel",
    email: "aminechebaibi@gmail.com",
    phone: "+33 06 98 03 12 53",
    location: "Bagneux, 92220, France",
    linkedin: "",
    photo: null,
    summary:
      "Fort d'une expertise en analyse financière, prévisions budgétaires et optimisation des coûts, j'excelle dans la mise en œuvre de stratégies pour améliorer la performance et atteindre les objectifs fixés. J'ai conçu et déployé plusieurs outils de gestion et de pilotage, permettant une prise de décision éclairée et une meilleure maîtrise des opérations. Mon adaptabilité et ma capacité à collaborer efficacement garantissent une intégration rapide et une contribution immédiate à la réussite de l'entreprise.",
    skills: ["Excel", "SAP 770/PS", "Anaplan", "Power BI", "Power Query", "Cegid", "Microsoft Office"],
    languages: ["Français : langue maternelle", "Anglais : niveau avancé"],
    strengths: [],
    interests: [],
    certifications: [],
    education: [
      {
        degree: "Master Spécialisé, expert en Contrôle de gestion, Audit et Gestion des Systèmes d'information",
        institution: "SKEMA Business School Paris (formation en alternance)",
        location: "",
        year: "2021",
      },
      {
        degree: "Master 2 Finance des entreprises et Contrôle de gestion",
        institution: "IAE Toulon",
        location: "",
        year: "2020",
      },
    ],
    experience: [
      {
        job_title: "Contrôleur de gestion opérationnel",
        company: "Crédit Agricole GIP / Guyancourt",
        location: "Guyancourt",
        start_date: "janv. 2024",
        end_date: "janv. 2025",
        bullets: [
          "Élaboration du budget et des estimés (170 M€ de charges) avec un suivi précis des projections financières.",
          "Garantie de la clôture mensuelle avec analyse approfondie des écarts afin d'identifier les leviers d'amélioration.",
          "Animation et préparation de la revue financière trimestrielle pour présenter les résultats aux parties prenantes.",
          "Suivi détaillé de la main-d'œuvre et des écarts de taux pour assurer une gestion optimale des ressources.",
          "Analyse et suivi des KPI des projets (RUN + BUILD), avec mise en évidence des points critiques.",
          "Mise en place et amélioration continue des outils de pilotage pour maximiser la performance opérationnelle.",
        ],
      },
      {
        job_title: "Contrôleur financier",
        company: "Equans - Bouygues Energie et Services - Concept Maintenance",
        location: "Guyancourt / Le Mesnil-Amelot",
        start_date: "juin 2023",
        end_date: "déc. 2023",
        bullets: [
          "Suivi des dépenses liées aux projets de sûreté afin de garantir le respect des budgets alloués.",
          "Contrôle et suivi des frais généraux des trois entités ADS pour optimiser la gestion des coûts.",
          "Suivi détaillé de la main-d'œuvre et des écarts de taux pour anticiper les dérives budgétaires.",
          "Participation active aux clôtures mensuelles pour assurer l'exactitude des états financiers.",
          "Réalisation des prévisions d'activité et des frais généraux afin de fournir une vision claire des enjeux financiers.",
          "Gestion et administration des ventes pour garantir une facturation précise et dans les délais.",
          "Suivi de la trésorerie et du recouvrement des créances pour maintenir un flux de trésorerie équilibré.",
          "Mise en place et amélioration des outils de pilotage.",
        ],
      },
      {
        job_title: "Business Management Controller",
        company: "Valeo Systèmes de Contrôle Moteur + Confort du conducteur / SFL",
        location: "Sainte-Florine / Créteil",
        start_date: "janv. 2020",
        end_date: "mai 2023",
        bullets: [
          "Suivi des dépenses liées aux projets industriels et R&D de deux sites de production et trois centres de développement pour garantir une allocation optimale des ressources.",
          "Suivi des évolutions du coût de revient et des marges afin d'assurer une profitabilité constante.",
          "Analyse des écarts entre le réel et le prévisionnel.",
          "Participation aux revues de profitabilité pour identifier des opportunités d'amélioration des résultats financiers.",
          "Suivi du budget et du forecast ainsi que des KPI projet.",
          "Élaboration et administration des outils de pilotage pour automatiser les analyses financières.",
        ],
      },
    ],
    raw_text: "",
    layout: {
      template: "maxime-navy",
      color: "#1e3a5f",
      fontSize: 10.5,
      spacing: 1.4,
      sectionOrder: ["profil", "experiences", "formations", "competences", "certifications", "langues", "atouts", "centres_interet"],
      hiddenSections: [],
      extraBlocks: [],
      photoScale: 1,
      photoX: 50,
      photoY: 50,
    },
  });
}
