"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { FormationCrumbs, FormationNav } from "@/components/formation/FormationNav";
import {
  activityDone,
  activityHref,
  activityNotes,
  courseActivities,
  courseHref,
  findActivity,
  findCourse,
} from "@/lib/formation-courses";
import { useFormationState } from "@/lib/use-formation-state";
import { youtubeNocookieEmbedUrl } from "@/lib/youtube";

export function FormationActivityClient() {
  const params = useSearchParams();
  const courseId = params.get("cours") || "";
  const activityId = params.get("id") || "";
  const { ready, state, updateResource, updateVideo } = useFormationState();
  const course = useMemo(() => findCourse(courseId, state.videos), [courseId, state.videos]);
  const activity = course ? findActivity(course, activityId) : null;

  if (!ready) return <p className="muted">Chargement…</p>;
  if (!course || !activity) {
    return (
      <article className="card stack">
        <h2>Leçon introuvable</h2>
        <Link href="/formation/">Retour aux cours</Link>
      </article>
    );
  }

  const current = activity;
  const activities = courseActivities(course);
  const index = activities.findIndex((item) => item.id === current.id);
  const prev = index > 0 ? activities[index - 1] : null;
  const next = index < activities.length - 1 ? activities[index + 1] : null;
  const done = activityDone(state, current);
  const notes = activityNotes(state, current);

  function setDone(value: boolean) {
    if (current.kind === "youtube") updateVideo(current.id, { done: value });
    else updateResource(current.id, { done: value });
  }

  function setNotes(value: string) {
    if (current.kind === "youtube") updateVideo(current.id, { notes: value });
    else updateResource(current.id, { notes: value });
  }

  return (
    <div className="lh-formation stack">
      <FormationNav />
      <FormationCrumbs
        items={[
          { href: "/formation/", label: "Cours" },
          { href: courseHref(course.id), label: course.title },
          { label: current.title },
        ]}
      />
      <div className="lh-activity-layout">
        <aside className="lh-outline card">
          <p className="eyebrow">{course.title}</p>
          {course.chapters.map((chapter) => (
            <div key={chapter.id}>
              <p className="lh-outline-chapter">{chapter.title}</p>
              <ul>
                {chapter.activities.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={activityHref(course.id, item.id)}
                      aria-current={item.id === current.id ? "page" : undefined}
                      className={item.id === current.id ? "current" : ""}
                    >
                      <span className={activityDone(state, item) ? "lh-dot done" : "lh-dot"} />
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
        <article className="card stack">
          <p className="chip-row">
            <span className="chip">{current.source}</span>
            <span className="chip">{current.level}</span>
            <span className="chip">{current.language}</span>
          </p>
          <h1>{current.title}</h1>
          <p>{current.summary}</p>
          {current.kind === "youtube" && current.videoId ? (
            <div className="youtube-embed">
              <iframe
                src={youtubeNocookieEmbedUrl(current.videoId)}
                title={current.title}
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <p className="muted">Cette leçon ouvre le site ou le cours officiel. Rien n&apos;est hébergé ici.</p>
          )}
          <div className="toolbar">
            <a className="btn" href={current.url} target="_blank" rel="noreferrer">
              Ouvrir
            </a>
            <button className={done ? "btn secondary" : "btn"} type="button" onClick={() => setDone(!done)}>
              {done ? "Terminé" : "Marquer comme terminé"}
            </button>
          </div>
          <label className="inline">
            <input type="checkbox" checked={done} onChange={(event) => setDone(event.target.checked)} />
            Vu / Terminé
          </label>
          <label>
            Notes personnelles
            <textarea rows={5} value={notes} onChange={(event) => setNotes(event.target.value)} />
          </label>
          <div className="toolbar">
            {prev ? (
              <Link className="btn secondary" href={activityHref(course.id, prev.id)}>
                Leçon précédente
              </Link>
            ) : null}
            {next ? (
              <Link className="btn" href={activityHref(course.id, next.id)}>
                Leçon suivante
              </Link>
            ) : (
              <Link className="btn" href={courseHref(course.id)}>
                Retour au cours
              </Link>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
