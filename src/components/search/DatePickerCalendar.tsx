import { useEffect, useMemo, useState } from 'react';
import { GIGS_DATABASE } from '../../data/gigs';
import { useI18n } from '../../context/I18nContext';
import type { LanguageCode } from '../../types/i18n';
import {
  formatDateSlash,
  isDateBeforePastLimit,
  MAX_SEARCHABLE_PAST_DAYS,
} from '../../utils/date';

const WEEKDAYS_BY_LANG: Partial<Record<LanguageCode, readonly string[]>> = {
  ko: ['일', '월', '화', '수', '목', '금', '토'],
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  zh: ['日', '一', '二', '三', '四', '五', '六'],
  'zh-TW': ['日', '一', '二', '三', '四', '五', '六'],
};

const DEFAULT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const TODAY_LABEL_BY_LANG: Partial<Record<LanguageCode, string>> = {
  ko: '오늘',
  ja: '今日',
  zh: '今天',
  'zh-TW': '今天',
  es: 'Hoy',
  pt: 'Hoje',
  ru: 'Сегодня',
  fr: "Aujourd'hui",
  de: 'Heute',
  it: 'Oggi',
};

interface DatePickerCalendarProps {
  selectedIsoDate: string;
  onSelectDate: (formattedSlashDate: string) => void;
}

export function DatePickerCalendar({
  selectedIsoDate,
  onSelectDate,
}: DatePickerCalendarProps) {
  const { lang } = useI18n();
  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(
    () =>
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
        2,
        '0',
      )}-${String(today.getDate()).padStart(2, '0')}`,
    [today],
  );

  const gigDatesSet = useMemo(
    () => new Set(GIGS_DATABASE.map((gig) => gig.date)),
    [],
  );

  const [viewDate, setViewDate] = useState<{ year: number; month: number }>(() => {
    const match = selectedIsoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      return { year: Number(match[1]), month: Number(match[2]) - 1 };
    }
    return { year: today.getFullYear(), month: today.getMonth() };
  });

  useEffect(() => {
    const match = selectedIsoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      setViewDate({ year: Number(match[1]), month: Number(match[2]) - 1 });
    }
  }, [selectedIsoDate]);

  const weekdays = WEEKDAYS_BY_LANG[lang] ?? DEFAULT_WEEKDAYS;
  const todayLabel = TODAY_LABEL_BY_LANG[lang] ?? 'Today';

  const daysInMonth = new Date(viewDate.year, viewDate.month + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewDate.year, viewDate.month, 1).getDay();

  const cells: Array<{
    day: number | null;
    isoDate: string | null;
    slashDate: string | null;
    disabled: boolean;
  }> = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push({ day: null, isoDate: null, slashDate: null, disabled: true });
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    const mm = String(viewDate.month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    const isoDate = `${viewDate.year}-${mm}-${dd}`;
    const slashDate = `${viewDate.year}/${mm}/${dd}`;
    const disabled = isDateBeforePastLimit(
      isoDate,
      today,
      MAX_SEARCHABLE_PAST_DAYS,
    );
    cells.push({ day: d, isoDate, slashDate, disabled });
  }

  const goPrevMonth = () => {
    setViewDate((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 },
    );
  };

  const goNextMonth = () => {
    setViewDate((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 },
    );
  };

  return (
    <div
      className="calendar-popover"
      role="dialog"
      aria-label="Date picker calendar"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-nav-btn"
          aria-label="Previous month"
          onClick={goPrevMonth}
        >
          ‹
        </button>
        <div className="calendar-month-label">
          {viewDate.year}/{String(viewDate.month + 1).padStart(2, '0')}
        </div>
        <button
          type="button"
          className="calendar-nav-btn"
          aria-label="Next month"
          onClick={goNextMonth}
        >
          ›
        </button>
      </div>

      <div className="calendar-weekdays">
        {weekdays.map((dayLabel) => (
          <div key={dayLabel} className="calendar-weekday">
            {dayLabel}
          </div>
        ))}
      </div>

      <div className="calendar-days-grid">
        {cells.map((cell, index) => {
          if (cell.day === null || !cell.isoDate || !cell.slashDate) {
            return <div key={`empty-${index}`} className="calendar-day-empty" />;
          }

          const isSelected = cell.isoDate === selectedIsoDate;
          const isToday = cell.isoDate === todayIso;
          const hasGig = gigDatesSet.has(cell.isoDate);

          return (
            <button
              key={cell.isoDate}
              type="button"
              disabled={cell.disabled}
              className={`calendar-day-btn ${isSelected ? 'is-selected' : ''} ${
                isToday ? 'is-today' : ''
              } ${hasGig ? 'has-gig' : ''}`}
              onClick={() => onSelectDate(cell.slashDate!)}
            >
              <span>{cell.day}</span>
              {hasGig ? <span className="calendar-gig-dot" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      <div className="calendar-footer">
        <button
          type="button"
          className="calendar-today-btn"
          onClick={() => onSelectDate(formatDateSlash(today))}
        >
          {todayLabel} ({formatDateSlash(today)})
        </button>
      </div>
    </div>
  );
}
