import { memo } from 'react';
import { useI18n } from '../../context/I18nContext';
import type { GigWithDistance } from '../../types/gig';
import { formatDistanceKm } from '../../utils/geo';
import { getEstimatedEndTime } from '../../utils/time';

interface GigCardProps {
  gig: GigWithDistance;
  isSaved: boolean;
  onOpenDetail: (gigId: string) => void;
  onToggleSave: (gigId: string) => void;
}

export const GigCard = memo(function GigCard({
  gig,
  isSaved,
  onOpenDetail,
  onToggleSave,
}: GigCardProps) {
  const { t } = useI18n();
  const estimatedEnd = getEstimatedEndTime(gig.startTime);

  const statusBadge =
    gig.status === 'soldout' ? (
      <span className="card-status-badge soldout">
        {t('statusSoldout') || gig.statusText}
      </span>
    ) : gig.status === 'few' ? (
      <span className="card-status-badge few">
        {t('statusFew') || gig.statusText}
      </span>
    ) : (
      <span className="card-status-badge available">
        {t('statusAvailable') || gig.statusText}
      </span>
    );

  return (
    <article className="wa-card compact-card">
      <div className="card-inner">
        {/* 1. Date, Status Badges & Top-Right Save Button */}
        <div className="card-top-bar">
          <div className="card-top-meta">
            <div className="date-main-group">
              <span className="date-calendar-icon" aria-hidden="true">
                📅
              </span>
              <span className="date-string">{gig.date}</span>
              <span className="date-day-pill">({gig.day})</span>
              {gig.distanceKm != null ? (
                <span className="card-distance-badge" title="Distance">
                  📍 {formatDistanceKm(gig.distanceKm)} km
                </span>
              ) : null}
            </div>
            <div className="date-badge-group">
              {gig.recommended ? (
                <span className="card-recommend-badge">
                  {t('cardRecommendBadge')}
                </span>
              ) : null}
              {statusBadge}
            </div>
          </div>

          <button
            type="button"
            className={`btn-bookmark btn-bookmark-top ${isSaved ? 'saved' : ''}`}
            title={t('myList')}
            aria-pressed={isSaved}
            onClick={() => onToggleSave(gig.id)}
          >
            <span className="bookmark-star" aria-hidden="true">
              {isSaved ? '★' : '☆'}
            </span>
            <span>{isSaved ? t('saved') : t('save')}</span>
          </button>
        </div>

        {/* 2. Title */}
        <h3
          className="card-priority-title card-priority-title-clickable"
          title={gig.title}
          onClick={() => onOpenDetail(gig.id)}
        >
          {gig.title}
        </h3>

        {/* 3. Artists */}
        <div className="card-priority-artists">
          <span className="meta-section-label">{t('cardArtist')}</span>
          <div className="artists-chip-list">
            {gig.artists.map((artist, index) => (
              <span
                key={artist}
                className={`artist-chip ${index === 0 ? 'headliner' : ''}`}
              >
                {artist}
              </span>
            ))}
          </div>
        </div>

        {/* 4. Venue, Area & Genre */}
        <div className="card-priority-venue">
          <div className="venue-main">
            <span className="venue-icon" aria-hidden="true">
              📍
            </span>
            <strong className="venue-name">{gig.venue}</strong>
          </div>
          <div className="venue-sub">
            <span className="venue-area-pill">{gig.areaName}</span>
            <span className="venue-genre-pill">{gig.genre}</span>
          </div>
        </div>

        {/* 5. Time */}
        <div className="card-priority-time">
          <span className="time-icon" aria-hidden="true">
            🕒
          </span>
          <span className="time-main">
            OPEN <strong>{gig.openTime}</strong> / START{' '}
            <strong>{gig.startTime}</strong>
          </span>
          {estimatedEnd ? (
            <span className="card-est-end" title={t('estEnd')}>
              (~{estimatedEnd} {t('estEnd')})
            </span>
          ) : null}
        </div>

        {/* 6. Price */}
        <div className="card-priority-price">
          <span className="meta-section-label">{t('cardTicket')}</span>
          <div className="price-info">
            <span className="price-adv">
              {t('cardAdv')} <strong className="price-val">{gig.advPrice}</strong>
            </span>
            {gig.doorPrice ? (
              <span className="price-door">
                ({t('cardDoor')} {gig.doorPrice})
              </span>
            ) : null}
          </div>
        </div>

        {/* Actions */}
        <div className="card-actions">
          <button
            type="button"
            className="btn-detail"
            onClick={() => onOpenDetail(gig.id)}
          >
            <span>{t('cardDetailBtn')}</span>
            <span className="btn-detail-arrow" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    </article>
  );
});
