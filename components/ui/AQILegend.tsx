'use client';

import { AQI_THRESHOLDS } from '@/lib/constants';

export default function AQILegend() {
  return (
    <div className="absolute bottom-6 left-6 z-20">
      <div className="glass rounded-xl px-4 py-3 min-w-[180px]">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          AQI Scale
        </div>

        <div className="space-y-1.5">
          {AQI_THRESHOLDS.map((t, i) => {
            const min = i === 0 ? 0 : AQI_THRESHOLDS[i - 1].max + 1;
            return (
              <div key={t.category} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{
                    backgroundColor: t.hex,
                    boxShadow: `0 0 4px ${t.hex}66`,
                  }}
                />
                <div className="flex-1 min-w-0">
                  <span className="text-xs text-slate-300 truncate block">
                    {t.category.length > 22
                      ? t.category.replace('Unhealthy for Sensitive Groups', 'USG')
                      : t.category}
                  </span>
                </div>
                <span className="text-xs text-slate-500 font-mono flex-shrink-0">
                  {min}–{t.max}
                </span>
              </div>
            );
          })}
        </div>

        {/* Gradient bar */}
        <div
          className="mt-3 h-2 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, #00e400, #ffff00, #ff7e00, #ff0000, #8f3f97, #7e0023)',
          }}
        />
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-slate-500">Good</span>
          <span className="text-[10px] text-slate-500">Hazardous</span>
        </div>

        <p className="text-[10px] text-slate-600 mt-2">
          Click the globe to inspect a region
        </p>
      </div>
    </div>
  );
}
