import { useI18n } from '../../context/I18nContext';

export function HeroSection() {
  const { t } = useI18n();

  return (
    <section className="hero-section">
      <div className="container hero-inner">
        <div className="hero-left">
          <div className="hero-badge">
            <span>{t('heroBadge')}</span>
          </div>
          <h1 className="hero-title">
            <span>{t('heroTitlePrefix')}</span>
            <span className="highlight">{t('heroTitleHighlight')}</span>
            <span>{t('heroTitleSuffix')}</span>
          </h1>
        </div>
        <p className="hero-desc">{t('heroDesc')}</p>
      </div>
    </section>
  );
}
