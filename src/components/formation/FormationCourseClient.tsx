"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { FormationCrumbs, FormationNav } from "@/components/formation/FormationNav";
import {
  activityDone,
  activityHref,
  courseActivities,
  courseHref,
  courseProgress,
  findCourse,
  nextActivity,
} from "@/lib/formation-courses";
import { useFormationState } from "@/lib/use-formation-state";

export function FormationCourseClient() {
  const params = useSearchParams();
  const courseId = params.get("id") || "";
  const { ready, state } = useFormationState();
  const course = useMemo(() => findCourse(courseId, state.videos), [courseId, state.videos]);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  if (!ready) return <p className="muted">Chargement…</p>;
  if (!course) {
    return (
      <article className="card stack">
        <h2>Cours introuvable</h2>
        <Link href="/formation/">Retour aux cours</Link>
      </article>
    );
  }

  const progress = courseProgress(course, state);
  const next = nextActivity(course, state);
  const activities = courseActivities(course);

  return (
    <div className="lh-formation stack">
      <FormationNav />
      <FormationCrumbs items={[{ href: "/formation/", label: "Cours" }, { label: course.title }]} />
      <div className="lh-course-hero">
        <div>
          <h1>{course.title}</h1>
          <p className="muted">
            {course.chapters.length} chapitres · {activities.length} activités
          </p>
        </div>
      </div>
      <div className="lh-course-layout">
        <div className="stack">
          <div className={`lh-thumb lh-thumb-lg lh-thumb-${course.id}`}>
            <span>{course.title.slice(0, 2).toUpperCase()}</span>
          </div>
          <div className="card">
            <p className="muted">Progression</p>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
            </div>
            <p>
              {progress.done} / {progress.total} activités · {progress.percent}%
            </p>
          </div>
          <p>{course.description}</p>
          <section className="card">
            <h2>Ce que vous allez apprendre</h2>
            <ul className="offer-list">
              {course.learnings.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2>Leçons du cours</h2>
            <div className="lh-outline">
              {course.chapters.map((chapter, index) => {
                const expanded = open[chapter.id] ?? index === 0;
                const done = chapter.activities.filter((activity) => activityDone(state, activity)).length;
                return (
                  <div key={chapter.id}>
                    <button
                      type="button"
                      className="lh-chapter"
                      aria-expanded={expanded}
                      onClick={() => setOpen((prev) => ({ ...prev, [chapter.id]: !expanded }))}
                    >
                      <span className={`lh-chapter-num${done === chapter.activities.length && chapter.activities.length ? " done" : ""}`}>
                        {done === chapter.activities.length && chapter.activities.length ? "✓" : index + 1}
                      </span>
                      <span>
                        <strong>{chapter.title}</strong>
                        <span className="muted">
                          {done} / {chapter.activities.length} terminées
                        </span>
                      </span>
                    </button>
                    {expanded ? (
                      <ul>
                        {chapter.activities.map((activity) => (
                          <li key={activity.id}>
                            <Link href={activityHref(course.id, activity.id)}>
                              <span className={activityDone(state, activity) ? "lh-dot done" : "lh-dot"} />
                              <span>{activity.title}</span>
                              <span className="muted">{activity.kind === "youtube" ? "Vidéo" : "Lien"}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        <aside className="card stack">
          <h2>{progress.done ? "Continuer" : "Commencer"}</h2>
          <p className="muted">La progression reste dans ce navigateur. Aucun serveur de cours n&apos;est appelé.</p>
          {next ? (
            <Link className="btn" href={activityHref(course.id, next.id)}>
              {progress.done ? "Revoir" : progress.percent ? "Continuer" : "Commencer"}
            </Link>
          ) : (
            <p>Ajoutez d&apos;abord une vidéo YouTube depuis la page Cours.</p>
          )}
          <Link className="btn secondary" href="/formation/parcours/">
            Voir le parcours
          </Link>
          <Link href={courseHref(course.id)}>Rester sur ce cours</Link>
        </aside>
      </div>
    </div>
  );
}
