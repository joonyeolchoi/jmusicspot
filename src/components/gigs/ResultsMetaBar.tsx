import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import type { LocationStatus } from '../../types/gig';
import type { TranslationKey } from '../../types/i18n';

const LOCATION_UI: Record<
  LocationStatus,
  { icon: string; labelKey: TranslationKey; active: boolean }
> = {
  idle: { icon: '📍', labelKey: 'getLocationBtn', active: false },
  loading: { icon: '⏳', labelKey: 'locationLoading', active: false },
  active: { icon: '✓', labelKey: 'locationActive', active: true },
  fallback: { icon: '🗼', labelKey: 'locationFallback', active: true },
};

export function ResultsMetaBar() {
  const { t } = useI18n();
  const {
    filters,
    displayedGigs,
    locationStatus,
    setSort,
    sortByDistance,
    requestUserLocation,
  } = useGigsFilter();

  const locMeta = LOCATION_UI[locationStatus];

  return (
    <div className="results-meta">
      <div className="results-count">
        <span
          className={`results-type-badge ${
            filters.isSearchExecuted ? 'search-mode' : ''
          }`}
        >
          {filters.isSearchExecuted
            ? t('searchResultBadge')
            : t('recommendedBadge')}
        </span>
        <span>
          {filters.isSearchExecuted
            ? t('searchResultCountLabel')
            : t('recommendedCountLabel')}{' '}
          <strong>{displayedGigs.length}</strong>
          {t('unitCount')}
        </span>
      </div>

      <div className="sort-group">
        <button
          type="button"
          className={`sort-btn ${filters.sort === 'date' ? 'active' : ''}`}
          onClick={() => setSort('date')}
        >
          {t('sortDate')}
        </button>
        <button
          type="button"
          className={`sort-btn ${filters.sort === 'price' ? 'active' : ''}`}
          onClick={() => setSort('price')}
        >
          {t('sortPrice')}
        </button>
        <button
          type="button"
          className={`sort-btn ${filters.sort === 'distance' ? 'active' : ''}`}
          onClick={sortByDistance}
        >
          {t('sortDistance')}
        </button>
        <button
          type="button"
          className={`location-btn ${locMeta.active ? 'active' : ''}`}
          onClick={() => requestUserLocation(true)}
        >
          <span aria-hidden="true">{locMeta.icon}</span>
          <span>{t(locMeta.labelKey)}</span>
        </button>
      </div>
    </div>
  );
}
