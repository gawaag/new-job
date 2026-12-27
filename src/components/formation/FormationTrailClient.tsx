"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FormationNav } from "@/components/formation/FormationNav";
import { activityHref, allCourses, courseHref, courseProgress, nextActivity } from "@/lib/formation-courses";
import { useFormationState } from "@/lib/use-formation-state";

export function FormationTrailClient() {
  const { ready, state } = useFormationState();
  const [tab, setTab] = useState<"encours" | "termines" | "tous">("tous");
  const courses = useMemo(() => allCourses(state.videos), [state.videos]);

  if (!ready) return <p className="muted">Chargement…</p>;

  const visible = courses.filter((course) => {
    const progress = courseProgress(course, state);
    if (tab === "termines") return progress.total > 0 && progress.done === progress.total;
    if (tab === "encours") return progress.done > 0 && progress.done < progress.total;
    return true;
  });

  return (
    <div className="lh-formation stack">
      <FormationNav />
      <h1>Parcours</h1>
      <p className="lead">Vos cours et votre avancement, enregistrés dans ce navigateur.</p>
      <div className="filter-row">
        <button className={`filter-chip${tab === "encours" ? " active" : ""}`} type="button" onClick={() => setTab("encours")}>
          En cours
        </button>
        <button className={`filter-chip${tab === "termines" ? " active" : ""}`} type="button" onClick={() => setTab("termines")}>
          Terminés
        </button>
        <button className={`filter-chip${tab === "tous" ? " active" : ""}`} type="button" onClick={() => setTab("tous")}>
          Tous
        </button>
      </div>
      <div className="stack">
        {visible.map((course) => {
          const progress = courseProgress(course, state);
          const next = nextActivity(course, state);
          return (
            <article className="card lh-trail-row" key={course.id}>
              <div>
                <h2>
                  <Link href={courseHref(course.id)}>{course.title}</Link>
                </h2>
                <p className="muted">
                  {progress.done} / {progress.total} activités · {progress.percent}%
                </p>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
                </div>
              </div>
              <div className="toolbar">
                {next ? (
                  <Link className="btn" href={activityHref(course.id, next.id)}>
                    {progress.done ? "Continuer" : "Commencer"}
                  </Link>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
