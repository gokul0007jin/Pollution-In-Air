'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/store/useAppStore';

// Reverse geocode city from lat/lon using OpenStreetMap Nominatim (free, no key required)
async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const json = await res.json();
    return (
      json.address?.city ||
      json.address?.town ||
      json.address?.village ||
      json.address?.county ||
      json.address?.state ||
      'Your Location'
    );
  } catch {
    return 'Your Location';
  }
}

export function useGeolocation() {
  const { setUserLocation, flyToLocation } = useAppStore();

  useEffect(() => {
    if (!('geolocation' in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        const city = await reverseGeocode(lat, lon);
        setUserLocation(lat, lon, city);
        // Spin globe to user's city
        flyToLocation(lat, lon);
      },
      (err) => {
        console.warn('Geolocation denied or unavailable:', err.message);
        // Default to world center view
      },
      {
        timeout: 8000,
        enableHighAccuracy: false,
      }
    );
  }, [setUserLocation, flyToLocation]);
}
