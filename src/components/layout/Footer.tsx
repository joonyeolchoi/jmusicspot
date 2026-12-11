import { useI18n } from '../../context/I18nContext';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer>
      <div className="container">
        <p className="footer-main">{t('footerText')}</p>
        <p className="footer-sub">{t('footerSub')}</p>
      </div>
    </footer>
  );
}
