import { NextRequest, NextResponse } from 'next/server';
import { WindVector } from '@/lib/constants';

// Synthetic wind field for global coverage (mock)
// Generates a plausible wind pattern using simplified atmospheric circulation
function generateMockWindField(): WindVector[] {
  const vectors: WindVector[] = [];
  const latStep = 5;
  const lonStep = 5;

  for (let lat = -85; lat <= 85; lat += latStep) {
    for (let lon = -180; lon <= 180; lon += lonStep) {
      const latRad = (lat * Math.PI) / 180;

      // Simplified Hadley/Ferrel/Polar cell model
      let u = 0;
      let v = 0;

      const absLat = Math.abs(lat);

      if (absLat < 30) {
        // Trade winds: easterly near equator
        u = -4 - Math.sin(latRad * 2) * 3;
        v = Math.sin((lon * Math.PI) / 180) * 1.5;
      } else if (absLat < 60) {
        // Westerlies in mid-latitudes
        u = 5 + Math.cos(latRad) * 6;
        v = Math.cos((lon * Math.PI) / 90) * 2;
      } else {
        // Polar easterlies
        u = -2 - Math.random() * 2;
        v = Math.sin((lon * Math.PI) / 120) * 1;
      }

      // Add turbulence / local variation
      u += (Math.random() - 0.5) * 2;
      v += (Math.random() - 0.5) * 2;

      // Equatorial convergence zone
      if (absLat < 5) {
        v += Math.sin((lon * Math.PI) / 60) * 2;
      }

      // Jet stream signature ~45-60 degrees
      if (absLat > 40 && absLat < 65) {
        u += 8 * Math.exp(-((absLat - 52) ** 2) / 50);
      }

      vectors.push({
        lat,
        lon,
        u: parseFloat(u.toFixed(2)),
        v: parseFloat(v.toFixed(2)),
        speed: Math.sqrt(u * u + v * v),
      });
    }
  }

  return vectors;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (apiKey && apiKey !== 'YOUR_OPENWEATHER_API_KEY_HERE') {
    try {
      if (lat && lon) {
        // Fetch local wind data
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
        const res = await fetch(url, { next: { revalidate: 600 } });
        const json = await res.json();

        if (json.wind) {
          const speedMps = json.wind.speed;
          const dirDeg = json.wind.deg ?? 0;
          const dirRad = ((dirDeg - 180) * Math.PI) / 180;
          const u = speedMps * Math.sin(dirRad);
          const v = speedMps * Math.cos(dirRad);

          return NextResponse.json({
            vectors: [{ lat: parseFloat(lat), lon: parseFloat(lon), u, v, speed: speedMps }],
            source: 'openweather',
          });
        }
      }
    } catch (error) {
      console.error('OpenWeather error, falling back to mock:', error);
    }
  }

  // Return synthetic global wind field
  return NextResponse.json({
    vectors: generateMockWindField(),
    source: 'mock',
    notice: 'Using synthetic wind field. Add OPENWEATHER_API_KEY to .env.local for real data.',
  });
}
