import type { Coordinates } from '../types/gig';

/** 東京駅中心部 (位置情報取得不可時のフォールバック基準点) */
export const TOKYO_STATION_COORDS: Coordinates = {
  lat: 35.6812,
  lng: 139.7671,
};

/**
 * 二点間の球面距離計算 (Haversine Formula / km単位)
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const earthRadiusKm = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function formatDistanceKm(distanceKm: number): string {
  return distanceKm < 10
    ? distanceKm.toFixed(1)
    : String(Math.round(distanceKm));
}
