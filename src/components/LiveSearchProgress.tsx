"use client";

import { useSitePrefs } from "@/components/SitePrefs";
import type { LiveSearchStatus } from "@/lib/live-search-client";

export function LiveSearchProgress({
  localApp,
  workerReady,
  status,
  notice,
}: {
  localApp: boolean;
  workerReady: boolean;
  status: LiveSearchStatus | null;
  notice: string;
}) {
  const { t } = useSitePrefs();
  if (!localApp) {
    return (
      <article className="card stack">
        <h2>{t("searchLiveTitle")}</h2>
        <p className="muted">{t("searchLiveHosted")}</p>
      </article>
    );
  }

  return (
    <article className="card stack">
      <h2>{t("searchLiveTitle")}</h2>
      {!workerReady ? (
        <p className="muted">{t("searchLiveWorker")}</p>
      ) : null}
      {notice ? <p className="muted">{notice}</p> : null}
      {status ? (
        <>
          <p>{status.message}</p>
          {status.site ? <p className="muted">Site en cours : {status.site}</p> : null}
          {status.delaySeconds ? <p className="muted">Pause polie : {status.delaySeconds} secondes.</p> : null}
          <p className="muted">
            {status.newOffers} nouvelle{status.newOffers > 1 ? "s" : ""} offre{status.newOffers > 1 ? "s" : ""} ·{" "}
            {status.totalOffers} offre{status.totalOffers > 1 ? "s" : ""} publiée{status.totalOffers > 1 ? "s" : ""}
          </p>
          <ul>
            {status.sources.map((source) => (
              <li key={source.id}>
                <strong>{source.label}</strong>
                {" — "}
                {source.state === "paste-only"
                  ? "coller à la main"
                  : source.state === "reading"
                    ? "lecture en cours"
                    : source.state === "done"
                      ? "lu"
                      : source.state === "blocked"
                        ? "bloqué"
                        : source.state === "error"
                          ? "erreur"
                          : "en attente"}
                {source.detail ? `. ${source.detail}` : ""}
                {source.newOffers ? ` ${source.newOffers} nouvelle${source.newOffers > 1 ? "s" : ""}.` : ""}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">
          En local, Lancer la recherche lit les pages publiques, site par site, avec une pause entre chaque page.
        </p>
      )}
    </article>
  );
}
