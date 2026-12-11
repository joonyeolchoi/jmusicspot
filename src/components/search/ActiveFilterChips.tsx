import { useGigsFilter } from '../../context/GigsFilterContext';
import { useI18n } from '../../context/I18nContext';

export function ActiveFilterChips() {
  const { t } = useI18n();
  const { activeChips, removeChip, resetFilters } = useGigsFilter();

  if (activeChips.length === 0) {
    return null;
  }

  return (
    <div className="active-filter-chips-wrap">
      <span className="chips-label">{t('activeFiltersLabel')}</span>
      <div className="chips-list">
        {activeChips.map((chip) => (
          <div key={chip.type} className="active-chip">
            <span className="chip-icon" aria-hidden="true">
              {chip.icon}
            </span>
            <span className="chip-text">{chip.label}</span>
            <button
              type="button"
              className="btn-remove-chip"
              aria-label={`Remove ${chip.type} filter`}
              title={t('drawerDelete')}
              onClick={() => removeChip(chip.type)}
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn-clear-all-chips"
        onClick={resetFilters}
      >
        {t('clearAll')}
      </button>
    </div>
  );
}
