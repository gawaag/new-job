"use client";

import { FormEvent } from "react";
import { useSitePrefs } from "@/components/SitePrefs";
import { DATE_FILTERS, SEARCH_PRESETS, type DateFilter, type OfferSort } from "@/lib/job-search";
import type { SiteCopyKey } from "@/lib/site-i18n";
import type { SearchCriteria } from "@/lib/types";

const GROUPS: Array<{ id: string; key: SiteCopyKey }> = [
  { id: "Métier", key: "searchGroupJob" },
  { id: "Ville", key: "searchGroupCity" },
  { id: "Contrat", key: "searchGroupContract" },
  { id: "Combinaison", key: "searchGroupCombo" },
];

const DATE_KEYS: Record<DateFilter, SiteCopyKey> = {
  all: "searchDateAll",
  today: "searchDateToday",
  yesterday: "searchDateYesterday",
  week: "searchDateWeek",
  month: "searchDateMonth",
};

type SearchPanelProps = {
  criteria: SearchCriteria;
  dateFilter: DateFilter;
  offerSort: OfferSort;
  simplifiedOnly: boolean;
  launched: boolean;
  resultCount: number;
  totalCount: number;
  missingDateCount: number;
  onCriteriaChange: (next: SearchCriteria) => void;
  onDateFilterChange: (next: DateFilter) => void;
  onOfferSortChange: (next: OfferSort) => void;
  onSimplifiedOnlyChange: (next: boolean) => void;
  onLaunch: (next: SearchCriteria) => void;
  onReset: () => void;
  canLaunchLive: boolean;
};

export function SearchPanel({
  criteria,
  dateFilter,
  offerSort,
  simplifiedOnly,
  launched,
  resultCount,
  totalCount,
  missingDateCount,
  onCriteriaChange,
  onDateFilterChange,
  onOfferSortChange,
  onSimplifiedOnlyChange,
  onLaunch,
  onReset,
  canLaunchLive,
}: SearchPanelProps) {
  const { t, lang } = useSitePrefs();

  function update<K extends keyof SearchCriteria>(key: K, value: SearchCriteria[K]) {
    onCriteriaChange({ ...criteria, [key]: value });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLaunch({ ...criteria, posted: dateFilter });
  }

  return (
    <div className="stack search-panel">
      <article className="card stack">
        <h2>{t("searchPresets")}</h2>
        <p className="muted">{t("searchPresetsLead")}</p>
        {GROUPS.map((group) => (
          <div key={group.id} className="stack">
            <p className="preset-group">{t(group.key)}</p>
            <div className="preset-grid">
              {SEARCH_PRESETS.filter((preset) => preset.group === group.id).map((preset) => (
                <button
                  key={preset.id}
                  className="preset-chip"
                  type="button"
                  onClick={() => onLaunch({ ...preset.criteria, posted: dateFilter })}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </article>

      <form className="card stack" onSubmit={onSubmit}>
        <h2>{canLaunchLive ? t("searchLaunchTitle") : t("searchFilterTitle")}</h2>
        <p className="muted">{canLaunchLive ? t("searchLaunchLead") : t("searchFilterLead")}</p>
        {!canLaunchLive ? <p className="muted">{t("searchOwnerOnly")}</p> : null}
        <div className="search-fields">
          <label>
            {t("searchWhat")}
            <input
              name="what"
              placeholder={t("searchWhatPh")}
              value={criteria.what}
              onChange={(event) => update("what", event.target.value)}
            />
          </label>
          <label>
            {t("searchCity")}
            <input name="city" placeholder="Paris" value={criteria.city} onChange={(event) => update("city", event.target.value)} />
          </label>
          <label>
            {t("searchCountry")}
            <input name="country" value={criteria.country} onChange={(event) => update("country", event.target.value)} />
          </label>
          <label>
            {t("searchContract")}
            <select name="contract" value={criteria.contract} onChange={(event) => update("contract", event.target.value)}>
              <option value="">{t("searchAll")}</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="interim">{lang === "en" ? "Temporary" : "Intérim"}</option>
              <option value="stage">{lang === "en" ? "Internship" : "Stage"}</option>
              <option value="alternance">{lang === "en" ? "Apprenticeship" : "Alternance"}</option>
            </select>
          </label>
        </div>
        <div className="stack">
          <p className="preset-group">{t("searchDate")}</p>
          <p className="muted">{t("searchDateLead")}</p>
          <div className="filter-row" role="group" aria-label={t("searchDateAria")}>
            {DATE_FILTERS.map((item) => (
              <button
                key={item.id}
                className={`filter-chip ${dateFilter === item.id ? "active" : ""}`}
                type="button"
                onClick={() => onDateFilterChange(item.id)}
              >
                {t(DATE_KEYS[item.id])}
              </button>
            ))}
          </div>
          {dateFilter !== "all" && missingDateCount > 0 ? (
            <p className="muted">{t("jobsNoDate")}</p>
          ) : null}
        </div>
        <div className="stack">
          <p className="preset-group">{t("searchSort")}</p>
          <p className="muted">{t("searchSortLead")}</p>
          <div className="filter-row" role="group" aria-label={t("searchSortAria")}>
            <button
              className={`filter-chip ${offerSort === "newest" ? "active" : ""}`}
              type="button"
              onClick={() => onOfferSortChange("newest")}
            >
              {t("searchSortNewest")}
            </button>
            <button
              className={`filter-chip ${offerSort === "oldest" ? "active" : ""}`}
              type="button"
              onClick={() => onOfferSortChange("oldest")}
            >
              {t("searchSortOldest")}
            </button>
          </div>
        </div>
        <div className="stack">
          <label className="inline jobs-safety-toggle">
            <input
              type="checkbox"
              checked={simplifiedOnly}
              onChange={(event) => onSimplifiedOnlyChange(event.target.checked)}
            />
            {t("searchSimplifiedOnly")}
          </label>
          <p className="muted">{t("searchSimplifiedLead")}</p>
        </div>
        <div className="toolbar search-actions">
          <button className="btn search-launch" type="submit">
            {canLaunchLive ? t("searchLaunch") : t("searchFilter")}
          </button>
          <button className="btn secondary" type="button" onClick={onReset}>
            {t("searchShowAll")}
          </button>
        </div>
        <p className="muted">
          {launched
            ? `${resultCount} ${t("navJobs").toLowerCase()}`
            : `${resultCount} ${t("navJobs").toLowerCase()}`}
          {totalCount ? ` / ${totalCount}` : ""}.
        </p>
      </form>
    </div>
  );
}
