"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FormationDatasets } from "@/components/formation/FormationDatasets";
import { FormationNav } from "@/components/formation/FormationNav";
import { FormationYoutubeForm } from "@/components/formation/FormationYoutubeForm";
import { useSitePrefs } from "@/components/SitePrefs";
import {
  activityHref,
  allCourses,
  courseHref,
  courseIdForCategory,
  courseProgress,
  nextActivity,
  searchCourses,
} from "@/lib/formation-courses";
import { FORMATION_RESOURCES } from "@/lib/formation-resources";
import { resourceProgress } from "@/lib/formation-store";
import { useFormationState } from "@/lib/use-formation-state";

export function FormationClient() {
  const { t } = useSitePrefs();
  const { ready, accountName, state, updateResource, updateVideo, addYoutube, removeVideo } = useFormationState();
  const [query, setQuery] = useState("");
  const courses = useMemo(() => searchCourses(allCourses(state.videos), query), [query, state.videos]);

  if (!ready) return <p className="muted">{t("loading")}</p>;

  return (
    <div className="lh-formation stack">
      <FormationNav />
      <p className="muted">
        {accountName
          ? `${t("trainingProgressAccount")} ${accountName}, ${t("trainingInBrowser")}`
          : t("trainingProgressGuest")}
      </p>

      <section className="stack">
        <div className="lh-catalog-head">
          <h2>{t("trainingCourses")}</h2>
          <label className="lh-search">
            <span className="sr-only">{t("trainingSearch")}</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("trainingSearch")}
            />
          </label>
        </div>
        {query ? (
          <p className="muted">
            {courses.length} cours pour « {query} »
          </p>
        ) : null}
        <div className="lh-course-grid">
          {courses.map((course) => {
            const progress = courseProgress(course, state);
            const next = nextActivity(course, state);
            return (
              <article className="lh-course-card" key={course.id}>
                <Link className={`lh-thumb lh-thumb-${course.id}`} href={courseHref(course.id)}>
                  <span>{course.title.slice(0, 2).toUpperCase()}</span>
                  <span className="lh-thumb-badge">{progress.percent}%</span>
                </Link>
                <div className="lh-course-body">
                  <Link href={courseHref(course.id)}>
                    <strong>{course.title}</strong>
                  </Link>
                  <p>{course.description}</p>
                  <div className="progress-track" aria-hidden="true">
                    <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
                  </div>
                  <p className="muted">
                    {progress.done} / {progress.total} {t("trainingActivities")}
                  </p>
                  <div className="toolbar">
                    <Link className="btn" href={next ? activityHref(course.id, next.id) : courseHref(course.id)}>
                      {progress.done ? t("trainingContinue") : t("trainingStart")}
                    </Link>
                    <Link className="btn secondary" href={courseHref(course.id)}>
                      {t("trainingSeeCourse")}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
          <article className="lh-course-card">
            <Link className="lh-thumb lh-thumb-datasets" href="/formation/bibliotheque/">
              <span>CSV</span>
            </Link>
            <div className="lh-course-body">
              <Link href="/formation/bibliotheque/">
                <strong>{t("trainingDataTitle")}</strong>
              </Link>
              <p>{t("trainingDataBody")}</p>
              <div className="toolbar">
                <Link className="btn" href="/formation/bibliotheque/">
                  {t("trainingOpen")}
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="stack">
        <h2>{t("trainingLibrary")}</h2>
        <p className="muted">{t("trainingLibraryLead")}</p>
        <div className="formation-grid">
          {FORMATION_RESOURCES.map((resource) => {
            const progress = resourceProgress(state, resource.id);
            const courseId = courseIdForCategory(resource.category);
            return (
              <article className="card formation-card" key={resource.id}>
                <p className="chip-row">
                  <span className="chip">{resource.category}</span>
                  <span className="chip">{resource.level}</span>
                  <span className="chip">{resource.language}</span>
                </p>
                <h3>{resource.title}</h3>
                <p className="muted">{resource.source}</p>
                <p>{resource.summary}</p>
                <div className="toolbar">
                  <a className="btn" href={resource.url} target="_blank" rel="noreferrer">
                    {t("trainingOpen")}
                  </a>
                  <Link className="btn secondary" href={activityHref(courseId, resource.id)}>
                    {t("trainingSeeLesson")}
                  </Link>
                </div>
                <label className="inline">
                  <input
                    type="checkbox"
                    checked={progress.done}
                    onChange={(event) => updateResource(resource.id, { done: event.target.checked })}
                  />
                  {t("trainingDone")}
                </label>
                <label>
                  {t("trainingNotes")}
                  <textarea
                    rows={3}
                    value={progress.notes}
                    onChange={(event) => updateResource(resource.id, { notes: event.target.value })}
                    placeholder={t("trainingNotesPh")}
                  />
                </label>
              </article>
            );
          })}
        </div>
      </section>

      <FormationYoutubeForm videos={state.videos} onAdd={addYoutube} onRemove={removeVideo} onUpdate={updateVideo} />
      <FormationDatasets />
    </div>
  );
}
