const DEFAULT_SHOW_DURATION_MINUTES = 135;

/**
 * 公演予想終了時間計算ヘルパー (START開始時間 + 2時間15分 / 135分)
 * 例: '19:30' -> '21:45'
 */
export function getEstimatedEndTime(startTimeStr: string): string {
  if (!startTimeStr) return '';
  const match = String(startTimeStr).match(/(\d{1,2}):(\d{2})/);
  if (!match) return '';

  let hours = parseInt(match[1], 10);
  let mins = parseInt(match[2], 10) + DEFAULT_SHOW_DURATION_MINUTES;

  hours = (hours + Math.floor(mins / 60)) % 24;
  mins = mins % 60;

  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}
