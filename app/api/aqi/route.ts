import { NextRequest, NextResponse } from 'next/server';
import { AQIStation } from '@/lib/constants';

// Mock data for cities around the world (used when no API key is configured)
const MOCK_AQI_DATA: AQIStation[] = [
  { lat: 28.6, lon: 77.2,  aqi: 185, city: 'New Delhi',      country: 'IN', pm25: 135, pm10: 210, no2: 48, so2: 12 },
  { lat: 39.9, lon: 116.4, aqi: 142, city: 'Beijing',         country: 'CN', pm25: 98,  pm10: 145, no2: 52, so2: 18 },
  { lat: 31.2, lon: 121.5, aqi: 108, city: 'Shanghai',        country: 'CN', pm25: 72,  pm10: 110, no2: 40, so2: 14 },
  { lat: 23.7, lon: 90.4,  aqi: 168, city: 'Dhaka',           country: 'BD', pm25: 118, pm10: 178, no2: 35, so2: 8  },
  { lat: 33.7, lon: 73.0,  aqi: 155, city: 'Islamabad',       country: 'PK', pm25: 108, pm10: 162, no2: 28, so2: 10 },
  { lat: 24.9, lon: 67.0,  aqi: 172, city: 'Karachi',         country: 'PK', pm25: 122, pm10: 185, no2: 58, so2: 22 },
  { lat: 13.0, lon: 80.3,  aqi: 95,  city: 'Chennai',         country: 'IN', pm25: 58,  pm10: 88,  no2: 22, so2: 6  },
  { lat: 19.1, lon: 72.9,  aqi: 118, city: 'Mumbai',          country: 'IN', pm25: 78,  pm10: 115, no2: 38, so2: 11 },
  { lat: 12.9, lon: 77.6,  aqi: 72,  city: 'Bangalore',       country: 'IN', pm25: 42,  pm10: 65,  no2: 18, so2: 5  },
  { lat: 40.7, lon: -74.0, aqi: 42,  city: 'New York',        country: 'US', pm25: 22,  pm10: 35,  no2: 28, so2: 4  },
  { lat: 34.1, lon: -118.2,aqi: 88,  city: 'Los Angeles',     country: 'US', pm25: 52,  pm10: 80,  no2: 48, so2: 8  },
  { lat: 41.9, lon: -87.6, aqi: 55,  city: 'Chicago',         country: 'US', pm25: 30,  pm10: 48,  no2: 22, so2: 5  },
  { lat: 51.5, lon: -0.1,  aqi: 48,  city: 'London',          country: 'GB', pm25: 25,  pm10: 38,  no2: 32, so2: 3  },
  { lat: 48.9, lon: 2.3,   aqi: 55,  city: 'Paris',           country: 'FR', pm25: 28,  pm10: 42,  no2: 35, so2: 4  },
  { lat: 52.5, lon: 13.4,  aqi: 45,  city: 'Berlin',          country: 'DE', pm25: 20,  pm10: 32,  no2: 28, so2: 3  },
  { lat: 35.7, lon: 139.7, aqi: 62,  city: 'Tokyo',           country: 'JP', pm25: 32,  pm10: 55,  no2: 25, so2: 4  },
  { lat: 37.6, lon: 127.0, aqi: 78,  city: 'Seoul',           country: 'KR', pm25: 45,  pm10: 72,  no2: 30, so2: 7  },
  { lat: -23.5,lon: -46.6, aqi: 68,  city: 'São Paulo',       country: 'BR', pm25: 38,  pm10: 58,  no2: 42, so2: 9  },
  { lat: -33.9,lon: 18.4,  aqi: 35,  city: 'Cape Town',       country: 'ZA', pm25: 15,  pm10: 25,  no2: 12, so2: 2  },
  { lat: 30.0, lon: 31.2,  aqi: 128, city: 'Cairo',           country: 'EG', pm25: 85,  pm10: 130, no2: 45, so2: 15 },
  { lat: 6.5,  lon: 3.4,   aqi: 98,  city: 'Lagos',           country: 'NG', pm25: 62,  pm10: 92,  no2: 32, so2: 12 },
  { lat: -1.3, lon: 36.8,  aqi: 58,  city: 'Nairobi',         country: 'KE', pm25: 30,  pm10: 48,  no2: 18, so2: 5  },
  { lat: 55.8, lon: 37.6,  aqi: 72,  city: 'Moscow',          country: 'RU', pm25: 42,  pm10: 65,  no2: 38, so2: 8  },
  { lat: 1.3,  lon: 103.8, aqi: 52,  city: 'Singapore',       country: 'SG', pm25: 28,  pm10: 42,  no2: 20, so2: 4  },
  { lat: 25.2, lon: 55.3,  aqi: 88,  city: 'Dubai',           country: 'AE', pm25: 55,  pm10: 85,  no2: 28, so2: 8  },
  { lat: 22.3, lon: 114.2, aqi: 65,  city: 'Hong Kong',       country: 'HK', pm25: 35,  pm10: 58,  no2: 32, so2: 6  },
  { lat: 3.1,  lon: 101.7, aqi: 70,  city: 'Kuala Lumpur',    country: 'MY', pm25: 40,  pm10: 62,  no2: 22, so2: 5  },
  { lat: 13.8, lon: 100.5, aqi: 85,  city: 'Bangkok',         country: 'TH', pm25: 52,  pm10: 80,  no2: 38, so2: 9  },
  { lat: 10.8, lon: 106.7, aqi: 95,  city: 'Ho Chi Minh City',country: 'VN', pm25: 60,  pm10: 92,  no2: 28, so2: 7  },
  { lat: -37.8,lon: 144.9, aqi: 28,  city: 'Melbourne',       country: 'AU', pm25: 10,  pm10: 18,  no2: 8,  so2: 1  },
  { lat: -33.9,lon: 151.2, aqi: 32,  city: 'Sydney',          country: 'AU', pm25: 12,  pm10: 22,  no2: 10, so2: 2  },
  { lat: 43.7, lon: -79.4, aqi: 38,  city: 'Toronto',         country: 'CA', pm25: 18,  pm10: 28,  no2: 22, so2: 3  },
  { lat: 45.5, lon: -73.6, aqi: 42,  city: 'Montreal',        country: 'CA', pm25: 22,  pm10: 32,  no2: 18, so2: 3  },
  { lat: 19.4, lon: -99.1, aqi: 148, city: 'Mexico City',     country: 'MX', pm25: 102, pm10: 152, no2: 62, so2: 18 },
  { lat: -12.1,lon: -77.0, aqi: 68,  city: 'Lima',            country: 'PE', pm25: 38,  pm10: 58,  no2: 25, so2: 6  },
];

