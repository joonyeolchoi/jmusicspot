import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useTheme } from '../../context/ThemeContext';

export function NavDrawer() {
  const { t } = useI18n();
  const { resetFilters } = useGigsFilter();
  const { isNavDrawerOpen, closeNavDrawer, openHome, openGuide, openAbout, openContact } =
    useOverlay();
  const { theme, toggleTheme } = useTheme();

  const handleGoHome = () => {
    openHome();
    resetFilters();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className={`nav-backdrop ${isNavDrawerOpen ? 'open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('menu')}
      aria-hidden={!isNavDrawerOpen}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeNavDrawer();
        }
      }}
    >
      <div className="nav-panel">
        <div className="nav-header">
          <div className="nav-title">
            <span aria-hidden="true">⛩️</span> <span>{t('menu')}</span>
          </div>
          <button
            type="button"
            className="btn-close-modal btn-close-modal-inline"
            aria-label="Close"
            onClick={closeNavDrawer}
          >
            ✕
          </button>
        </div>

        <ul className="nav-links">
          <li className="nav-item">
            <button type="button" className="nav-link" onClick={handleGoHome}>
              <span aria-hidden="true">🏠</span>
              <span>{t('navHome')}</span>
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className="nav-link" onClick={openGuide}>
              <span aria-hidden="true">📖</span>
              <span>{t('navGuide')}</span>
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className="nav-link" onClick={openAbout}>
              <span aria-hidden="true">🌸</span>
              <span>{t('navAbout')}</span>
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className="nav-link" onClick={openContact}>
              <span aria-hidden="true">✉️</span>
              <span>{t('navContact')}</span>
            </button>
          </li>
          <li className="nav-item">
            <button type="button" className="nav-link" onClick={toggleTheme}>
              <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
              <span>
                {t('themeToggleLabel')}:{' '}
                {theme === 'light' ? t('themeDark') : t('themeLight')}
              </span>
            </button>
          </li>
        </ul>

        <div className="nav-footer-info">
          <strong>JMusicSpot</strong>
          <br />
          日本の生きた音楽カルチャーと世界中のオーディエンスを繋ぐライブハウス・レーダー。
        </div>
      </div>
    </div>
  );
}
