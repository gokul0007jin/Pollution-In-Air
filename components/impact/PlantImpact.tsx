'use client';

import { useAppStore } from '@/store/useAppStore';
import { getAQIColor } from '@/lib/constants';

interface Props {
  aqi: number;
}

export default function PlantImpact({ aqi }: Props) {
  const { mode } = useAppStore();
  const aqiColor = getAQIColor(aqi);
  const severity = Math.min(aqi / 500, 1);

  // How many stomata are clogged
  const stomataClogPct = Math.round(severity * 95);
  // Photosynthesis rate reduction
  const photoReduction = Math.round(severity * 80);
  // Acid rain intensity
  const acidRainIntensity = Math.round(severity * 70);

  // Generate clogged stomata circles
  const stomataData = Array.from({ length: 24 }, (_, i) => {
    const row = Math.floor(i / 6);
    const col = i % 6;
    const clogged = i < Math.round(severity * 24);
    return {
      x: 30 + col * 40,
      y: 60 + row * 45,
      clogged,
    };
  });

  return (
    <div className="p-6 space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* ── Panel 1: Leaf Cross-Section ── */}
        <div className="glass rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🔬</span>
            <h3 className="font-semibold text-white">
              {mode === 'kids' ? 'Leaf\'s Tiny Breathing Holes' : 'Stomatal Occlusion Model'}
            </h3>
          </div>

          {/* Leaf microscopic cross-section SVG */}
          <div className="flex justify-center">
            <svg viewBox="0 0 260 210" className="w-full h-48">
              <defs>
                <linearGradient id="leafGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#064e3b" />
                  <stop offset="100%" stopColor="#065f46" />
                </linearGradient>
                <linearGradient id="cellGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#059669" stopOpacity="0.2" />
                </linearGradient>
              </defs>

              {/* Leaf background */}
              <rect x="0" y="20" width="260" height="170" rx="8" fill="url(#leafGrad)" />

              {/* Upper epidermis */}
              <rect x="0" y="20" width="260" height="15" rx="4" fill="#047857" />
              <text x="130" y="31" textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="7" fontFamily="sans-serif">
                Upper epidermis
              </text>

              {/* Palisade mesophyll cells */}
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={i}>
                  <rect
                    x={10 + i * 42} y="38"
                    width="36" height="55"
                    rx="4"
                    fill="url(#cellGrad)"
                    stroke="#10b981"
                    strokeWidth="0.8"
                    opacity={1 - severity * 0.5}
                  />
                  {/* Chloroplast dots */}
                  {Array.from({ length: 4 }).map((_, j) => (
                    <circle
                      key={j}
                      cx={18 + i * 42 + (j % 2) * 18}
                      cy={50 + Math.floor(j / 2) * 22}
                      r="4"
                      fill="#22c55e"
                      opacity={1 - severity * 0.7}
                    />
                  ))}
                </g>
              ))}

              {/* Spongy mesophyll */}
              <text x="130" y="108" textAnchor="middle" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="sans-serif">
                Spongy mesophyll
              </text>

              {/* Lower epidermis */}
              <rect x="0" y="170" width="260" height="20" rx="4" fill="#047857" />

              {/* Stomata on lower epidermis */}
              {stomataData.slice(0, 6).map((s, i) => (
                <g key={i} transform={`translate(${10 + i * 42}, 170)`}>
                  {/* Guard cells */}
                  <ellipse cx="18" cy="4" rx="7" ry="4" fill={s.clogged ? aqiColor : '#064e3b'} />
                  {/* Pore (open if clean, closed if clogged) */}
                  {!s.clogged && (
                    <ellipse cx="18" cy="4" rx="3" ry="1.5" fill="#000" opacity="0.8" />
                  )}
                  {/* PM particle clogging */}
                  {s.clogged && (
                    <circle cx="18" cy="4" r="2.5" fill="#ff4444" opacity="0.8" />
                  )}
                </g>
              ))}

              {/* PM particles falling */}
              {Array.from({ length: Math.round(severity * 15) }).map((_, i) => {
                const px = 15 + (i % 8) * 32;
                const py = 22 + Math.random() * 140;
                return (
                  <circle
                    key={i}
                    cx={px} cy={py}
                    r="1.8"
                    fill="#ff4444"
                    opacity="0.7"
                    style={{
                      animation: `stomp ${1 + Math.random()}s ease ${Math.random() * 2}s forwards`,
                    }}
                  />
                );
              })}

              {/* Sunlight blocked */}
              {severity > 0.3 && (
                <>
                  <text x="130" y="15" textAnchor="middle" fill="rgba(251,191,36,0.4)" fontSize="8" fontFamily="sans-serif">
                    ☀️ Blocked by PM layer
                  </text>
                  {/* Smog layer above leaf */}
                  <rect x="0" y="0" width="260" height="22" rx="4"
                    fill={aqiColor}
                    opacity={severity * 0.35}
                  />
                </>
              )}

              {/* Acid rain drops */}
              {severity > 0.4 && Array.from({ length: Math.round(severity * 8) }).map((_, i) => {
                const dx = 20 + i * 32;
                return (
                  <g key={i}>
                    <ellipse cx={dx} cy={22} rx="4" ry="6" fill={aqiColor} opacity="0.5" />
                    <text x={dx} y="25" textAnchor="middle" fill="white" fontSize="5" fontFamily="sans-serif">H⁺</text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Stomata gauge */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Stomata blocked</span>
              <span style={{ color: aqiColor }}>{stomataClogPct}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${stomataClogPct}%`, background: aqiColor }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {mode === 'kids'
              ? `Plants breathe through tiny holes called stomata (like little mouths!). Pollution dust clogs these holes — plants can't breathe OR make food from sunlight. When plants suffer, animals that eat them suffer too! 🌱😢`
              : `PM2.5 deposition on leaf surfaces physically occludes ${stomataClogPct}% of stomatal apertures. Gas exchange (CO₂ intake, O₂ efflux) proportionally reduced. Concurrent SO₂/NOₓ absorption initiates foliar acidification: pH drop triggers chlorophyll degradation.`
            }
          </p>
        </div>

        {/* ── Panel 2: Photosynthesis & Acid Rain ── */}
        <div className="glass rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⚗️</span>
            <h3 className="font-semibold text-white">
              {mode === 'kids' ? 'Plants Making Less Food' : 'Photosynthesis Inhibition & Acid Deposition'}
            </h3>
          </div>

          {/* Photosynthesis equation visualizer */}
          <div className="rounded-xl bg-black/30 p-4">
            <div className="text-xs text-slate-500 mb-3 text-center">Photosynthesis equation</div>
            <div className="flex items-center justify-center gap-2 flex-wrap text-sm">
              <span className="flex items-center gap-1">
                <span className="text-yellow-400">☀️</span>
                <span className="text-slate-400 text-xs">Light</span>
              </span>
              <span className="text-slate-600">+</span>
              <span className="flex flex-col items-center">
                <span className="text-blue-400">6CO₂</span>
                <span
                  className="text-xs mt-0.5"
                  style={{ color: aqi > 150 ? aqiColor : '#94a3b8', fontSize: '10px' }}
                >
                  {aqi > 150 ? `↓${photoReduction}% blocked` : 'normal flow'}
                </span>
              </span>
              <span className="text-slate-600">+</span>
              <span className="text-blue-300">6H₂O</span>
              <span className="text-slate-600 mx-1">→</span>
              <span className="flex flex-col items-center">
                <span className="text-green-400">C₆H₁₂O₆</span>
                <span className="text-xs text-slate-500" style={{ fontSize: '10px' }}>Glucose (food)</span>
              </span>
              <span className="text-slate-600">+</span>
              <span className="flex flex-col items-center">
                <span className="text-green-300">6O₂</span>
                <span className="text-xs text-slate-500" style={{ fontSize: '10px' }}>Oxygen</span>
              </span>
            </div>

            {/* Photosynthesis rate bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Photosynthesis rate</span>
                <span style={{ color: aqi > 50 ? aqiColor : '#00e400' }}>
                  {Math.round(100 - photoReduction)}%
                </span>
              </div>
              <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 flex items-center"
                  style={{
                    width: `${100 - photoReduction}%`,
                    background: `linear-gradient(90deg, #22c55e, ${aqi > 150 ? aqiColor : '#22c55e'})`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Acid rain pH meter */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-base">🌧️</span>
              <span className="text-sm font-medium text-slate-300">
                {mode === 'kids' ? 'Acid Rain pH' : 'Wet Deposition Acidity'}
              </span>
            </div>
            <div className="relative h-6 rounded-full overflow-hidden"
              style={{ background: 'linear-gradient(90deg, #dc2626, #f97316, #eab308, #22c55e, #3b82f6, #6366f1, #8b5cf6)' }}
            >
              {/* pH scale marker */}
              <div
                className="absolute top-0 h-full w-0.5 bg-white"
                style={{ left: `${Math.max(5, 100 - severity * 60)}%`, transition: 'left 1s ease' }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-2">
                <span className="text-xs font-mono text-white">pH 0</span>
                <span className="text-xs font-mono text-white">pH 7</span>
                <span className="text-xs font-mono text-white">pH 14</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Current rain pH: ~{(7 - severity * 4).toFixed(1)}
              {severity > 0.4 && <span style={{ color: aqiColor }}> (Acidic — burning leaves)</span>}
            </p>
          </div>

          {/* Plant health states */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: mode === 'kids' ? 'Growth' : 'Biomass yield', value: 100 - photoReduction, unit: '%' },
              { label: mode === 'kids' ? 'O₂ output' : 'O₂ production', value: 100 - Math.round(severity * 65), unit: '%' },
              { label: mode === 'kids' ? 'Leaf health' : 'Chlorophyll', value: 100 - Math.round(severity * 75), unit: '%' },
            ].map((metric) => (
              <div key={metric.label} className="glass rounded-lg p-2 text-center">
                <div
                  className="text-lg font-bold"
                  style={{ color: metric.value < 60 ? aqiColor : metric.value < 80 ? '#fbbf24' : '#22c55e' }}
                >
                  {metric.value}
                  <span className="text-xs font-normal text-slate-500">{metric.unit}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{metric.label}</div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {mode === 'kids'
              ? `When plants can't photosynthesize, they make less oxygen AND less food. Forests disappear, animals lose their homes, and we have less clean air to breathe. It's a big cycle! 🌳➔🌬️➔😮‍💨`
              : `Combined effects: PM-induced stomatal blockage (${stomataClogPct}% closure) + UV attenuation by particulate haze + SO₂-catalyzed foliar acidification = net photosynthesis reduction of ${photoReduction}%. Global forest NPP (Net Primary Production) losses correlated with AQI >100 events documented in 23 of 30 boreal/tropical monitoring sites.`
            }
          </p>
        </div>
      </div>
    </div>
  );
}
