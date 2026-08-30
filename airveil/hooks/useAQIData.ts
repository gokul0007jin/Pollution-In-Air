'use client';

import { useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { AQIStation } from '@/lib/constants';

const POLL_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

export function useAQIData() {
  const { setAQIData, userLat, userLon, setUserAQI, setIsLoading } = useAppStore();

  const fetchData = useCallback(async () => {
    try {
      const url =
        userLat !== null && userLon !== null
          ? `/api/aqi?lat=${userLat}&lon=${userLon}`
          : '/api/aqi';

      const res = await fetch(url);
      if (!res.ok) throw new Error(`AQI fetch failed: ${res.status}`);
      const json = await res.json();

      if (json.stations && Array.isArray(json.stations)) {
        setAQIData(json.stations as AQIStation[]);

        // Find AQI closest to user location
        if (userLat !== null && userLon !== null && json.stations.length > 0) {
          const closest = json.stations.reduce(
            (best: AQIStation, s: AQIStation) => {
              const d = Math.hypot(s.lat - userLat!, s.lon - userLon!);
              const bd = Math.hypot(best.lat - userLat!, best.lon - userLon!);
              return d < bd ? s : best;
            },
            json.stations[0] as AQIStation
          );
          setUserAQI(closest.aqi);
        }
      }
    } catch (error) {
      console.error('Failed to fetch AQI data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [userLat, userLon, setAQIData, setUserAQI, setIsLoading]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { refetch: fetchData };
}
