import { useI18n } from '../../context/I18nContext';

export function GuideSection() {
  const { t, guides } = useI18n();

  return (
    <section className="guide-section">
      <div className="container">
        <div className="guide-head">
          <h2 className="guide-head-title">{t('guideSectionTitle')}</h2>
          <p className="guide-head-sub">{t('guideSectionSub')}</p>
        </div>
        <div className="guide-grid">
          {guides.map((item) => (
            <div key={item.title} className="guide-item-card">
              <div className="guide-icon" aria-hidden="true">
                {item.icon}
              </div>
              <h4 className="guide-title">{item.title}</h4>
              <p className="guide-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
