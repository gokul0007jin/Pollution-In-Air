'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import HumanImpact from './HumanImpact';
import AnimalImpact from './AnimalImpact';
import PlantImpact from './PlantImpact';
import { getAQIColor } from '@/lib/constants';

const TABS = [
  { id: 'human' as const, emoji: '🫁', label: 'Human' },
  { id: 'animal' as const, emoji: '🐝', label: 'Animal' },
  { id: 'plant' as const, emoji: '🌿', label: 'Plant' },
];

export default function ImpactLens() {
  const {
    selectedRegion,
    setImpactLensOpen,
    activeImpactTab,
    setActiveImpactTab,
    mode,
  } = useAppStore();

  if (!selectedRegion) return null;

  const aqiColor = getAQIColor(selectedRegion.aqi);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-center justify-center p-4 md:p-8"
        style={{ backdropFilter: 'blur(4px)', background: 'rgba(5, 10, 20, 0.7)' }}
        onClick={(e) => { if (e.target === e.currentTarget) setImpactLensOpen(false); }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="glass rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
          style={{ border: `1px solid ${aqiColor}33` }}
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full animate-pulse"
                  style={{ backgroundColor: aqiColor, boxShadow: `0 0 8px ${aqiColor}` }}
                />
                <h2 className="text-white font-bold text-lg">
                  Impact Lens — {selectedRegion.name}
                </h2>
              </div>
              <p className="text-slate-400 text-sm mt-1">
                AQI {selectedRegion.aqi} ·{' '}
                <span style={{ color: aqiColor }}>{selectedRegion.category}</span>
                {mode === 'data' && selectedRegion.pm25 && (
                  <span className="ml-2 text-slate-500">
                    PM2.5: {selectedRegion.pm25} µg/m³
                  </span>
                )}
              </p>
            </div>

            <button
              onClick={() => setImpactLensOpen(false)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center text-slate-300"
            >
              ✕
            </button>
          </div>

          {/* ── Tabs ── */}
          <div className="flex border-b border-white/10">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveImpactTab(tab.id)}
                className={`flex-1 py-3 text-sm font-medium transition-all ${
                  activeImpactTab === tab.id
                    ? 'text-white border-b-2'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
                style={
                  activeImpactTab === tab.id
                    ? { borderColor: aqiColor, color: aqiColor }
                    : {}
                }
              >
                <span className="mr-2">{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ── Content ── */}
          <div className="flex-1 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeImpactTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {activeImpactTab === 'human' && (
                  <HumanImpact aqi={selectedRegion.aqi} pm25={selectedRegion.pm25} />
                )}
                {activeImpactTab === 'animal' && (
                  <AnimalImpact aqi={selectedRegion.aqi} />
                )}
                {activeImpactTab === 'plant' && (
                  <PlantImpact aqi={selectedRegion.aqi} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
