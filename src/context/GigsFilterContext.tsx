import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { GIGS_DATABASE } from '../data/gigs';
import { useGeolocation } from '../hooks/useGeolocation';
import type {
  ActiveFilterChip,
  Coordinates,
  FilterChipType,
  FilterState,
  GenreFilter,
  GigWithDistance,
  LocationStatus,
  SortOption,
} from '../types/gig';
import {
  formatIsoToSlash,
  isDateBeforePastLimit,
  MAX_SEARCHABLE_PAST_DAYS,
  parseFlexibleDateInput,
} from '../utils/date';
import { selectAndSortGigs } from '../utils/gigFilter';
import {
  getCityWardOptions,
  getNeighborhoodOptions,
  getPrefectureOptions,
  getRegionLabel,
  type RegionOption,
} from '../utils/region';
import { useI18n } from './I18nContext';

const INITIAL_FILTER_STATE: FilterState = {
  prefecture: 'all',
  cityWard: 'all',
  neighborhood: 'all',
  genre: 'all',
  date: '',
  dateInput: '',
  dateError: null,
  keywordInput: '',
  appliedKeyword: '',
  sort: 'date',
  isSearchExecuted: false,
};

type FilterAction =
  | { type: 'SET_KEYWORD_INPUT'; payload: string }
  | { type: 'SUBMIT_SEARCH' }
  | { type: 'CLEAR_KEYWORD' }
  | { type: 'SET_PREFECTURE'; payload: string }
  | { type: 'SET_CITY_WARD'; payload: string }
  | { type: 'SET_NEIGHBORHOOD'; payload: string }
  | { type: 'SET_GENRE'; payload: GenreFilter }
  | { type: 'SET_DATE'; payload: string }
  | { type: 'CLEAR_DATE' }
  | { type: 'SET_SORT'; payload: SortOption }
  | { type: 'REMOVE_CHIP'; payload: FilterChipType }
  | { type: 'RESET_FILTERS' };

function resolveDateState(
  rawInput: string,
  strictInvalid: boolean,
): Pick<FilterState, 'date' | 'dateError'> {
  const parsed = parseFlexibleDateInput(rawInput);

  if (parsed.status === 'empty') {
    return { date: '', dateError: null };
  }

  if (parsed.status === 'invalid') {
    const shouldShowError = strictInvalid || rawInput.trim().length >= 10;
    return {
      date: '',
      dateError: shouldShowError ? 'invalid_format' : null,
    };
  }

  const isoDate = parsed.isoDate!;
  if (isDateBeforePastLimit(isoDate, new Date(), MAX_SEARCHABLE_PAST_DAYS)) {
    return { date: isoDate, dateError: 'too_old' };
  }

  return { date: isoDate, dateError: null };
}

function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_KEYWORD_INPUT':
      return { ...state, keywordInput: action.payload };
    case 'SUBMIT_SEARCH': {
      const dateResolution = resolveDateState(state.dateInput, true);
      return {
        ...state,
        ...dateResolution,
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: true,
      };
    }
    case 'CLEAR_KEYWORD':
      return {
        ...state,
        keywordInput: '',
        appliedKeyword: '',
        isSearchExecuted: true,
      };
    case 'SET_PREFECTURE':
      return {
        ...state,
        prefecture: action.payload,
        cityWard: 'all',
        neighborhood: 'all',
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: true,
      };
    case 'SET_CITY_WARD':
      return {
        ...state,
        cityWard: action.payload,
        neighborhood: 'all',
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: true,
      };
    case 'SET_NEIGHBORHOOD':
      return {
        ...state,
        neighborhood: action.payload,
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: true,
      };
    case 'SET_GENRE':
      return {
        ...state,
        genre: action.payload,
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: true,
      };
    case 'SET_DATE': {
      const dateResolution = resolveDateState(action.payload, false);
      const shouldExecute =
        dateResolution.date !== '' ||
        dateResolution.dateError !== null ||
        action.payload.trim() === '';
      return {
        ...state,
        dateInput: action.payload,
        ...dateResolution,
        appliedKeyword: state.keywordInput.trim(),
        isSearchExecuted: shouldExecute ? true : state.isSearchExecuted,
      };
    }
    case 'CLEAR_DATE':
      return {
        ...state,
        date: '',
        dateInput: '',
        dateError: null,
        isSearchExecuted: true,
      };
    case 'SET_SORT':
      return { ...state, sort: action.payload };
    case 'REMOVE_CHIP':
      switch (action.payload) {
        case 'keyword':
          return {
            ...state,
            keywordInput: '',
            appliedKeyword: '',
            isSearchExecuted: true,
          };
        case 'area':
          return {
            ...state,
            prefecture: 'all',
            cityWard: 'all',
            neighborhood: 'all',
            isSearchExecuted: true,
          };
        case 'genre':
          return { ...state, genre: 'all', isSearchExecuted: true };
        case 'date':
          return {
            ...state,
            date: '',
            dateInput: '',
            dateError: null,
            isSearchExecuted: true,
          };
      }
      return state;
    case 'RESET_FILTERS':
      return INITIAL_FILTER_STATE;
    default:
      return state;
  }
}

