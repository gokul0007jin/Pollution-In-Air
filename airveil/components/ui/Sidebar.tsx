'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getAQIColor, getAQICategory, AQIStation } from '@/lib/constants';
import AQIChart from '@/components/charts/AQIChart';

const POLLUTANT_SAFE = {
  pm25: 15,   // WHO guideline µg/m³
  pm10: 45,   // WHO guideline µg/m³
  no2: 10,    // WHO annual µg/m³
  so2: 40,    // WHO 24h µg/m³
  o3: 100,    // WHO 8h µg/m³
};

const POLLUTANT_LABELS: Record<string, string> = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  no2: 'NO₂',
  so2: 'SO₂',
  o3: 'O₃',
};

export default function Sidebar() {
  const {
    sidebarOpen,
    setSidebarOpen,
    selectedRegion,
    aqiData,
    mode,
    setSelectedRegion,
  } = useAppStore();

  // Sort stations by AQI descending for "worst cities" list
  const topPolluted = [...aqiData]
    .sort((a, b) => b.aqi - a.aqi)
    .slice(0, 8);

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 glass rounded-full w-8 h-8 flex items-center justify-center border border-white/10 hover:border-white/20 transition-colors"
        style={{ right: sidebarOpen ? '276px' : '16px' }}
      >
        <span className="text-slate-400 text-xs">{sidebarOpen ? '›' : '‹'}</span>
      </button>

      {/* Sidebar panel */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="absolute right-0 top-0 h-full z-20 w-72 glass border-l border-white/08 flex flex-col overflow-hidden"
          >
            {/* Selected Region Info */}
            {selectedRegion ? (
              <div className="p-4 border-b border-white/10 flex-shrink-0">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{selectedRegion.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {selectedRegion.lat.toFixed(2)}°, {selectedRegion.lon.toFixed(2)}°
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedRegion(null)}
                    className="text-slate-500 hover:text-slate-300 text-xs"
                  >
                    ✕
                  </button>
                </div>

                {/* AQI big number */}
                <div className="mt-3 flex items-center gap-3">
                  <div
                    className="text-4xl font-bold"
                    style={{ color: getAQIColor(selectedRegion.aqi) }}
                  >
                    {selectedRegion.aqi}
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">AQI</div>
                    <div
                      className="text-sm font-semibold"
                      style={{ color: getAQIColor(selectedRegion.aqi) }}
                    >
                      {selectedRegion.category}
                    </div>
                  </div>
                </div>

                {/* Data mode: pollutant breakdown */}
                {mode === 'data' && (
                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    {(['pm25', 'pm10', 'no2', 'so2', 'o3'] as const).map((key) => {
                      const val = selectedRegion[key];
                      if (!val) return null;
                      const safe = POLLUTANT_SAFE[key];
                      const over = val > safe;
                      return (
                        <div
                          key={key}
                          className="rounded-lg p-2 text-center"
                          style={{
                            background: over ? `${getAQIColor(selectedRegion.aqi)}18` : 'rgba(255,255,255,0.04)',
                          }}
                        >
                          <div
                            className="text-sm font-bold"
                            style={{ color: over ? getAQIColor(selectedRegion.aqi) : '#22c55e' }}
                          >
                            {val}
                          </div>
                          <div className="text-[10px] text-slate-500">{POLLUTANT_LABELS[key]}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* 24h chart */}
                <div className="mt-3">
                  <div className="text-xs text-slate-500 mb-1">24-hour trend</div>
                  <AQIChart baseAQI={selectedRegion.aqi} />
                </div>
              </div>
            ) : (
              <div className="p-4 border-b border-white/10 flex-shrink-0">
                <p className="text-xs text-slate-500 text-center">
                  👆 Click anywhere on the globe to inspect air quality
                </p>
              </div>
            )}

            {/* Scrollable station list */}
            <div className="flex-1 overflow-y-auto p-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Most Polluted Regions
              </div>
              <div className="space-y-2">
                {topPolluted.map((station, i) => (
                  <StationCard
                    key={`${station.lat}-${station.lon}`}
                    station={station}
                    rank={i + 1}
                    onSelect={() =>
                      setSelectedRegion({
                        lat: station.lat,
                        lon: station.lon,
                        name: station.city || station.stationName || `Station ${i + 1}`,
                        aqi: station.aqi,
                        category: getAQICategory(station.aqi),
                        pm25: station.pm25,
                        pm10: station.pm10,
                        no2: station.no2,
                        so2: station.so2,
                        o3: station.o3,
                      })
                    }
                  />
                ))}
              </div>

              {/* Kids mode: empathy message */}
              {mode === 'kids' && (
                <div className="mt-4 rounded-xl p-4 border border-red-500/20 bg-red-500/10">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    🌍 Every day, millions of kids breathe air that makes them sick.
                    You can help by talking about it and encouraging clean energy! 💚
                  </p>
                </div>
              )}

              {mode === 'data' && (
                <div className="mt-4 rounded-xl p-3 bg-white/03 border border-white/05">
                  <div className="text-xs text-slate-500 font-mono">
                    <div>Data: WAQI / Mock fallback</div>
                    <div>Update interval: 10 min</div>
                    <div>Stations loaded: {aqiData.length}</div>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

function StationCard({
  station,
  rank,
  onSelect,
}: {
  station: AQIStation;
  rank: number;
  onSelect: () => void;
}) {
  const color = getAQIColor(station.aqi);
  const name = station.city || station.stationName || `Station ${rank}`;

  return (
    <button
      onClick={onSelect}
      className="w-full text-left rounded-lg p-3 hover:bg-white/05 transition-colors border border-transparent hover:border-white/10 group"
    >
      <div className="flex items-center gap-2">
        <span
          className="text-xs font-mono text-slate-600 w-4 flex-shrink-0"
        >
          #{rank}
        </span>
        <div
          className="w-2 h-2 rounded-full flex-shrink-0 breathe"
          style={{ background: color, boxShadow: `0 0 4px ${color}` }}
        />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-slate-300 truncate">{name}</div>
          {station.country && (
            <div className="text-[10px] text-slate-600">{station.country}</div>
          )}
        </div>
        <div
          className="text-sm font-bold flex-shrink-0"
          style={{ color }}
        >
          {station.aqi}
        </div>
      </div>

      {/* Mini bar */}
      <div className="mt-1.5 ml-8 h-0.5 bg-white/05 rounded-full">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(station.aqi / 5, 100)}%`,
            background: color,
          }}
        />
      </div>
    </button>
  );
}
