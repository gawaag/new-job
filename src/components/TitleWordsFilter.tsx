"use client";

import { useSitePrefs } from "@/components/SitePrefs";

type TitleWordsFilterProps = {
  enabled: boolean;
  wordsText: string;
  hiddenCount: number;
  onEnabledChange: (next: boolean) => void;
  onWordsTextChange: (next: string) => void;
};

export function TitleWordsFilter({
  enabled,
  wordsText,
  hiddenCount,
  onEnabledChange,
  onWordsTextChange,
}: TitleWordsFilterProps) {
  const { t } = useSitePrefs();

  return (
    <div className="stack jobs-title-filter">
      <label className="inline jobs-safety-toggle">
        <input type="checkbox" checked={enabled} onChange={(event) => onEnabledChange(event.target.checked)} />
        {t("jobsExcludeTitles")}
      </label>
      <label className="stack">
        <span>{t("jobsExcludeTitlesWords")}</span>
        <input
          value={wordsText}
          onChange={(event) => onWordsTextChange(event.target.value)}
          placeholder={t("jobsExcludeTitlesPh")}
        />
        <span className="muted">{t("jobsExcludeTitlesHelp")}</span>
      </label>
      {enabled ? (
        <p className="muted">
          {hiddenCount} {hiddenCount > 1 ? t("jobsTitleHiddenMany") : t("jobsTitleHiddenOne")}
        </p>
      ) : null}
    </div>
  );
}
