import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useSavedGigs } from '../../context/SavedGigsContext';
import { LanguageSelector } from './LanguageSelector';

export function Header() {
  const { t } = useI18n();
  const { savedCount } = useSavedGigs();
  const { resetFilters } = useGigsFilter();
  const { openSavedDrawer, openNavDrawer } = useOverlay();

  const handleGoHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header>
      <div className="container header-inner">
        <a href="#top" className="brand-wrap" onClick={handleGoHome}>
          <div className="brand-logo-badge">音</div>
          <div className="brand-titles">
            <div className="brand-logo-text">JMusicSpot</div>
            <span className="brand-sub">{t('brandSub')}</span>
          </div>
        </a>

        <div className="header-actions">
          <button
            type="button"
            className="zen-btn"
            title={t('myList')}
            onClick={openSavedDrawer}
          >
            <span aria-hidden="true">📑</span>
            <span>{t('myList')}</span>
            <span className="saved-count-badge">{savedCount}</span>
          </button>

          <LanguageSelector />

          <button
            type="button"
            className="hamburger-btn"
            aria-label={t('menu')}
            title={t('menu')}
            onClick={openNavDrawer}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>
      </div>
    </header>
  );
}
