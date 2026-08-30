'use client';

import dynamic from 'next/dynamic';
import LoadingScreen from '@/components/ui/LoadingScreen';
import Sidebar from '@/components/ui/Sidebar';
import ModeToggle from '@/components/ui/ModeToggle';
import AQILegend from '@/components/ui/AQILegend';
import LocationBanner from '@/components/ui/LocationBanner';
import ImpactLens from '@/components/impact/ImpactLens';
import { useAppStore } from '@/store/useAppStore';

// Dynamically import the Globe to avoid SSR issues with Three.js
const GlobeScene = dynamic(() => import('@/components/globe/GlobeScene'), {
  ssr: false,
  loading: () => <LoadingScreen />,
});

export default function HomePage() {
  const { isLoading, impactLensOpen } = useAppStore();

  return (
    <main className="relative w-full h-screen bg-space overflow-hidden">
      {/* ─── 3D Globe Canvas (full viewport) ─── */}
      <div className="absolute inset-0 z-0">
        <GlobeScene />
      </div>

      {/* ─── Loading overlay ─── */}
      {isLoading && (
        <div className="absolute inset-0 z-50">
          <LoadingScreen />
        </div>
      )}

      {/* ─── Top bar ─── */}
      {!isLoading && (
        <>
          <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 py-4">
            {/* Brand */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-400/40 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-blue-400 fill-current">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <div>
                <h1 className="text-white font-bold text-lg leading-none">AirVeil</h1>
                <p className="text-blue-300/60 text-xs">See the Invisible</p>
              </div>
            </div>

            {/* Mode Toggle */}
            <ModeToggle />
          </header>

          {/* ─── Location Banner ─── */}
          <LocationBanner />

          {/* ─── Right Sidebar ─── */}
          <Sidebar />

          {/* ─── AQI Legend bottom-left ─── */}
          <AQILegend />

          {/* ─── Impact Lens overlay ─── */}
          {impactLensOpen && <ImpactLens />}
        </>
      )}
    </main>
  );
}
