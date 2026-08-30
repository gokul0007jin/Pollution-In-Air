# AirVeil 🌍💨 — See the Invisible

> **A cinematic, real-time 3D web application that makes air pollution visible — and personal.**

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![Three.js](https://img.shields.io/badge/Three.js-r167-orange?logo=three.js)](https://threejs.org)
[![React Three Fiber](https://img.shields.io/badge/R3F-8-blue)](https://docs.pmnd.rs/react-three-fiber)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-cyan?logo=tailwindcss)](https://tailwindcss.com)

---

## ✨ What is AirVeil?

AirVeil is a high-performance, full-stack web application that transforms invisible air pollution data into a breathtaking visual experience. It features:

- 🌐 **Real-time 3D Earth** — A photorealistic rotating globe with a custom GLSL shader rendering an AQI heatmap using the EPA standard color scale (Green → Hazardous Maroon).
- 💨 **40,000 Wind Particles** — GPU-accelerated point sprites that flow across the globe, dynamically inheriting the color of the pollution zones they pass through.
- 🔬 **Impact Lens** — Click any region to open an interactive biological cross-section showing how pollution affects **humans** (lungs, bloodstream), **animals** (bird navigation, bee scent trails), and **plants** (stomata clogging, photosynthesis inhibition).
- 👧👨‍💼 **Explorer / Data Mode** — Toggle between visual storytelling for kids and precise clinical data for professionals.
- 📍 **Geolocation Auto-Spin** — On load, the globe automatically spins to your city and shows your local AQI.
- 📊 **D3.js Charts** — 24-hour AQI trend chart with rush-hour pattern modeling.
- ✨ **Post-processing** — Bloom glow on hazardous zones, vignette, and star field.

---

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- **Node.js** 18+ ([Download](https://nodejs.org))
- **npm** 9+ (included with Node.js)

### 1. Install Dependencies
```bash
cd airveil
npm install
```

### 2. Download Earth Textures (Optional but recommended)
```bash
node scripts/download-textures.js
```
> If this fails or you skip it, the globe uses a built-in procedural texture and still works perfectly.

### 3. Configure API Keys (Optional — app works without them)
```bash
# Copy the example file
cp .env.local.example .env.local

# Then edit .env.local with your keys (see section below)
```

### 4. Start the Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser. 🎉

---

## 🔑 API Key Setup

The app runs in **demo mode** with 35 pre-loaded world cities and synthetic wind data out of the box. To enable real-time global data:

### Option A: WAQI (World Air Quality Index) — Recommended
> Covers 15,000+ monitoring stations worldwide. Free tier: 1,000 requests/day.

1. Visit [https://aqicn.org/data-platform/token/](https://aqicn.org/data-platform/token/)
2. Enter your email → receive a free API token instantly
3. Open `.env.local` and replace:
   ```
   WAQI_API_KEY=YOUR_WAQI_API_KEY_HERE
   ```
   with:
   ```
   WAQI_API_KEY=your-actual-token-here
   ```

### Option B: OpenWeatherMap — For Real Wind Data
> Free tier: 1,000 requests/day.

1. Visit [https://home.openweathermap.org/api_keys](https://home.openweathermap.org/api_keys)
2. Sign up for a free account → your API key appears on the dashboard
3. Open `.env.local` and replace:
   ```
   OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY_HERE
   ```
   with:
   ```
   OPENWEATHER_API_KEY=your-actual-key-here
   ```

> ⚠️ **Security**: Your `.env.local` file is listed in `.gitignore` and is **never** sent to the browser. All API calls are proxied through Next.js server-side Route Handlers.

---

## 📦 Building for Production

```bash
npm run build
npm start
```

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel deploy
```
Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

### Deploy to Netlify
```bash
npm run build
# Deploy the .next/ folder
```

---

## 🏗️ Project Structure

```
airveil/
├── app/
│   ├── layout.tsx              # Root layout (dark theme, metadata)
│   ├── page.tsx                # Root page (assembles all layers)
│   ├── globals.css             # Global styles + AQI color variables
│   └── api/
│       ├── aqi/route.ts        # WAQI proxy + 35-city mock fallback
│       └── wind/route.ts       # OpenWeather proxy + synthetic wind field
├── components/
│   ├── globe/
│   │   ├── GlobeScene.tsx      # R3F Canvas, post-processing, lighting
│   │   ├── Earth.tsx           # Textured globe + GLSL AQI heatmap shader
│   │   ├── WindParticles.tsx   # 40,000 GPU-advected particle system
│   │   └── GlobeControls.tsx   # OrbitControls + fly-to animation
│   ├── impact/
│   │   ├── ImpactLens.tsx      # Overlay container with tabs
│   │   ├── HumanImpact.tsx     # Animated lung SVG + PM2.5 invasion
│   │   ├── AnimalImpact.tsx    # Bird compass + bee scent disruption
│   │   └── PlantImpact.tsx     # Stomata clog + photosynthesis chart
│   ├── ui/
│   │   ├── LoadingScreen.tsx   # Cinematic intro with facts
│   │   ├── Sidebar.tsx         # AQI panel + ranked station list
│   │   ├── ModeToggle.tsx      # Explorer ↔ Data pill toggle
│   │   ├── AQILegend.tsx       # Color ramp legend
│   │   └── LocationBanner.tsx  # User's city AQI pill
│   └── charts/
│       └── AQIChart.tsx        # D3.js 24-hour trend chart
├── shaders/
│   ├── wind.vert.glsl          # Particle vertex (position + color)
│   ├── wind.frag.glsl          # Particle fragment (soft glow)
│   ├── heatmap.vert.glsl       # Globe vertex
│   └── heatmap.frag.glsl       # Globe fragment (AQI + day/night)
├── store/
│   └── useAppStore.ts          # Zustand global state
├── hooks/
│   ├── useAQIData.ts           # 10-min polling, nearest station
│   ├── useWindData.ts          # 15-min polling
│   └── useGeolocation.ts       # Browser GPS + Nominatim geocoding
├── lib/
│   ├── constants.ts            # AQI thresholds, color ramp, types
│   └── geoUtils.ts             # lat/lon ↔ 3D sphere math
├── scripts/
│   └── download-textures.js    # NASA Blue Marble texture downloader
└── public/
    └── textures/               # Earth day/night textures (auto-downloaded)
```

---

## 🎮 How to Use

| Action | Result |
|---|---|
| **Drag** on the globe | Rotate and explore |
| **Scroll** | Zoom in/out |
| **Click** any region | Opens Impact Lens with biological detail |
| **Explorer / Data toggle** | Switches between visual storytelling and clinical data |
| **Allow location** on prompt | Globe spins to your city and shows your local AQI |
| **Sidebar** cities list | Click a city to focus the globe on it |

---

## 🎨 Visual Features

### AQI Color Scale
| Range | Category | Color |
|---|---|---|
| 0–50 | Good | 🟢 `#00e400` |
| 51–100 | Moderate | 🟡 `#ffff00` |
| 101–150 | Unhealthy for Sensitive Groups | 🟠 `#ff7e00` |
| 151–200 | Unhealthy | 🔴 `#ff0000` |
| 201–300 | Very Unhealthy | 🟣 `#8f3f97` |
| 301–500 | Hazardous | ⚫ `#7e0023` |

### GLSL Shader Pipeline
- **Vertex shader**: Reads wind velocity from a 72×36 DataTexture, advects particle positions across the sphere surface, samples AQI DataTexture at each particle's UV coordinates to compute final color.
- **Fragment shader**: Renders soft glowing circular point sprites using `gl_PointCoord` distance falloff with additive blending for the pollution glow effect.

---

## 🔧 Configuration & Customization

### Particle Count
In `WindParticles.tsx`, change:
```typescript
const PARTICLE_COUNT = 40000; // Reduce to 10000 for low-end devices
```

### AQI Poll Interval
In `hooks/useAQIData.ts`:
```typescript
const POLL_INTERVAL_MS = 10 * 60 * 1000; // Change polling frequency
```

### Bloom Intensity
In `GlobeScene.tsx`:
```tsx
<Bloom intensity={0.8} luminanceThreshold={0.5} />
// Increase intensity for more dramatic glow on hazardous zones
```

---

## 📱 Browser Support

| Browser | Support |
|---|---|
| Chrome 90+ | ✅ Full (WebGL 2.0) |
| Firefox 88+ | ✅ Full |
| Safari 15+ | ✅ Full |
| Edge 90+ | ✅ Full |
| Mobile Chrome | ✅ Optimized (reduced particles on detection) |
| Mobile Safari | ✅ Touch orbit supported |

---

## 📚 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 14 | Full-stack React framework |
| React | 18 | UI rendering |
| Three.js | r167 | 3D WebGL engine |
| React Three Fiber | 8 | React bindings for Three.js |
| @react-three/drei | 9 | OrbitControls, Stars, useTexture, etc. |
| @react-three/postprocessing | 2 | Bloom, Vignette effects |
| Zustand | 4 | Global state management |
| D3.js | 7 | SVG data charts |
| Framer Motion | 11 | UI animations |
| Tailwind CSS | 3 | Utility-first styling |
| TypeScript | 5 | Type safety |

---

## 🙏 Data Sources

- **Air Quality**: [World Air Quality Index (WAQI)](https://waqi.info) — 15,000+ monitoring stations
- **Wind Data**: [OpenWeatherMap](https://openweathermap.org) — Global weather
- **Reverse Geocoding**: [OpenStreetMap Nominatim](https://nominatim.org) — Free, no API key required
- **Earth Textures**: [NASA Blue Marble](https://visibleearth.nasa.gov/images/57735/the-blue-marble) — Public domain

---

## 📄 License

MIT License — free for educational, personal, and commercial use.

---

*Built to make the invisible visible. Every breath counts.*
