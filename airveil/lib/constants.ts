// AQI Breakpoints and Color Mapping
// Based on US EPA standard AQI scale

export type AQICategory =
  | 'Good'
  | 'Moderate'
  | 'Unhealthy for Sensitive Groups'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

export interface AQIStation {
  lat: number;
  lon: number;
  aqi: number;
  stationName?: string;
  city?: string;
  country?: string;
  pm25?: number;
  pm10?: number;
  no2?: number;
  so2?: number;
  o3?: number;
  timestamp?: string;
}

export interface WindVector {
  lat: number;
  lon: number;
  u: number; // East component m/s
  v: number; // North component m/s
  speed?: number;
}

// AQI color thresholds
export const AQI_THRESHOLDS = [
  { max: 50,  category: 'Good' as AQICategory,                         hex: '#00e400', rgb: [0,   228, 0]   },
  { max: 100, category: 'Moderate' as AQICategory,                     hex: '#ffff00', rgb: [255, 255, 0]   },
  { max: 150, category: 'Unhealthy for Sensitive Groups' as AQICategory, hex: '#ff7e00', rgb: [255, 126, 0]  },
  { max: 200, category: 'Unhealthy' as AQICategory,                    hex: '#ff0000', rgb: [255, 0,   0]   },
  { max: 300, category: 'Very Unhealthy' as AQICategory,               hex: '#8f3f97', rgb: [143, 63,  151] },
  { max: 500, category: 'Hazardous' as AQICategory,                    hex: '#7e0023', rgb: [126, 0,   35]  },
];

export function getAQIColor(aqi: number): string {
  for (const t of AQI_THRESHOLDS) {
    if (aqi <= t.max) return t.hex;
  }
  return AQI_THRESHOLDS[AQI_THRESHOLDS.length - 1].hex;
}

export function getAQIRGB(aqi: number): [number, number, number] {
  for (const t of AQI_THRESHOLDS) {
    if (aqi <= t.max) return t.rgb as [number, number, number];
  }
  return AQI_THRESHOLDS[AQI_THRESHOLDS.length - 1].rgb as [number, number, number];
}

export function getAQICategory(aqi: number): AQICategory {
  for (const t of AQI_THRESHOLDS) {
    if (aqi <= t.max) return t.category;
  }
  return 'Hazardous';
}

export function getAQINormalised(aqi: number): number {
  return Math.min(aqi / 500, 1.0);
}

// Smoothly interpolate RGB color between AQI thresholds
export function getAQIColorInterp(aqi: number): [number, number, number] {
  const clamped = Math.max(0, Math.min(500, aqi));
  const thresholds = AQI_THRESHOLDS;

  let lower = thresholds[0];
  let upper = thresholds[0];

  for (let i = 0; i < thresholds.length - 1; i++) {
    const lo = i === 0 ? 0 : thresholds[i - 1].max;
    const hi = thresholds[i].max;
    if (clamped >= lo && clamped <= hi) {
      lower = i === 0 ? thresholds[0] : thresholds[i - 1];
      upper = thresholds[i];
      const t = (clamped - lo) / (hi - lo);
      return [
        Math.round(lower.rgb[0] + (upper.rgb[0] - lower.rgb[0]) * t),
        Math.round(lower.rgb[1] + (upper.rgb[1] - lower.rgb[1]) * t),
        Math.round(lower.rgb[2] + (upper.rgb[2] - lower.rgb[2]) * t),
      ];
    }
  }
  return thresholds[thresholds.length - 1].rgb as [number, number, number];
}
