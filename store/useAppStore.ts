import { create } from 'zustand';
import { AQIStation, WindVector, AQICategory } from '@/lib/constants';

export type AppMode = 'kids' | 'data';

export interface SelectedRegion {
  lat: number;
  lon: number;
  name: string;
  aqi: number;
  category: AQICategory;
  pm25?: number;
  pm10?: number;
  no2?: number;
  so2?: number;
  o3?: number;
}

interface AppState {
  // UI State
  mode: AppMode;
  isLoading: boolean;
  impactLensOpen: boolean;
  sidebarOpen: boolean;
  activeImpactTab: 'human' | 'animal' | 'plant';

  // Data
  aqiData: AQIStation[];
  windData: WindVector[];
  selectedRegion: SelectedRegion | null;

  // User Location
  userLat: number | null;
  userLon: number | null;
  userCity: string | null;
  userAQI: number | null;

  // Globe
  globeRotating: boolean;
  targetLat: number | null;
  targetLon: number | null;

  // Actions
  setMode: (mode: AppMode) => void;
  setIsLoading: (v: boolean) => void;
  setImpactLensOpen: (v: boolean) => void;
  setSidebarOpen: (v: boolean) => void;
  setActiveImpactTab: (tab: 'human' | 'animal' | 'plant') => void;
  setAQIData: (data: AQIStation[]) => void;
  setWindData: (data: WindVector[]) => void;
  setSelectedRegion: (region: SelectedRegion | null) => void;
  setUserLocation: (lat: number, lon: number, city: string) => void;
  setUserAQI: (aqi: number) => void;
  setGlobeRotating: (v: boolean) => void;
  flyToLocation: (lat: number, lon: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Defaults
  mode: 'kids',
  isLoading: true,
  impactLensOpen: false,
  sidebarOpen: true,
  activeImpactTab: 'human',

  aqiData: [],
  windData: [],
  selectedRegion: null,

  userLat: null,
  userLon: null,
  userCity: null,
  userAQI: null,

  globeRotating: true,
  targetLat: null,
  targetLon: null,

  // Actions
  setMode: (mode) => set({ mode }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setImpactLensOpen: (impactLensOpen) => set({ impactLensOpen }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setActiveImpactTab: (activeImpactTab) => set({ activeImpactTab }),
  setAQIData: (aqiData) => set({ aqiData }),
  setWindData: (windData) => set({ windData }),
  setSelectedRegion: (selectedRegion) =>
    set({ selectedRegion, impactLensOpen: selectedRegion !== null }),
  setUserLocation: (userLat, userLon, userCity) =>
    set({ userLat, userLon, userCity }),
  setUserAQI: (userAQI) => set({ userAQI }),
  setGlobeRotating: (globeRotating) => set({ globeRotating }),
  flyToLocation: (targetLat, targetLon) =>
    set({ targetLat, targetLon, globeRotating: false }),
}));
