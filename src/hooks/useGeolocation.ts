import { useCallback, useState } from 'react';
import type { Coordinates, LocationStatus } from '../types/gig';
import { TOKYO_STATION_COORDS } from '../utils/geo';

interface UseGeolocationResult {
  userCoords: Coordinates | null;
  locationStatus: LocationStatus;
  requestLocation: (onLocated?: () => void) => void;
}

export function useGeolocation(): UseGeolocationResult {
  const [userCoords, setUserCoords] = useState<Coordinates | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('idle');

  const applyFallback = useCallback((onLocated?: () => void) => {
    setUserCoords(TOKYO_STATION_COORDS);
    setLocationStatus('fallback');
    onLocated?.();
  }, []);

  const requestLocation = useCallback(
    (onLocated?: () => void) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        applyFallback(onLocated);
        return;
      }

      setLocationStatus('loading');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setLocationStatus('active');
          onLocated?.();
        },
        (err) => {
          console.warn('Geolocation failed or denied:', err);
          applyFallback(onLocated);
        },
        { timeout: 7000, enableHighAccuracy: true },
      );
    },
    [applyFallback],
  );

  return {
    userCoords,
    locationStatus,
    requestLocation,
  };
}
