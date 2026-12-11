import { useEffect, useMemo, useRef, useState } from 'react';
import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import type { GenreFilter } from '../../types/gig';
import {
  formatDateAutoSlash,
  formatDateSlash,
  MAX_SEARCHABLE_PAST_DAYS,
} from '../../utils/date';
import { ActiveFilterChips } from './ActiveFilterChips';
import { DatePickerCalendar } from './DatePickerCalendar';

export function FilterPanel() {
  const { t } = useI18n();
  const {
    filters,
    prefectureOptions,
    cityWardOptions,
    neighborhoodOptions,
    setKeywordInput,
    submitSearch,
    clearKeyword,
    setPrefecture,
    setCityWard,
    setNeighborhood,
    setGenre,
    setDate,
    clearDate,
    resetFilters,
  } = useGigsFilter();

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const dateGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCalendarOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dateGroupRef.current &&
        !dateGroupRef.current.contains(event.target as Node)
      ) {
        setIsCalendarOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCalendarOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCalendarOpen]);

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
    setIsCalendarOpen(false);
    submitSearch();
  };

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDateAutoSlash(e.target.value, filters.dateInput);
    setDate(formatted);
  };

  const handleCalendarSelect = (slashDate: string) => {
    setDate(slashDate);
    setIsCalendarOpen(false);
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
          </div>

          {/* 2. 3-Level Region Cascade + Genre & Date */}
          <div className="filter-region-section">
            <div className="filter-label">
              <span className="filter-label-icon" aria-hidden="true">
                📍
              </span>
              <span>{t('areaLabel')}</span>
            </div>
            <div className="region-cascade-row">
              <div className="region-select-col">
                <label className="region-sub-label" htmlFor="prefectureSelect">
                  {t('prefectureLabel')}
                </label>
                <select
                  id="prefectureSelect"
                  className="filter-select"
                  value={filters.prefecture}
                  onChange={(e) => setPrefecture(e.target.value)}
                >
                  <option value="all">{t('allOption')}</option>
                  {prefectureOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="region-select-col">
                <label className="region-sub-label" htmlFor="cityWardSelect">
                  {t('cityWardLabel')}
                </label>
                <select
                  id="cityWardSelect"
                  className="filter-select"
                  value={filters.cityWard}
                  onChange={(e) => setCityWard(e.target.value)}
                >
                  <option value="all">{t('allOption')}</option>
                  {cityWardOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="region-select-col">
                <label className="region-sub-label" htmlFor="neighborhoodSelect">
                  {t('neighborhoodLabel')}
                </label>
                <select
                  id="neighborhoodSelect"
                  className="filter-select"
                  value={filters.neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                >
                  <option value="all">{t('allOption')}</option>
                  {neighborhoodOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="filter-controls-row filter-controls-two-col">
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

            <div
              ref={dateGroupRef}
              className="filter-group filter-group-date"
            >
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
                  autoComplete="off"
                  className={`filter-input-date ${
                    dateErrorMessage ? 'is-error' : ''
                  }`}
                  placeholder={t('datePlaceholder')}
                  aria-label={t('dateLabel')}
                  aria-invalid={Boolean(dateErrorMessage)}
                  aria-expanded={isCalendarOpen}
                  value={filters.dateInput}
                  onFocus={() => setIsCalendarOpen(true)}
                  onClick={() => setIsCalendarOpen(true)}
                  onChange={handleDateInputChange}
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
                <button
                  type="button"
                  className="btn-open-calendar"
                  aria-label="Toggle calendar"
                  aria-expanded={isCalendarOpen}
                  onClick={() => setIsCalendarOpen((prev) => !prev)}
                >
                  📅
                </button>
              </div>

              {isCalendarOpen ? (
                <DatePickerCalendar
                  selectedIsoDate={filters.date}
                  onSelectDate={handleCalendarSelect}
                />
              ) : null}

              {dateErrorMessage ? (
                <p className="date-input-error" role="alert">
                  {dateErrorMessage}
                </p>
              ) : null}
            </div>
          </div>

          {/* 3. Active Filter Chips */}
          <ActiveFilterChips />

          {/* 4. Reset above Search at the very bottom of search block */}
          <div className="search-actions-stack">
            <button
              type="button"
              className="btn-filter-reset"
              onClick={() => {
                setIsCalendarOpen(false);
                resetFilters();
              }}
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
        </form>
      </div>
    </section>
  );
}
