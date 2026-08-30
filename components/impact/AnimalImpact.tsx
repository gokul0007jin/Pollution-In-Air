'use client';

import { useAppStore } from '@/store/useAppStore';
import { getAQIColor } from '@/lib/constants';

interface Props {
  aqi: number;
}

export default function AnimalImpact({ aqi }: Props) {
  const { mode } = useAppStore();
  const aqiColor = getAQIColor(aqi);
  const severity = Math.min(aqi / 500, 1);
  const ozoneDisruption = Math.round(severity * 90);
  const beeDisorientation = Math.round(severity * 80);

  return (
    <div className="p-6 space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* ── Panel 1: Bird Navigation ── */}
        <div className="glass rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦅</span>
            <h3 className="font-semibold text-white">
              {mode === 'kids' ? 'Birds Get Lost!' : 'Avian Magnetoreception Disruption'}
            </h3>
          </div>

          {/* Bird compass SVG */}
          <div className="flex justify-center">
            <svg viewBox="0 0 200 200" className="w-48 h-48">
              <defs>
                <radialGradient id="smogGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={aqiColor} stopOpacity={severity * 0.6} />
                  <stop offset="100%" stopColor="#0d1b2a" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Compass ring */}
              <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
              <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />

              {/* Cardinal directions */}
              {[
                { label: 'N', x: 100, y: 22 },
                { label: 'S', x: 100, y: 182 },
                { label: 'E', x: 178, y: 102 },
                { label: 'W', x: 22, y: 102 },
              ].map((d) => (
                <text key={d.label} x={d.x} y={d.y} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="12" fontFamily="sans-serif">
                  {d.label}
                </text>
              ))}

              {/* True north pointer (clear air) */}
              <polygon
                points="100,35 95,100 105,100"
                fill="rgba(0,228,0,0.7)"
                opacity={1 - severity * 0.8}
              />

              {/* Confused compass needles (pollution) */}
              {severity > 0.2 && Array.from({ length: Math.round(severity * 5) }).map((_, i) => {
                const angle = (i * 60 + Date.now() * 0.001 * 30) % 360;
                const rad = (angle * Math.PI) / 180;
                const x2 = 100 + Math.sin(rad) * 55;
                const y2 = 100 - Math.cos(rad) * 55;
                return (
                  <line
                    key={i}
                    x1="100" y1="100"
                    x2={x2} y2={y2}
                    stroke={aqiColor}
                    strokeWidth="1.5"
                    opacity={0.3 + i * 0.1}
                    style={{ animation: `spin ${2 + i}s linear infinite` }}
                  />
                );
              })}

              {/* Smog overlay */}
              <circle cx="100" cy="100" r="80" fill="url(#smogGrad)" />

              {/* Bird silhouette */}
              <path
                d="M 85 95 Q 100 85 115 95 Q 100 100 85 95 Z"
                fill="white"
                opacity="0.9"
              />
              <circle cx="113" cy="93" r="3" fill="white" opacity="0.9" />

              {/* Disorientation arc */}
              {severity > 0.3 && (
                <path
                  d="M 80 80 Q 100 65 120 80"
                  fill="none"
                  stroke={aqiColor}
                  strokeWidth="2"
                  strokeDasharray="5,3"
                  opacity="0.8"
                />
              )}
            </svg>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Navigation accuracy</span>
              <span style={{ color: aqiColor }}>{100 - beeDisorientation}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${100 - beeDisorientation}%`, background: `linear-gradient(90deg, #00e400, ${aqiColor})` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {mode === 'kids'
              ? `Birds use the Earth's magnetic field like a GPS. Smog and pollution scramble these signals — they fly in wrong directions and can't find home! ${aqi > 150 ? '🦅 Many birds are getting lost right now.' : ''}`
              : `Fine particulate matter and NOₓ interfere with cryptochrome-based magnetoreception in the avian eye. At PM2.5 >${Math.round(severity * 120)} µg/m³, migratory navigation errors increase by ${beeDisorientation}%, leading to population dispersal failures and breeding site misidentification.`
            }
          </p>
        </div>

        {/* ── Panel 2: Bee Scent Disruption ── */}
        <div className="glass rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐝</span>
            <h3 className="font-semibold text-white">
              {mode === 'kids' ? 'Bees Can\'t Smell Flowers!' : 'Pollinator Olfactory Masking'}
            </h3>
          </div>

          {/* Scent trail SVG */}
          <div className="flex justify-center">
            <svg viewBox="0 0 200 180" className="w-48 h-44">
              {/* Flower */}
              {[0, 60, 120, 180, 240, 300].map((angle, i) => {
                const rad = (angle * Math.PI) / 180;
                const px = 160 + Math.cos(rad) * 12;
                const py = 60 + Math.sin(rad) * 12;
                return (
                  <ellipse
                    key={i}
                    cx={px} cy={py}
                    rx="8" ry="5"
                    fill="#f472b6"
                    opacity={1 - severity * 0.6}
                    transform={`rotate(${angle}, ${px}, ${py})`}
                  />
                );
              })}
              <circle cx="160" cy="60" r="8" fill="#fbbf24" opacity={1 - severity * 0.6} />

              {/* Scent trails (curvy paths from flower) */}
              {[
                'M 155 60 Q 130 40 120 60 Q 110 80 90 70',
                'M 160 55 Q 145 30 130 35 Q 115 40 100 55',
                'M 165 60 Q 148 45 135 50 Q 118 60 105 75',
              ].map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#f472b6"
                  strokeWidth="1.5"
                  strokeDasharray="4,3"
                  opacity={Math.max(0.05, 0.7 - severity * 0.65)}
                  style={{ animation: `fadeFlow ${2 + i * 0.5}s linear infinite` }}
                />
              ))}

              {/* Ozone molecules (O₃) disrupting scent */}
              {severity > 0.2 && Array.from({ length: Math.round(severity * 12) }).map((_, i) => (
                <g key={i} transform={`translate(${90 + (i % 4) * 18}, ${50 + Math.floor(i / 4) * 18})`}>
                  <circle cx="0" cy="0" r="4" fill={aqiColor} opacity="0.5" />
                  <text x="0" y="4" textAnchor="middle" fill="white" fontSize="5" fontFamily="sans-serif">O₃</text>
                </g>
              ))}

              {/* Bee body */}
              <ellipse cx="55" cy="110" rx="14" ry="8" fill="#fbbf24" />
              {[1, 2, 3].map((i) => (
                <line key={i} x1={45 + i * 5} y1="103" x2={45 + i * 5} y2="118" stroke="#1a1a1a" strokeWidth="1.5" />
              ))}
              {/* Wings */}
              <ellipse cx="52" cy="103" rx="12" ry="5" fill="rgba(255,255,255,0.4)" transform="rotate(-20,52,103)" />
              <ellipse cx="58" cy="103" rx="12" ry="5" fill="rgba(255,255,255,0.3)" transform="rotate(20,58,103)" />

              {/* Question mark (confused bee) */}
              {severity > 0.3 && (
                <text x="75" y="100" fill={aqiColor} fontSize="18" fontFamily="sans-serif" fontWeight="bold" opacity="0.9">?</text>
              )}

              {/* Lost arrow (bee going wrong way) */}
              {severity > 0.5 && (
                <path d="M 68 110 L 30 130" stroke={aqiColor} strokeWidth="2" markerEnd="url(#arrowRed)" opacity="0.8" />
              )}
            </svg>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Scent signal strength</span>
              <span style={{ color: aqiColor }}>{100 - ozoneDisruption}%</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${100 - ozoneDisruption}%`, background: `linear-gradient(90deg, #00e400, ${aqiColor})` }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {mode === 'kids'
              ? `Flowers make special smell-signals called scent trails to guide bees. But ozone in polluted air BREAKS these scent signals! Bees can't follow them — fewer flowers get pollinated — less fruit and food for everyone! 🌸🐝❌`
              : `Ground-level ozone (O₃) rapidly oxidizes volatile floral terpenes (linalool, β-ocimene) at concentrations >40 ppb. At current levels, bee foraging efficiency drops ${ozoneDisruption}%. Downstream: 35% of global food crops depend on pollinators. Cascading food-chain collapse risk in sustained high-ozone events.`
            }
          </p>
        </div>
      </div>

      {/* Food chain cascade indicator */}
      {aqi > 100 && (
        <div className="glass rounded-xl p-4">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            {mode === 'kids' ? '🌍 The Domino Effect' : 'Trophic Cascade Risk'}
          </h4>
          <div className="flex items-center gap-2 flex-wrap">
            {['🌸 Flowers', '➔', '🐝 Bees', '➔', '🍎 Food crops', '➔', '🦁 Animals', '➔', '🧑 Humans'].map((item, i) => (
              <span
                key={i}
                className="text-sm"
                style={{
                  color: item === '➔' ? '#334155' : i > (2 - severity * 2) * 2 ? aqiColor : '#94a3b8',
                  opacity: item === '➔' ? 0.5 : 1,
                }}
              >
                {item}
              </span>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {mode === 'kids'
              ? 'When bees can\'t find flowers, less food grows for ALL animals!'
              : `Current ozone levels disrupt ${ozoneDisruption}% of pollination signals. Estimated downstream food supply impact in highly exposed regions: significant.`
            }
          </p>
        </div>
      )}
    </div>
  );
}
