'use client';

import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { getAQIColor, getAQICategory } from '@/lib/constants';

interface Props {
  aqi: number;
  pm25?: number;
}

// PM2.5 particle that invades the lung animation
function PMParticle({ delay, x, y }: { delay: number; x: number; y: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r="2.5"
      fill="#ff4444"
      opacity="0.85"
      style={{
        animation: `stomp 1.5s ease ${delay}s forwards`,
      }}
    />
  );
}

export default function HumanImpact({ aqi, pm25 }: Props) {
  const { mode } = useAppStore();
  const severity = Math.min(aqi / 500, 1);
  const aqiColor = getAQIColor(aqi);
  const category = getAQICategory(aqi);

  // Number of PM particles correlates with AQI
  const particleCount = Math.round(severity * 18) + 2;

  const kidsMessages: Record<string, string> = {
    'Good': '😊 The air is clean! Your lungs work great today.',
    'Moderate': '😐 A little dusty. Sensitive friends might feel it.',
    'Unhealthy for Sensitive Groups': '😟 People with asthma need to be careful.',
    'Unhealthy': '😷 Tiny invisible particles are floating in the air. Time to wear a mask!',
    'Very Unhealthy': '🚨 The air has lots of tiny dust bits — they can get inside your blood!',
    'Hazardous': '☠️ Very dangerous! Stay inside. The air is like breathing smoke.',
  };

  const dataMessages: Record<string, string> = {
    'Good': 'PM2.5 levels within WHO guidelines (<15 µg/m³). Normal mucociliary clearance operative.',
    'Moderate': 'Elevated PM10/PM2.5. Ciliary transport mildly inhibited. Sensitive individuals: restrict strenuous outdoor activity.',
    'Unhealthy for Sensitive Groups': 'PM2.5 penetrates bronchioles. Increased oxidative stress markers. Asthmatics: bronchodilator on hand.',
    'Unhealthy': 'Ultrafine particles (<0.1µm) traverse alveolar membranes into systemic circulation. Cytokine cascade initiated.',
    'Very Unhealthy': 'Severe alveolar inflammation. PM2.5 particles crossing blood-brain barrier documented. Cardiovascular risk elevated 48%.',
    'Hazardous': 'Acute respiratory distress. VEGF-mediated vascular permeability increase. Emergency health advisory active.',
  };

  const lungFillPercent = Math.round(severity * 100);

  return (
    <div className="p-6">
      <div className="grid md:grid-cols-2 gap-6">
        {/* ── Left: Animated Lung SVG ── */}
        <div className="flex flex-col items-center">
          <div className="relative w-64 h-72">
            <svg viewBox="0 0 200 240" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <radialGradient id="lungGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor={aqiColor} stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#0d1b2a" stopOpacity="0.8" />
                </radialGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Trachea */}
              <rect x="93" y="5" width="14" height="55" rx="7" fill="#2a5a8a" stroke="#4a9aca" strokeWidth="1" />

              {/* Left Lung */}
              <ellipse
                cx="70" cy="145" rx="52" ry="78"
                fill="url(#lungGrad)"
                stroke={aqiColor}
                strokeWidth="1.5"
                style={{ filter: aqi > 100 ? `drop-shadow(0 0 6px ${aqiColor})` : 'none' }}
              />

              {/* Right Lung */}
              <ellipse
                cx="130" cy="145" rx="52" ry="78"
                fill="url(#lungGrad)"
                stroke={aqiColor}
                strokeWidth="1.5"
                style={{ filter: aqi > 100 ? `drop-shadow(0 0 6px ${aqiColor})` : 'none' }}
              />

              {/* Bronchi */}
              <path d="M 100 58 Q 80 80 70 100" stroke="#4a9aca" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M 100 58 Q 120 80 130 100" stroke="#4a9aca" strokeWidth="4" fill="none" strokeLinecap="round" />

              {/* Alveoli clusters */}
              {[
                [55, 120], [65, 140], [50, 155], [75, 160], [60, 175],
                [130, 120], [140, 140], [120, 155], [145, 160], [130, 175],
              ].map(([cx, cy], i) => (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r="8"
                  fill="none"
                  stroke="#4a9aca"
                  strokeWidth="0.8"
                  opacity="0.7"
                />
              ))}

              {/* PM2.5 particles invading */}
              {Array.from({ length: particleCount }).map((_, i) => {
                const side = i % 2 === 0 ? 70 : 130;
                const px = side + (Math.random() - 0.5) * 40;
                const py = 100 + i * 8;
                return (
                  <PMParticle
                    key={i}
                    delay={i * 0.3}
                    x={parseFloat(px.toFixed(1))}
                    y={parseFloat(py.toFixed(1))}
                  />
                );
              })}

              {/* Bloodstream crossing indicator */}
              {aqi > 150 && (
                <>
                  <circle cx="65" cy="195" r="4" fill="#ff2200" opacity="0.9" />
                  <circle cx="135" cy="195" r="4" fill="#ff2200" opacity="0.9" />
                  <text x="100" y="220" textAnchor="middle" fill="#ff4444" fontSize="8" fontFamily="sans-serif">
                    Entering bloodstream
                  </text>
                </>
              )}

              {/* Healthy breathing indicator */}
              {aqi <= 50 && (
                <text x="100" y="215" textAnchor="middle" fill="#00e400" fontSize="8" fontFamily="sans-serif">
                  ✓ Clean air
                </text>
              )}
            </svg>
          </div>

          {/* Lung capacity gauge */}
          <div className="w-full mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Lung efficiency</span>
              <span style={{ color: aqiColor }}>{Math.round(100 - severity * 40)}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${100 - severity * 40}%`,
                  background: `linear-gradient(90deg, #00e400, ${aqiColor})`,
                }}
              />
            </div>
          </div>
        </div>

        {/* ── Right: Info Panel ── */}
        <div className="space-y-5">
          {/* AQI severity badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold"
            style={{ backgroundColor: `${aqiColor}22`, border: `1px solid ${aqiColor}66`, color: aqiColor }}
          >
            <div className="w-2 h-2 rounded-full breathe" style={{ background: aqiColor }} />
            {category}
          </div>

          {/* Message */}
          <div className="glass rounded-xl p-4">
            <p className="text-sm leading-relaxed" style={{ color: mode === 'kids' ? '#94d2bd' : '#94a3b8' }}>
              {mode === 'kids' ? kidsMessages[category] : dataMessages[category]}
            </p>
          </div>

          {/* Data mode: pollutant breakdown */}
          {mode === 'data' && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Pollutant Breakdown
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'PM2.5', value: pm25, unit: 'µg/m³', safe: 15 },
                  { label: 'AQI Index', value: aqi, unit: '', safe: 50 },
                ].map((item) => (
                  <div key={item.label} className="glass rounded-lg p-3">
                    <div className="text-xs text-slate-500">{item.label}</div>
                    <div
                      className="text-xl font-bold mt-1"
                      style={{ color: item.value && item.value > item.safe ? aqiColor : '#00e400' }}
                    >
                      {item.value ?? '—'}
                      <span className="text-xs font-normal text-slate-500 ml-1">{item.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Health risks */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              {mode === 'kids' ? 'What happens?' : 'Clinical risks'}
            </h3>
            <div className="space-y-2">
              {getHealthRisks(aqi, mode).map((risk, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="text-base leading-snug">{risk.emoji}</span>
                  <span>{risk.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Protective action */}
          {aqi > 50 && (
            <div className="rounded-xl p-4 border" style={{ borderColor: `${aqiColor}44`, backgroundColor: `${aqiColor}11` }}>
              <h4 className="text-xs font-semibold mb-2" style={{ color: aqiColor }}>
                {mode === 'kids' ? '🛡️ Protect Yourself!' : '⚕ Clinical Recommendation'}
              </h4>
              <p className="text-xs text-slate-400">
                {getRecommendation(aqi, mode)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function getHealthRisks(aqi: number, mode: string) {
  if (mode === 'kids') {
    if (aqi <= 50) return [
      { emoji: '✅', text: 'Your lungs breathe freely' },
      { emoji: '🏃', text: 'Great day to play outside!' },
    ];
    if (aqi <= 100) return [
      { emoji: '😤', text: 'You might sneeze more than usual' },
      { emoji: '👁️', text: 'Eyes could feel a little itchy' },
    ];
    if (aqi <= 150) return [
      { emoji: '😮‍💨', text: 'Harder to breathe when running' },
      { emoji: '🤧', text: 'Coughing and runny nose more likely' },
    ];
    if (aqi <= 200) return [
      { emoji: '🫁', text: 'Tiny dust bits entering your lungs' },
      { emoji: '💓', text: 'Heart works harder to get oxygen' },
      { emoji: '🧠', text: 'Harder to concentrate at school' },
    ];
    return [
      { emoji: '☠️', text: 'Air is like breathing inside a fire' },
      { emoji: '🏥', text: 'Hospital visits go way up on days like this' },
      { emoji: '🌍', text: 'Animals and plants are suffering too' },
    ];
  } else {
    if (aqi <= 50) return [
      { emoji: '✅', text: 'Normal pulmonary function expected' },
      { emoji: '✅', text: 'No cardiovascular strain' },
    ];
    if (aqi <= 100) return [
      { emoji: '⚠️', text: 'Mild mucosal irritation in sensitive individuals' },
      { emoji: '⚠️', text: 'Slight reduction in FEV1 in asthmatics' },
    ];
    if (aqi <= 150) return [
      { emoji: '🔴', text: 'Bronchial inflammation markers elevated' },
      { emoji: '🔴', text: 'PM10 bypasses nasal filtration' },
    ];
    if (aqi <= 200) return [
      { emoji: '⛔', text: 'PM2.5 penetrates alveoli; systemic inflammation' },
      { emoji: '⛔', text: 'Oxidative stress; endothelial dysfunction risk' },
      { emoji: '⛔', text: 'Cognitive performance reduction documented (-4%)' },
    ];
    return [
      { emoji: '☠️', text: 'ARDS risk. Alveolar macrophage overwhelm' },
      { emoji: '☠️', text: 'PM0.1 crossing BBB; neuroinflammation risk' },
      { emoji: '☠️', text: 'Acute MI risk +40%; cytokine storm possible' },
    ];
  }
}

function getRecommendation(aqi: number, mode: string): string {
  if (mode === 'kids') {
    if (aqi <= 100) return 'Sensitive kids should take breaks indoors during heavy activity.';
    if (aqi <= 150) return 'Play inside today! Keep windows closed. Drink lots of water.';
    if (aqi <= 200) return 'Wear a mask if you MUST go outside. Do not run or exercise outdoors.';
    return 'STAY INSIDE. Keep windows sealed. Use an air purifier if you have one!';
  } else {
    if (aqi <= 100) return 'Sensitive groups (asthma, COPD, CVD) should limit prolonged outdoor exertion.';
    if (aqi <= 150) return 'General public: limit outdoor activity. N95 mask recommended for transit.';
    if (aqi <= 200) return 'Avoid outdoor exposure. N95/P100 respirator mandatory if outside. Seek filtered indoor spaces.';
    return 'Health emergency. Remain indoors with HEPA filtration. Seek medical attention if experiencing dyspnea.';
  }
}
