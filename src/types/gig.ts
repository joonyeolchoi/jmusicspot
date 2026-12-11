import type { DateErrorType } from '../utils/date';

export type AreaCode =
  | 'all'
  | 'shibuya'
  | 'shimokitazawa'
  | 'shinjuku'
  | 'koenji'
  | 'roppongi'
  | 'kansai';

export type VenueArea = Exclude<AreaCode, 'all'>;

export type GenreFilter =
  | 'all'
  | 'Rock'
  | 'City Pop'
  | 'Indie'
  | 'Acoustic'
  | 'Jazz';

export type SortOption = 'date' | 'price' | 'distance';

export type TicketStatus = 'available' | 'few' | 'soldout';

export interface Coordinates {
  lat: number;
  lng: number;
}

export type LocationStatus = 'idle' | 'loading' | 'active' | 'fallback';

export interface Gig {
  id: string;
  date: string;
  day: string;
  area: VenueArea;
  areaName: string;
  prefecture: string;
  cityWard: string;
  neighborhood?: string;
  venue: string;
  title: string;
  poster?: string;
  genre: string;
  headliner: string;
  artists: readonly string[];
  openTime: string;
  startTime: string;
  advPrice: string;
  doorPrice: string;
  status: TicketStatus;
  statusText: string;
  capacity: string;
  address: string;
  access: string;
  lat: number;
  lng: number;
  mapQuery: string;
  recommended: boolean;
  description: string;
  venueNote: string;
}

export interface GigWithDistance extends Gig {
  distanceKm: number | null;
}

export type FilterChipType = 'keyword' | 'area' | 'genre' | 'date';

export interface ActiveFilterChip {
  type: FilterChipType;
  label: string;
  icon: string;
}

export interface FilterState {
  prefecture: string;
  cityWard: string;
  neighborhood: string;
  genre: GenreFilter;
  date: string;
  dateInput: string;
  dateError: DateErrorType | null;
  keywordInput: string;
  appliedKeyword: string;
  sort: SortOption;
  isSearchExecuted: boolean;
}
