'use client';

import { useEffect, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { WindVector } from '@/lib/constants';

const POLL_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

export function useWindData() {
  const { setWindData } = useAppStore();

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/wind');
      if (!res.ok) throw new Error(`Wind fetch failed: ${res.status}`);
      const json = await res.json();

      if (json.vectors && Array.isArray(json.vectors)) {
        setWindData(json.vectors as WindVector[]);
      }
    } catch (error) {
      console.error('Failed to fetch wind data:', error);
    }
  }, [setWindData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchData]);

  return { refetch: fetchData };
}
