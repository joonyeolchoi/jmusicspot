import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useSavedGigs } from '../../context/SavedGigsContext';
import { getEstimatedEndTime } from '../../utils/time';

export function SavedGigsDrawer() {
  const { t } = useI18n();
  const { savedGigs, removeSaved } = useSavedGigs();
  const { isSavedDrawerOpen, closeSavedDrawer, openGigDetail } = useOverlay();

  return (
    <div
      className={`drawer-backdrop ${isSavedDrawerOpen ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('drawerTitle')}
      aria-hidden={!isSavedDrawerOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeSavedDrawer();
        }
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <h3 className="drawer-title">{t('drawerTitle')}</h3>
          <button
            type="button"
            className="btn-close-modal btn-close-modal-inline"
            aria-label="Close"
            onClick={closeSavedDrawer}
          >
            ✕
          </button>
        </div>

        <div className="drawer-list">
          {savedGigs.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-icon" aria-hidden="true">
                📑
              </div>
              {t('drawerEmpty')}
            </div>
          ) : (
            savedGigs.map((gig) => {
              const estimatedEnd = getEstimatedEndTime(gig.startTime);
              return (
                <div key={gig.id} className="drawer-gig-card">
                  <div className="drawer-gig-meta">
                    <span>
                      {gig.date} ({gig.day})
                    </span>
                    <span>{gig.areaName}</span>
                  </div>
                  <div
                    className="drawer-gig-title"
                    onClick={() => {
                      closeSavedDrawer();
                      openGigDetail(gig.id);
                    }}
                  >
                    {gig.title}
                  </div>
                  <div className="drawer-gig-venue">📍 {gig.venue}</div>
                  <div className="drawer-gig-footer">
                    <span className="drawer-gig-time">
                      START {gig.startTime}
                      {estimatedEnd ? (
                        <span className="drawer-gig-est">
                          {' '}
                          (~{estimatedEnd} {t('estEnd')})
                        </span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      className="zen-btn drawer-delete-btn"
                      onClick={() => removeSaved(gig.id)}
                    >
                      {t('drawerDelete')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
