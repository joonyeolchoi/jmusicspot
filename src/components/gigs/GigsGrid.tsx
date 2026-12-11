import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useSavedGigs } from '../../context/SavedGigsContext';
import { GigCard } from './GigCard';

export function GigsGrid() {
  const { t } = useI18n();
  const { displayedGigs, resetFilters } = useGigsFilter();
  const { isSaved, toggleSave } = useSavedGigs();
  const { openGigDetail } = useOverlay();

  if (displayedGigs.length === 0) {
    return (
      <div className="gigs-grid">
        <div className="empty-results-card">
          <div className="empty-results-icon" aria-hidden="true">
            🌸
          </div>
          <h3 className="empty-results-title">{t('noResultsTitle')}</h3>
          <p className="empty-results-desc">{t('noResultsDesc')}</p>
          <button
            type="button"
            className="zen-btn vermilion zen-btn-center"
            onClick={resetFilters}
          >
            {t('noResultsBtn')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="gigs-grid">
      {displayedGigs.map((gig) => (
        <GigCard
          key={gig.id}
          gig={gig}
          isSaved={isSaved(gig.id)}
          onOpenDetail={openGigDetail}
          onToggleSave={toggleSave}
        />
      ))}
    </div>
  );
}
