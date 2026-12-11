export type LanguageCode =
  | 'ja'
  | 'ko'
  | 'en'
  | 'es'
  | 'zh'
  | 'zh-TW'
  | 'pt'
  | 'ru'
  | 'fr'
  | 'de'
  | 'it';

export interface LanguageOption {
  code: LanguageCode;
  shortCode: string;
  name: string;
  flag: string;
}

export interface GuideItem {
  icon: string;
  title: string;
  desc: string;
}

export interface TranslationDictionary {
  brandSub: string;
  myList: string;
  menu: string;
  heroBadge: string;
  heroTitlePrefix: string;
  heroTitleHighlight: string;
  heroTitleSuffix: string;
  heroDesc: string;
  areaLabel: string;
  prefectureLabel: string;
  cityWardLabel: string;
  neighborhoodLabel: string;
  allOption: string;
  genreLabel: string;
  dateLabel: string;
  datePlaceholder: string;
  dateLimitNoticeTemplate: string;
  dateInvalidFormat: string;
  dateTooOldErrorTemplate: string;
  themeLight: string;
  themeDark: string;
  themeToggleLabel: string;
  yearLabel: string;
  monthLabel: string;
  dayLabel: string;
  activeFiltersLabel: string;
  clearAll: string;
  cardArtist: string;
  cardTicket: string;
  save: string;
  saved: string;
  allAreas: string;
  shibuya: string;
  shimokitazawa: string;
  shinjuku: string;
  koenji: string;
  roppongi: string;
  kansai: string;
  allGenres: string;
  allYears: string;
  allMonths: string;
  allDays: string;
  filterReset: string;
  searchPlaceholder: string;
  searchBtn: string;
  recommendedBadge: string;
  recommendedCountLabel: string;
  searchResultBadge: string;
  searchResultCountLabel: string;
  unitCount: string;
  sortDate: string;
  sortPrice: string;
  sortDistance: string;
  getLocationBtn: string;
  locationActive: string;
  locationFallback: string;
  locationLoading: string;
  cardAdv: string;
  cardDoor: string;
  cardDetailBtn: string;
  estEnd: string;
  cardRecommendBadge: string;
  statusAvailable: string;
  statusFew: string;
  statusSoldout: string;
  noResultsTitle: string;
  noResultsDesc: string;
  noResultsBtn: string;
  guideSectionTitle: string;
  guideSectionSub: string;
  modalTitleAccess: string;
  modalTitleNote: string;
  modalTitleDesc: string;
  modalAddressLabel: string;
  modalAccessLabel: string;
  modalCapacityLabel: string;
  modalMapBtn: string;
  modalSaveBtn: string;
  modalRemoveBtn: string;
  drawerTitle: string;
  drawerEmpty: string;
  drawerDelete: string;
  navHome: string;
  navGuide: string;
  navAbout: string;
  navContact: string;
  backToHome: string;
  footerText: string;
  footerSub: string;
  guides: readonly GuideItem[];
}

export type TranslationKey = Exclude<keyof TranslationDictionary, 'guides'>;
