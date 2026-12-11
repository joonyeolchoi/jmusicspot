import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../context/I18nContext';

export function LanguageSelector() {
  const { lang, currentLanguage, languages, setLanguage } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div
      ref={wrapRef}
      className={`lang-selector-wrap ${isOpen ? 'open' : ''}`}
    >
      <button
        type="button"
        className="zen-btn lang-btn"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label={`${currentLanguage.shortCode} (${currentLanguage.name})`}
        title={currentLanguage.shortCode}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
      >
        <span aria-hidden="true">{currentLanguage.flag}</span>
        <span className="lang-code-text">{currentLanguage.shortCode}</span>
        <span className="lang-caret">▾</span>
      </button>

      <div className={`lang-dropdown ${isOpen ? 'open' : ''}`} role="menu">
        {languages.map((option) => (
          <button
            key={option.code}
            type="button"
            role="menuitem"
            aria-label={option.name}
            className={`lang-option ${option.code === lang ? 'active' : ''}`}
            onClick={() => {
              setLanguage(option.code);
              setIsOpen(false);
            }}
          >
            <span className="lang-flag" aria-hidden="true">
              {option.flag}
            </span>
            <span className="lang-option-code">{option.shortCode}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
