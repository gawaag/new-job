import {
  FORMATION_CATEGORIES,
  FORMATION_RESOURCES,
  type FormationCategory,
  type FormationResource,
} from "./formation-resources";
import type { CustomYoutubeItem, FormationState } from "./formation-store";
import { resourceProgress } from "./formation-store";

export type FormationActivityKind = "resource" | "youtube";

export type FormationActivity = {
  id: string;
  courseId: string;
  chapterId: string;
  title: string;
  kind: FormationActivityKind;
  summary: string;
  source: string;
  level: string;
  language: string;
  url: string;
  videoId?: string;
};

export type FormationChapter = {
  id: string;
  title: string;
  description: string;
  activities: FormationActivity[];
};

export type FormationCourse = {
  id: string;
  title: string;
  description: string;
  category: string;
  learnings: string[];
  chapters: FormationChapter[];
};

const COURSE_META: Record<
  FormationCategory,
  { id: string; title: string; description: string; learnings: string[] }
> = {
  Audit: {
    id: "audit",
    title: "Audit",
    description: "Politique d'audit, commissaire aux comptes et circularisation, à partir de cours officiels.",
    learnings: [
      "Planifier une politique d'audit",
      "Comprendre l'audit légal",
      "Utiliser la circularisation des tiers",
    ],
  },
  "Contrôle de gestion": {
    id: "controle-de-gestion",
    title: "Contrôle de gestion",
    description: "Reporting, budgets et bases comptables utiles au contrôle de gestion.",
    learnings: ["Lire un reporting", "Construire un budget", "Relier comptabilité et pilotage"],
  },
  SAP: {
    id: "sap",
    title: "SAP",
    description: "Parcours SAP Learning pour la finance et le controlling.",
    learnings: ["Découvrir la finance SAP", "Lire les coûts et la rentabilité", "Suivre un cours SAP Learning"],
  },
  Anaplan: {
    id: "anaplan",
    title: "Anaplan",
    description: "Academy Anaplan : formations, parcours et catalogue officiel.",
    learnings: ["Trouver l'Academy", "Repérer un parcours", "Préparer une certification"],
  },
  Excel: {
    id: "excel",
    title: "Excel",
    description: "Formules, tableaux croisés et bases Excel pour le reporting.",
    learnings: ["Écrire des formules", "Créer un TCD", "Structurer un fichier de suivi"],
  },
  "Power BI": {
    id: "power-bi",
    title: "Power BI",
    description: "Parcours Microsoft Learn et cours pour construire un tableau de bord.",
    learnings: ["Préparer les données", "Créer un rapport", "Partager un tableau de bord"],
  },
  "Power Query": {
    id: "power-query",
    title: "Power Query",
    description: "Nettoyer, transformer et charger des données avec Power Query.",
    learnings: ["Ouvrir l'éditeur Power Query", "Nettoyer une table", "Automatiser une requête"],
  },
};

function slugSource(source: string) {
  return source
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resourceActivity(courseId: string, chapterId: string, resource: FormationResource): FormationActivity {
  return {
    id: resource.id,
    courseId,
    chapterId,
    title: resource.title,
    kind: "resource",
    summary: resource.summary,
    source: resource.source,
    level: resource.level,
    language: resource.language,
    url: resource.url,
  };
}

export function buildCatalogCourses(): FormationCourse[] {
  return FORMATION_CATEGORIES.map((category) => {
    const meta = COURSE_META[category];
    const resources = FORMATION_RESOURCES.filter((item) => item.category === category);
    const bySource = new Map<string, FormationResource[]>();
    for (const resource of resources) {
      const list = bySource.get(resource.source) || [];
      list.push(resource);
      bySource.set(resource.source, list);
    }
    const chapters: FormationChapter[] = [...bySource.entries()].map(([source, items]) => {
      const chapterId = `${meta.id}-${slugSource(source)}`;
      return {
        id: chapterId,
        title: source,
        description: `Ressources ${source} pour ${meta.title}.`,
        activities: items.map((item) => resourceActivity(meta.id, chapterId, item)),
      };
    });
    return {
      id: meta.id,
      title: meta.title,
      description: meta.description,
      category,
      learnings: meta.learnings,
      chapters,
    };
  });
}

export function buildYoutubeCourse(videos: CustomYoutubeItem[]): FormationCourse {
  return {
    id: "videos",
    title: "Mes vidéos YouTube",
    description: "Vidéos que vous avez ajoutées. La lecture passe par youtube-nocookie.com.",
    category: "YouTube",
    learnings: ["Ajouter un lien YouTube", "Suivre une vidéo", "Noter ce que vous retenez"],
    chapters: [
      {
        id: "videos-ajoutees",
        title: "Vidéos ajoutées",
        description: "Uniquement des liens YouTube. Les autres sites sont refusés.",
        activities: videos.map((video) => ({
          id: video.id,
          courseId: "videos",
          chapterId: "videos-ajoutees",
          title: video.title,
          kind: "youtube" as const,
          summary: "Vidéo YouTube ajoutée par vous.",
          source: "YouTube",
          level: "Personnel",
          language: "Selon la vidéo",
          url: video.url,
          videoId: video.videoId,
        })),
      },
    ],
  };
}

export function allCourses(videos: CustomYoutubeItem[] = []): FormationCourse[] {
  return [...buildCatalogCourses(), buildYoutubeCourse(videos)];
}

export function findCourse(courseId: string, videos: CustomYoutubeItem[] = []) {
  return allCourses(videos).find((course) => course.id === courseId) || null;
}

export function courseActivities(course: FormationCourse) {
  return course.chapters.flatMap((chapter) => chapter.activities);
}

export function findActivity(course: FormationCourse, activityId: string) {
  return courseActivities(course).find((activity) => activity.id === activityId) || null;
}

export function activityDone(state: FormationState, activity: FormationActivity) {
  if (activity.kind === "youtube") {
    return Boolean(state.videos.find((item) => item.id === activity.id)?.done);
  }
  return resourceProgress(state, activity.id).done;
}

export function activityNotes(state: FormationState, activity: FormationActivity) {
  if (activity.kind === "youtube") {
    return state.videos.find((item) => item.id === activity.id)?.notes || "";
  }
  return resourceProgress(state, activity.id).notes;
}

export function courseProgress(course: FormationCourse, state: FormationState) {
  const activities = courseActivities(course);
  const done = activities.filter((activity) => activityDone(state, activity)).length;
  const total = activities.length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export function nextActivity(course: FormationCourse, state: FormationState) {
  return courseActivities(course).find((activity) => !activityDone(state, activity)) || courseActivities(course)[0] || null;
}

export function courseHref(courseId: string) {
  return `/formation/cours/?id=${encodeURIComponent(courseId)}`;
}

export function activityHref(courseId: string, activityId: string) {
  return `/formation/activite/?cours=${encodeURIComponent(courseId)}&id=${encodeURIComponent(activityId)}`;
}

export function courseIdForCategory(category: FormationCategory) {
  return COURSE_META[category].id;
}

export function searchCourses(courses: FormationCourse[], query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return courses;
  return courses.filter((course) => {
    const hay = [
      course.title,
      course.description,
      course.category,
      ...course.chapters.map((chapter) => chapter.title),
      ...courseActivities(course).map((activity) => activity.title),
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(needle);
  });
}
