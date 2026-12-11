import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { I18N_DICT, I18N_LANGUAGES } from '../data/i18n';
import type {
  GuideItem,
  LanguageCode,
  LanguageOption,
  TranslationKey,
} from '../types/i18n';
import { readStorageString, writeStorageString } from '../utils/storage';

const LANG_STORAGE_KEY = 'jmusicspot_lang';

const VALID_LANG_CODES = new Set<string>(I18N_LANGUAGES.map((l) => l.code));

function resolveInitialLanguage(): LanguageCode {
  const stored = readStorageString(LANG_STORAGE_KEY);
  if (stored && VALID_LANG_CODES.has(stored)) {
    return stored as LanguageCode;
  }
  return 'ja';
}

interface I18nContextValue {
  lang: LanguageCode;
  currentLanguage: LanguageOption;
  languages: readonly LanguageOption[];
  setLanguage: (code: LanguageCode) => void;
  t: (key: TranslationKey) => string;
  guides: readonly GuideItem[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(resolveInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
    writeStorageString(LANG_STORAGE_KEY, lang);
  }, [lang]);

  const setLanguage = useCallback((code: LanguageCode) => {
    if (!VALID_LANG_CODES.has(code)) return;
    setLangState(code);
  }, []);

  const currentLanguage = useMemo(
    () =>
      I18N_LANGUAGES.find((item) => item.code === lang) ?? I18N_LANGUAGES[0],
    [lang],
  );

  const dictionary = I18N_DICT[lang] ?? I18N_DICT.ja;

  const t = useCallback(
    (key: TranslationKey): string => {
      return dictionary[key] ?? I18N_DICT.ja[key] ?? key;
    },
    [dictionary],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      currentLanguage,
      languages: I18N_LANGUAGES,
      setLanguage,
      t,
      guides: dictionary.guides ?? I18N_DICT.ja.guides,
    }),
    [lang, currentLanguage, setLanguage, t, dictionary.guides],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return ctx;
}