// Add small random variation to simulate real-time fluctuation
function addVariation(data: AQIStation[]): AQIStation[] {
  return data.map((s) => ({
    ...s,
    aqi: Math.max(5, Math.round(s.aqi + (Math.random() - 0.5) * 20)),
    pm25: s.pm25 ? Math.max(2, Math.round(s.pm25 + (Math.random() - 0.5) * 15)) : undefined,
    timestamp: new Date().toISOString(),
  }));
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  const apiKey = process.env.WAQI_API_KEY;

  // If API key is configured, proxy to WAQI
  if (apiKey && apiKey !== 'YOUR_WAQI_API_KEY_HERE') {
    try {
      // Fetch station near specific coordinates
      if (lat && lon) {
        const url = `https://api.waqi.info/feed/geo:${lat};${lon}/?token=${apiKey}`;
        const res = await fetch(url, { next: { revalidate: 600 } });
        const json = await res.json();

        if (json.status === 'ok') {
          const d = json.data;
          const station: AQIStation = {
            lat: d.city?.geo?.[0] ?? parseFloat(lat),
            lon: d.city?.geo?.[1] ?? parseFloat(lon),
            aqi: d.aqi,
            stationName: d.city?.name,
            pm25: d.iaqi?.pm25?.v,
            pm10: d.iaqi?.pm10?.v,
            no2: d.iaqi?.no2?.v,
            so2: d.iaqi?.so2?.v,
            o3: d.iaqi?.o3?.v,
            timestamp: d.time?.iso,
          };
          return NextResponse.json({ stations: [station], source: 'waqi' });
        }
      }

      // Fetch multiple stations globally (uses bounds or search)
      const mapUrl = `https://api.waqi.info/map/bounds/?latlng=-90,-180,90,180&networks=all&token=${apiKey}`;
      const mapRes = await fetch(mapUrl, { next: { revalidate: 600 } });
      const mapJson = await mapRes.json();

      if (mapJson.status === 'ok') {
        const stations: AQIStation[] = mapJson.data
          .filter((s: any) => typeof s.aqi === 'number')
          .map((s: any) => ({
            lat: s.lat,
            lon: s.lon,
            aqi: s.aqi,
            stationName: s.station?.name,
            timestamp: s.station?.time,
          }));
        return NextResponse.json({ stations, source: 'waqi' });
      }
    } catch (error) {
      console.error('WAQI API error, falling back to mock:', error);
    }
  }

  // Return mock data with variation
  return NextResponse.json({
    stations: addVariation(MOCK_AQI_DATA),
    source: 'mock',
    notice: 'Using demo data. Add WAQI_API_KEY to .env.local for real data.',
  });
}