interface GigsFilterContextValue {
  filters: FilterState;
  prefectureOptions: readonly RegionOption[];
  cityWardOptions: readonly RegionOption[];
  neighborhoodOptions: readonly RegionOption[];
  displayedGigs: readonly GigWithDistance[];
  allGigsWithDistance: readonly GigWithDistance[];
  activeChips: readonly ActiveFilterChip[];
  userCoords: Coordinates | null;
  locationStatus: LocationStatus;
  setKeywordInput: (value: string) => void;
  submitSearch: () => void;
  clearKeyword: () => void;
  setPrefecture: (prefecture: string) => void;
  setCityWard: (cityWard: string) => void;
  setNeighborhood: (neighborhood: string) => void;
  setGenre: (genre: GenreFilter) => void;
  setDate: (date: string) => void;
  clearDate: () => void;
  setSort: (sort: SortOption) => void;
  sortByDistance: () => void;
  requestUserLocation: (autoSortDistance?: boolean) => void;
  removeChip: (type: FilterChipType) => void;
  resetFilters: () => void;
}

const GigsFilterContext = createContext<GigsFilterContextValue | null>(null);

export function GigsFilterProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const [filters, dispatch] = useReducer(filterReducer, INITIAL_FILTER_STATE);
  const { userCoords, locationStatus, requestLocation } = useGeolocation();

  const prefectureOptions = useMemo(
    () => getPrefectureOptions(GIGS_DATABASE, lang),
    [lang],
  );

  const cityWardOptions = useMemo(
    () => getCityWardOptions(GIGS_DATABASE, filters.prefecture, lang),
    [filters.prefecture, lang],
  );

  const neighborhoodOptions = useMemo(
    () =>
      getNeighborhoodOptions(
        GIGS_DATABASE,
        filters.prefecture,
        filters.cityWard,
        lang,
      ),
    [filters.prefecture, filters.cityWard, lang],
  );

  const displayedGigs = useMemo(
    () => selectAndSortGigs(GIGS_DATABASE, filters, userCoords),
    [filters, userCoords],
  );

  const allGigsWithDistance = useMemo(
    () =>
      selectAndSortGigs(
        GIGS_DATABASE,
        {
          isSearchExecuted: true,
          prefecture: 'all',
          cityWard: 'all',
          neighborhood: 'all',
          genre: 'all',
          date: '',
          dateError: null,
          appliedKeyword: '',
          sort: filters.sort,
        },
        userCoords,
      ),
    [filters.sort, userCoords],
  );

  const activeChips = useMemo<ActiveFilterChip[]>(() => {
    const chips: ActiveFilterChip[] = [];

    if (filters.appliedKeyword.trim() !== '') {
      chips.push({
        type: 'keyword',
        label: `"${filters.appliedKeyword}"`,
        icon: '🔍',
      });
    }

    if (filters.prefecture !== 'all') {
      const parts = [getRegionLabel(filters.prefecture, lang)];
      if (filters.cityWard !== 'all') {
        parts.push(getRegionLabel(filters.cityWard, lang));
      }
      if (filters.neighborhood !== 'all') {
        parts.push(getRegionLabel(filters.neighborhood, lang));
      }
      chips.push({
        type: 'area',
        label: parts.join(' › '),
        icon: '📍',
      });
    }

    if (filters.genre !== 'all') {
      chips.push({
        type: 'genre',
        label: filters.genre,
        icon: '🎵',
      });
    }

    if (filters.date !== '' && filters.dateError === null) {
      chips.push({
        type: 'date',
        label: formatIsoToSlash(filters.date),
        icon: '📅',
      });
    }

    return chips;
  }, [
    filters.appliedKeyword,
    filters.prefecture,
    filters.cityWard,
    filters.neighborhood,
    filters.genre,
    filters.date,
    filters.dateError,
    lang,
  ]);

  const setKeywordInput = useCallback((value: string) => {
    dispatch({ type: 'SET_KEYWORD_INPUT', payload: value });
  }, []);

  const submitSearch = useCallback(() => {
    dispatch({ type: 'SUBMIT_SEARCH' });
  }, []);

  const clearKeyword = useCallback(() => {
    dispatch({ type: 'CLEAR_KEYWORD' });
  }, []);

  const setPrefecture = useCallback((prefecture: string) => {
    dispatch({ type: 'SET_PREFECTURE', payload: prefecture });
  }, []);

  const setCityWard = useCallback((cityWard: string) => {
    dispatch({ type: 'SET_CITY_WARD', payload: cityWard });
  }, []);

  const setNeighborhood = useCallback((neighborhood: string) => {
    dispatch({ type: 'SET_NEIGHBORHOOD', payload: neighborhood });
  }, []);

  const setGenre = useCallback((genre: GenreFilter) => {
    dispatch({ type: 'SET_GENRE', payload: genre });
  }, []);

  const setDate = useCallback((date: string) => {
    dispatch({ type: 'SET_DATE', payload: date });
  }, []);

  const clearDate = useCallback(() => {
    dispatch({ type: 'CLEAR_DATE' });
  }, []);

  const setSort = useCallback((sort: SortOption) => {
    dispatch({ type: 'SET_SORT', payload: sort });
  }, []);

  const requestUserLocation = useCallback(
    (autoSortDistance = true) => {
      requestLocation(() => {
        if (autoSortDistance) {
          dispatch({ type: 'SET_SORT', payload: 'distance' });
        }
      });
    },
    [requestLocation],
  );

  const sortByDistance = useCallback(() => {
    if (!userCoords) {
      requestUserLocation(true);
    } else {
      dispatch({ type: 'SET_SORT', payload: 'distance' });
    }
  }, [userCoords, requestUserLocation]);

  const removeChip = useCallback((type: FilterChipType) => {
    dispatch({ type: 'REMOVE_CHIP', payload: type });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const value = useMemo<GigsFilterContextValue>(
    () => ({
      filters,
      prefectureOptions,
      cityWardOptions,
      neighborhoodOptions,
      displayedGigs,
      allGigsWithDistance,
      activeChips,
      userCoords,
      locationStatus,
      setKeywordInput,
      submitSearch,
      clearKeyword,
      setPrefecture,
      setCityWard,
      setNeighborhood,
      setGenre,
      setDate,
      clearDate,
      setSort,
      sortByDistance,
      requestUserLocation,
      removeChip,
      resetFilters,
    }),
    [
      filters,
      prefectureOptions,
      cityWardOptions,
      neighborhoodOptions,
      displayedGigs,
      allGigsWithDistance,
      activeChips,
      userCoords,
      locationStatus,
      setKeywordInput,
      submitSearch,
      clearKeyword,
      setPrefecture,
      setCityWard,
      setNeighborhood,
      setGenre,
      setDate,
      clearDate,
      setSort,
      sortByDistance,
      requestUserLocation,
      removeChip,
      resetFilters,
    ],
  );

  return (
    <GigsFilterContext.Provider value={value}>
      {children}
    </GigsFilterContext.Provider>
  );
}

export function useGigsFilter(): GigsFilterContextValue {
  const ctx = useContext(GigsFilterContext);
  if (!ctx) {
    throw new Error('useGigsFilter must be used within a GigsFilterProvider');
  }
  return ctx;
}
