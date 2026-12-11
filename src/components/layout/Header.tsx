import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';
import { useOverlay } from '../../context/OverlayContext';
import { useSavedGigs } from '../../context/SavedGigsContext';
import { useTheme } from '../../context/ThemeContext';
import { LanguageSelector } from './LanguageSelector';

export function Header() {
  const { t } = useI18n();
  const { savedCount } = useSavedGigs();
  const { resetFilters } = useGigsFilter();
  const { openHome, openSavedDrawer, openNavDrawer } = useOverlay();
  const { theme, toggleTheme } = useTheme();

  const handleGoHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    openHome();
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
            className="zen-btn theme-toggle-btn"
            title={t('themeToggleLabel')}
            aria-label={t('themeToggleLabel')}
            aria-pressed={theme === 'dark'}
            onClick={toggleTheme}
          >
            <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
            <span className="zen-btn-label">
              {theme === 'light' ? t('themeDark') : t('themeLight')}
            </span>
          </button>

          <button
            type="button"
            className="zen-btn mylist-btn"
            title={t('myList')}
            aria-label={`${t('myList')} (${savedCount})`}
            onClick={openSavedDrawer}
          >
            <span aria-hidden="true">📑</span>
            <span className="zen-btn-label">{t('myList')}</span>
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
