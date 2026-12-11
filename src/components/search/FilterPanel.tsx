import { useMemo } from 'react';
import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import type { AreaCode, GenreFilter } from '../../types/gig';
import { formatDateSlash, MAX_SEARCHABLE_PAST_DAYS } from '../../utils/date';
import { ActiveFilterChips } from './ActiveFilterChips';

export function FilterPanel() {
  const { t } = useI18n();
  const {
    filters,
    setKeywordInput,
    submitSearch,
    clearKeyword,
    setArea,
    setGenre,
    setDate,
    clearDate,
    resetFilters,
  } = useGigsFilter();

  const todayDisplay = useMemo(() => formatDateSlash(new Date()), []);

  const dateLimitNotice = t('dateLimitNoticeTemplate')
    .replace('{date}', todayDisplay)
    .replace('{days}', String(MAX_SEARCHABLE_PAST_DAYS));

  const dateErrorMessage =
    filters.dateError === 'invalid_format'
      ? t('dateInvalidFormat')
      : filters.dateError === 'too_old'
        ? t('dateTooOldErrorTemplate')
            .replace('{date}', todayDisplay)
            .replace('{days}', String(MAX_SEARCHABLE_PAST_DAYS))
        : null;

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitSearch();
  };

  return (
    <section className="filter-section">
      <div className="container">
        <div className="search-date-notice" role="note">
          <span className="search-date-notice-icon" aria-hidden="true">
            📢
          </span>
          <span className="search-date-notice-text">{dateLimitNotice}</span>
        </div>

        <form
          className="filter-box jmusic-search-container"
          onSubmit={handleFormSubmit}
        >
          {/* 1. Search Bar Row */}
          <div className="search-bar-row">
            <div className="search-input-wrap">
              <span className="search-icon" aria-hidden="true">
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </span>
              <input
                type="text"
                className="search-input jmusic-search-input"
                value={filters.keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                placeholder={t('searchPlaceholder')}
                aria-label={t('searchPlaceholder')}
              />
              {filters.keywordInput.trim() !== '' ? (
                <button
                  type="button"
                  className="btn-clear-input"
                  aria-label="Clear search keyword"
                  onClick={clearKeyword}
                >
                  ✕
                </button>
              ) : null}
            </div>

            <button
              type="submit"
              className="search-submit-btn jmusic-submit-btn"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span>{t('searchBtn')}</span>
            </button>
          </div>

          {/* 2. Dropdowns & Date Text Box */}
          <div className="filter-controls-row">
            <div className="filter-group">
              <label className="filter-label" htmlFor="areaSelect">
                <span className="filter-label-icon" aria-hidden="true">
                  📍
                </span>
                <span>{t('areaLabel')}</span>
              </label>
              <select
                id="areaSelect"
                className="filter-select"
                value={filters.area}
                onChange={(e) => setArea(e.target.value as AreaCode)}
              >
                <option value="all">{t('allAreas')}</option>
                <option value="shibuya">{t('shibuya')}</option>
                <option value="shimokitazawa">{t('shimokitazawa')}</option>
                <option value="shinjuku">{t('shinjuku')}</option>
                <option value="koenji">{t('koenji')}</option>
                <option value="roppongi">{t('roppongi')}</option>
                <option value="kansai">{t('kansai')}</option>
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label" htmlFor="genreSelect">
                <span className="filter-label-icon" aria-hidden="true">
                  🎵
                </span>
                <span>{t('genreLabel')}</span>
              </label>
              <select
                id="genreSelect"
                className="filter-select"
                value={filters.genre}
                onChange={(e) => setGenre(e.target.value as GenreFilter)}
              >
                <option value="all">{t('allGenres')}</option>
                <option value="Rock">J-Rock / Punk</option>
                <option value="City Pop">City Pop / Neo Soul</option>
                <option value="Indie">Indie / Alternative</option>
                <option value="Acoustic">Acoustic / Folk</option>
                <option value="Jazz">Jazz / Crossover</option>
              </select>
            </div>

            <div className="filter-group filter-group-date">
              <label className="filter-label" htmlFor="dateInput">
                <span className="filter-label-icon" aria-hidden="true">
                  📅
                </span>
                <span>{t('dateLabel')}</span>
              </label>
              <div className="date-input-wrap">
                <input
                  type="text"
                  id="dateInput"
                  inputMode="numeric"
                  maxLength={10}
                  className={`filter-input-date ${
                    dateErrorMessage ? 'is-error' : ''
                  }`}
                  placeholder={t('datePlaceholder')}
                  aria-label={t('dateLabel')}
                  aria-invalid={Boolean(dateErrorMessage)}
                  value={filters.dateInput}
                  onChange={(e) => setDate(e.target.value)}
                />
                {filters.dateInput !== '' ? (
                  <button
                    type="button"
                    className="btn-clear-date"
                    aria-label="Clear date"
                    onClick={clearDate}
                  >
                    ✕
                  </button>
                ) : null}
              </div>
              {dateErrorMessage ? (
                <p className="date-input-error" role="alert">
                  {dateErrorMessage}
                </p>
              ) : null}
            </div>

            <div className="filter-group filter-group-reset">
              <span
                className="filter-label filter-label-empty"
                aria-hidden="true"
              >
                &nbsp;
              </span>
              <button
                type="button"
                className="btn-filter-reset"
                onClick={resetFilters}
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.19" />
                </svg>
                <span>{t('filterReset')}</span>
              </button>
            </div>
          </div>

          {/* 3. Active Filter Chips */}
          <ActiveFilterChips />
        </form>
      </div>
    </section>
  );
}
