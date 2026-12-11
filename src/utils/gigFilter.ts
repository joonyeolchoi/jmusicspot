import type {
  Coordinates,
  FilterState,
  Gig,
  GigWithDistance,
  SortOption,
} from '../types/gig';
import { calculateDistanceKm } from './geo';

function parsePriceValue(priceStr: string): number {
  return parseInt(priceStr.replace(/[^0-9]/g, ''), 10) || 0;
}

export function selectAndSortGigs(
  gigs: readonly Gig[],
  filters: Pick<
    FilterState,
    | 'isSearchExecuted'
    | 'prefecture'
    | 'cityWard'
    | 'neighborhood'
    | 'genre'
    | 'date'
    | 'dateError'
    | 'appliedKeyword'
    | 'sort'
  >,
  userCoords: Coordinates | null,
): GigWithDistance[] {
  if (filters.isSearchExecuted && filters.dateError !== null) {
    return [];
  }

  const keyword = filters.appliedKeyword.trim().toLowerCase();
  const genreQuery = filters.genre.toLowerCase();

  const filtered = filters.isSearchExecuted
    ? gigs.filter((item) => {
        if (
          filters.prefecture !== 'all' &&
          item.prefecture !== filters.prefecture
        ) {
          return false;
        }
        if (filters.cityWard !== 'all' && item.cityWard !== filters.cityWard) {
          return false;
        }
        if (
          filters.neighborhood !== 'all' &&
          item.neighborhood !== filters.neighborhood
        ) {
          return false;
        }
        if (
          filters.genre !== 'all' &&
          !item.genre.toLowerCase().includes(genreQuery)
        ) {
          return false;
        }
        if (filters.date && item.date !== filters.date) return false;

        if (keyword !== '') {
          const matchesKeyword =
            item.title.toLowerCase().includes(keyword) ||
            item.artists.some((artist) =>
              artist.toLowerCase().includes(keyword),
            ) ||
            item.headliner.toLowerCase().includes(keyword) ||
            item.venue.toLowerCase().includes(keyword) ||
            item.areaName.toLowerCase().includes(keyword);
          if (!matchesKeyword) return false;
        }

        return true;
      })
    : gigs.filter((gig) => gig.recommended);

  const withDistance: GigWithDistance[] = filtered.map((gig) => ({
    ...gig,
    distanceKm: userCoords
      ? calculateDistanceKm(userCoords.lat, userCoords.lng, gig.lat, gig.lng)
      : null,
  }));

  return sortGigList(withDistance, filters.sort);
}

function sortGigList(
  gigs: GigWithDistance[],
  sort: SortOption,
): GigWithDistance[] {
  const sorted = [...gigs];

  switch (sort) {
    case 'date':
      sorted.sort((a, b) => a.date.localeCompare(b.date));
      break;
    case 'price':
      sorted.sort(
        (a, b) => parsePriceValue(a.advPrice) - parsePriceValue(b.advPrice),
      );
      break;
    case 'distance':
      sorted.sort((a, b) => {
        const distA = a.distanceKm ?? Number.MAX_SAFE_INTEGER;
        const distB = b.distanceKm ?? Number.MAX_SAFE_INTEGER;
        return distA - distB;
      });
      break;
  }

  return sorted;
}
