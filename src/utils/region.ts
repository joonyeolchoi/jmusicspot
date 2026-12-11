import type { Gig } from '../types/gig';
import type { LanguageCode } from '../types/i18n';

export interface RegionOption {
  value: string;
  label: string;
}

const REGION_LABELS: Record<
  string,
  { ja: string; ko: string; en: string }
> = {
  // 1단: 도도부현
  tokyo: { ja: '東京都', ko: '도쿄도', en: 'Tokyo' },
  kyoto: { ja: '京都府', ko: '교토부', en: 'Kyoto' },

  // 2단: 구/시
  'shibuya-ku': { ja: '渋谷区', ko: '시부야구', en: 'Shibuya-ku' },
  'setagaya-ku': { ja: '世田谷区', ko: '세타가야구', en: 'Setagaya-ku' },
  'shinjuku-ku': { ja: '新宿区', ko: '신주쿠구', en: 'Shinjuku-ku' },
  'minato-ku': { ja: '港区', ko: '미나토구', en: 'Minato-ku' },
  'suginami-ku': { ja: '杉並区', ko: '스기나미구', en: 'Suginami-ku' },
  'kyoto-shimogyo': {
    ja: '京都市下京区',
    ko: '교토시 시모교구',
    en: 'Shimogyo-ku, Kyoto',
  },

  // 3단: 동네/역
  'dogenzaka-shibuya': {
    ja: '道玄坂・渋谷駅',
    ko: '도겐자카・시부야역',
    en: 'Dogenzaka / Shibuya Stn',
  },
  'udagawacho-shibuya': {
    ja: '宇田川町・渋谷駅',
    ko: '우다가와초・시부야역',
    en: 'Udagawacho / Shibuya Stn',
  },
  shimokitazawa: {
    ja: '下北沢・北沢',
    ko: '시모키타자와・기타자와',
    en: 'Shimokitazawa',
  },
  'kabukicho-shinjuku': {
    ja: '歌舞伎町・新宿駅',
    ko: '가부키초・신주쿠역',
    en: 'Kabukicho / Shinjuku Stn',
  },
  'roppongi-akasaka': {
    ja: '六本木・赤坂',
    ko: '롯폰기・아카사카',
    en: 'Roppongi / Akasaka',
  },
  koenji: {
    ja: '高円寺・高円寺駅',
    ko: '고엔지・고엔지역',
    en: 'Koenji Stn',
  },
  'kawaramachi-karasuma': {
    ja: '河原町・烏丸駅',
    ko: '가와라마치・카라스마역',
    en: 'Kawaramachi / Karasuma',
  },
};

export function getRegionLabel(code: string, lang: LanguageCode): string {
  const entry = REGION_LABELS[code];
  if (!entry) return code;
  if (lang === 'ko') return entry.ko;
  if (lang === 'ja' || lang === 'zh' || lang === 'zh-TW') return entry.ja;
  return entry.en;
}

export function getPrefectureOptions(
  gigs: readonly Gig[],
  lang: LanguageCode,
): RegionOption[] {
  const seen = new Set<string>();
  const options: RegionOption[] = [];

  for (const gig of gigs) {
    if (!gig.prefecture || seen.has(gig.prefecture)) continue;
    seen.add(gig.prefecture);
    options.push({
      value: gig.prefecture,
      label: getRegionLabel(gig.prefecture, lang),
    });
  }

  return options;
}

export function getCityWardOptions(
  gigs: readonly Gig[],
  prefecture: string,
  lang: LanguageCode,
): RegionOption[] {
  if (prefecture === 'all') return [];

  const seen = new Set<string>();
  const options: RegionOption[] = [];

  for (const gig of gigs) {
    if (gig.prefecture !== prefecture) continue;
    if (!gig.cityWard || seen.has(gig.cityWard)) continue;
    seen.add(gig.cityWard);
    options.push({
      value: gig.cityWard,
      label: getRegionLabel(gig.cityWard, lang),
    });
  }

  return options;
}

export function getNeighborhoodOptions(
  gigs: readonly Gig[],
  prefecture: string,
  cityWard: string,
  lang: LanguageCode,
): RegionOption[] {
  if (prefecture === 'all' || cityWard === 'all') return [];

  const seen = new Set<string>();
  const options: RegionOption[] = [];

  for (const gig of gigs) {
    if (gig.prefecture !== prefecture || gig.cityWard !== cityWard) continue;
    const neighborhood = gig.neighborhood?.trim();
    if (!neighborhood || seen.has(neighborhood)) continue;
    seen.add(neighborhood);
    options.push({
      value: neighborhood,
      label: getRegionLabel(neighborhood, lang),
    });
  }

  return options;
}
