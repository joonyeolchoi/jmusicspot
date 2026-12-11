import { useMemo, useState } from 'react';
import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useSavedGigs } from '../../context/SavedGigsContext';
import { getEstimatedEndTime } from '../../utils/time';
import { ModalBackdrop } from '../common/ModalBackdrop';

export function GigDetailModal() {
  const { t } = useI18n();
  const { allGigsWithDistance } = useGigsFilter();
  const { activeModal, closeModal } = useOverlay();
  const { isSaved, toggleSave } = useSavedGigs();
  const [failedPosterKey, setFailedPosterKey] = useState<string | null>(null);

  const gigId = activeModal?.type === 'detail' ? activeModal.gigId : null;
  const gig = useMemo(
    () =>
      gigId
        ? allGigsWithDistance.find((item) => item.id === gigId) ?? null
        : null,
    [allGigsWithDistance, gigId],
  );

  const isOpen = Boolean(gig);
  const saved = gig ? isSaved(gig.id) : false;
  const estimatedEnd = gig ? getEstimatedEndTime(gig.startTime) : '';
  const distInfo =
    gig && gig.distanceKm != null
      ? ` (約 ${gig.distanceKm.toFixed(1)} km)`
      : '';
  const mapUrl = gig
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${gig.address} ${gig.venue}`,
      )}`
    : '#';

  const posterKey = gig?.poster ? `${gig.id}:${gig.poster}` : null;
  const showPoster = Boolean(gig?.poster) && posterKey !== failedPosterKey;

  const statusText =
    gig?.status === 'soldout'
      ? t('statusSoldout')
      : gig?.status === 'few'
        ? t('statusFew')
        : t('statusAvailable');

  return (
    <ModalBackdrop
      isOpen={isOpen}
      onClose={closeModal}
      ariaLabel={gig?.title ?? 'Gig detail'}
    >
      {gig ? (
        <>
          <div className="modal-top">
            <button
              type="button"
              className="btn-close-modal"
              title="Close"
              aria-label="Close"
              onClick={closeModal}
            >
              ✕
            </button>
            <div className="modal-eyebrow">
              📍 {gig.areaName} • {gig.venue}
              {distInfo}
            </div>
            <h2 className="modal-title">{gig.title}</h2>
            <div className="modal-datetime">
              <span>
                📅 {gig.date} ({gig.day})
              </span>
              <span className="modal-datetime-sep">•</span>
              <span>
                OPEN {gig.openTime} / START <strong>{gig.startTime}</strong>
              </span>
              {estimatedEnd ? (
                <span className="modal-est-end-badge">
                  ⏰ ~{estimatedEnd} ({t('estEnd')})
                </span>
              ) : null}
            </div>
          </div>

          <div className="modal-body">
            {showPoster && gig.poster ? (
              <div className="modal-poster-wrap">
                <img
                  src={gig.poster}
                  alt={gig.title}
                  className="modal-poster-img"
                  onError={() => setFailedPosterKey(posterKey)}
                />
                <span className="card-poster-genre">{gig.genre}</span>
              </div>
            ) : null}

            <div className="info-panel">
              <div className="info-panel-title">👥 {t('cardArtist')}</div>
              <div className="info-panel-artists">{gig.artists.join(' / ')}</div>
            </div>

            <div className="info-panel">
              <div className="info-panel-title">🎫 {t('cardTicket')}</div>
              <div className="info-panel-price">
                {t('cardAdv')} {gig.advPrice} / {t('cardDoor')} {gig.doorPrice}{' '}
                [{statusText}]
              </div>
            </div>

            <div className="info-panel">
              <div className="info-panel-title">{t('modalTitleDesc')}</div>
              <p className="info-panel-text">{gig.description}</p>
            </div>

            <div className="info-panel accent-vermilion">
              <div className="info-panel-title note-title">
                {t('modalTitleNote')}
              </div>
              <p className="info-panel-text">{gig.venueNote}</p>
            </div>

            <div className="info-panel">
              <div className="info-panel-title">{t('modalTitleAccess')}</div>
              <div className="info-panel-meta-row">
                <strong>{t('modalAddressLabel')}:</strong> {gig.address}
              </div>
              <div className="info-panel-meta-access">
                <strong>{t('modalAccessLabel')}:</strong> {gig.access}
              </div>
              <div className="info-panel-meta-capacity">
                <strong>{t('modalCapacityLabel')}:</strong> {gig.capacity}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="zen-btn"
            >
              <span>{t('modalMapBtn')}</span>
            </a>
            <button
              type="button"
              className="zen-btn vermilion"
              onClick={() => toggleSave(gig.id)}
            >
              <span>{saved ? t('modalRemoveBtn') : t('modalSaveBtn')}</span>
            </button>
          </div>
        </>
      ) : null}
    </ModalBackdrop>
  );
}
