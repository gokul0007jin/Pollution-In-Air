'use client';

import { useRef, useMemo, useCallback, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import { getAQICategory } from '@/lib/constants';
import { latLonToUV, gaussianWeight } from '@/lib/geoUtils';
import { vector3ToLatLon } from '@/lib/geoUtils';

const GLOBE_RADIUS = 1.0;
const HEATMAP_WIDTH = 1024;
const HEATMAP_HEIGHT = 512;

// Generate a beautiful procedural Earth texture when NASA textures aren't available
function createProceduralEarthTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Deep ocean base
  const ocean = ctx.createLinearGradient(0, 0, 0, 1024);
  ocean.addColorStop(0.0,  '#0a1f3d');
  ocean.addColorStop(0.3,  '#0d2b52');
  ocean.addColorStop(0.5,  '#0f3060');
  ocean.addColorStop(0.7,  '#0d2b52');
  ocean.addColorStop(1.0,  '#0a1f3d');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 2048, 1024);

  // Ocean shimmer
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * 2048;
    const y = Math.random() * 1024;
    const r = Math.random() * 80 + 10;
    const g2 = ctx.createRadialGradient(x, y, 0, x, y, r);
    g2.addColorStop(0, '#3a9fd4');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Land masses (simplified but recognisable shapes)
  const landColor = (ctx: CanvasRenderingContext2D, shade: string) => {
    ctx.fillStyle = shade;
  };

  // Helper for drawing continent blobs
  const blob = (
    x: number, y: number, rx: number, ry: number,
    rot: number, shade = '#1e4d2b'
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));
    gr.addColorStop(0, shade);
    gr.addColorStop(0.6, shade);
    gr.addColorStop(1, 'transparent');
    ctx.fillStyle = gr;
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  // North America
  blob(420, 310, 200, 160, -0.15, '#2d6a3f');
  blob(380, 280, 120, 80, 0, '#1e5c33');
  blob(470, 370, 90, 60, 0.1, '#2d6a3f');

  // South America
  blob(500, 580, 100, 155, 0.1, '#3a7a4a');
  blob(490, 640, 70, 80, 0.05, '#2d6a3f');

  // Europe
  blob(1010, 260, 100, 65, -0.2, '#3a7a4a');
  blob(1050, 230, 60, 40, 0, '#2d6a3f');

  // Africa
  blob(1030, 430, 110, 165, 0, '#4a8f55');
  blob(1060, 500, 70, 100, 0.1, '#3a7a4a');

  // Asia
  blob(1280, 270, 280, 150, 0.05, '#2d6a3f');
  blob(1400, 200, 160, 80, -0.1, '#3a7a4a');
  blob(1350, 330, 100, 70, 0.15, '#2d6a3f');

  // India
  blob(1210, 390, 60, 90, 0, '#4a8f55');

  // SE Asia / Indonesia
  blob(1400, 430, 100, 50, 0.2, '#3a7a4a');
  blob(1500, 450, 60, 30, 0.1, '#2d6a3f');

  // Australia
  blob(1520, 610, 130, 85, 0.05, '#8a6a2a');
  blob(1540, 640, 80, 55, 0, '#7a5c22');

  // Antarctica
  blob(1024, 980, 800, 80, 0, '#b0c8d8');

  // Greenland
  blob(630, 185, 70, 55, -0.2, '#d0e8f0');

  // Polar ice
  const polarN = ctx.createLinearGradient(0, 0, 0, 100);
  polarN.addColorStop(0, '#c8dce8');
  polarN.addColorStop(1, 'transparent');
  ctx.fillStyle = polarN;
  ctx.fillRect(0, 0, 2048, 80);

  // Subtle cloud streaks
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 30; i++) {
    const y = Math.random() * 900 + 50;
    const x = Math.random() * 2048;
    const w = Math.random() * 400 + 100;
    const cl = ctx.createLinearGradient(x, y, x + w, y);
    cl.addColorStop(0, 'transparent');
    cl.addColorStop(0.5, '#ffffff');
    cl.addColorStop(1, 'transparent');
    ctx.fillStyle = cl;
    ctx.fillRect(x, y - 4, w, 8);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Build AQI data texture from station data using Gaussian splatting
function buildAQITexture(
  stations: { lat: number; lon: number; aqi: number }[],
  width: number,
  height: number
): Float32Array {
  const data = new Float32Array(width * height * 4);

  for (const station of stations) {
    const { u, v } = latLonToUV(station.lat, station.lon);
    const px = Math.floor(u * width);
    const py = Math.floor(v * height);
    const aqiNorm = Math.min(station.aqi / 500, 1.0);

    const radius = Math.ceil(width * 0.07);

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = (px + dx + width) % width;
        const ny = Math.max(0, Math.min(height - 1, py + dy));
        const distDeg = Math.sqrt(dx * dx + dy * dy) * (360 / width);
        const weight = gaussianWeight(distDeg, 9.0) * aqiNorm;
        const idx = (ny * width + nx) * 4;
        data[idx] = Math.min(1.0, data[idx] + weight);
        data[idx + 3] = 1;
      }
    }
  }

  return data;
}

export default function Earth() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { raycaster } = useThree();

  const { aqiData, setSelectedRegion } = useAppStore();

  // Load NASA texture if available, else use procedural
  const earthTexture = useMemo(() => {
    // Try to load from public/textures/
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      '/textures/earth_daymap.jpg',
      undefined,
      undefined,
      () => {
        // On error: texture stays as procedural (already set below)
      }
    );
    // Meanwhile return procedural immediately
    return createProceduralEarthTexture();
  }, []);

  // AQI heatmap DataTexture
  const aqiTexture = useMemo(() => {
    const tex = new THREE.DataTexture(
      new Float32Array(HEATMAP_WIDTH * HEATMAP_HEIGHT * 4),
      HEATMAP_WIDTH,
      HEATMAP_HEIGHT,
      THREE.RGBAFormat,
      THREE.FloatType
    );
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Update AQI texture when data changes
  useMemo(() => {
    if (aqiData.length === 0) return;
    const data = buildAQITexture(aqiData, HEATMAP_WIDTH, HEATMAP_HEIGHT);
    aqiTexture.image = {
      data,
      width: HEATMAP_WIDTH,
      height: HEATMAP_HEIGHT,
    } as any;
    aqiTexture.needsUpdate = true;
  }, [aqiData, aqiTexture]);

  // Shader uniforms
  const uniforms = useMemo(
    () => ({
      uEarthTexture: { value: earthTexture },
      uAQITexture: { value: aqiTexture },
      uSunDirection: { value: new THREE.Vector3(5, 3, 5).normalize() },
      uTime: { value: 0 },
      uGlowIntensity: { value: 1.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  // Raycaster click → select region
  const handleClick = useCallback(
    (event: any) => {
      event.stopPropagation();
      if (!meshRef.current) return;

      const intersects = raycaster.intersectObject(meshRef.current);
      if (intersects.length === 0) return;

      const point = intersects[0].point;
      const { lat, lon } = vector3ToLatLon(point);

      let nearestStation = aqiData[0];
      let minDist = Infinity;
      for (const s of aqiData) {
        const d = Math.hypot(s.lat - lat, s.lon - lon);
        if (d < minDist) {
          minDist = d;
          nearestStation = s;
        }
      }

      if (nearestStation) {
        setSelectedRegion({
          lat,
          lon,
          name:
            nearestStation.city ||
            nearestStation.stationName ||
            `${lat.toFixed(1)}°, ${lon.toFixed(1)}°`,
          aqi: nearestStation.aqi,
          category: getAQICategory(nearestStation.aqi),
          pm25: nearestStation.pm25,
          pm10: nearestStation.pm10,
          no2: nearestStation.no2,
          so2: nearestStation.so2,
          o3: nearestStation.o3,
        });
      }
    },
    [aqiData, raycaster, setSelectedRegion]
  );

  const vertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const fragmentShader = /* glsl */ `
    uniform sampler2D uEarthTexture;
    uniform sampler2D uAQITexture;
    uniform vec3 uSunDirection;
    uniform float uTime;
    uniform float uGlowIntensity;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vPosition;

    vec3 aqiToColor(float t) {
      t = clamp(t, 0.0, 1.0);
      if (t < 0.1)       return mix(vec3(0.0, 0.89, 0.0),    vec3(1.0, 1.0, 0.0),    t / 0.1);
      else if (t < 0.3)  return mix(vec3(1.0, 1.0, 0.0),    vec3(1.0, 0.49, 0.0),   (t - 0.1) / 0.2);
      else if (t < 0.5)  return mix(vec3(1.0, 0.49, 0.0),   vec3(1.0, 0.0, 0.0),    (t - 0.3) / 0.2);
      else if (t < 0.75) return mix(vec3(1.0, 0.0, 0.0),    vec3(0.56, 0.25, 0.59), (t - 0.5) / 0.25);
      else               return mix(vec3(0.56, 0.25, 0.59),  vec3(0.49, 0.0, 0.14),  (t - 0.75) / 0.25);
    }

    void main() {
      vec4 earthColor = texture2D(uEarthTexture, vUv);

      // Day/night
      float sunDot = dot(normalize(vNormal), normalize(uSunDirection));
      float dayFactor = smoothstep(-0.08, 0.25, sunDot);
      vec3 baseColor = mix(earthColor.rgb * 0.05, earthColor.rgb, dayFactor);

      // AQI overlay
      float aqiValue = texture2D(uAQITexture, vUv).r;
      float pollutionMask = smoothstep(0.06, 0.20, aqiValue);
      vec3 pollutionColor = aqiToColor(aqiValue);

      // Hazardous pulse
      float pulse = 0.88 + 0.12 * sin(uTime * 2.2 + vUv.x * 14.0 + vUv.y * 11.0);
      float hazardous = smoothstep(0.58, 0.78, aqiValue);
      float glowMod = mix(1.0, pulse, hazardous);

      // Blend pollution
      vec3 finalColor = baseColor;
      finalColor = mix(finalColor, pollutionColor * 1.6, pollutionMask * 0.68 * glowMod * uGlowIntensity);

      // Atmospheric rim
      vec3 viewDir = normalize(cameraPosition - vPosition);
      float rim = 1.0 - max(dot(normalize(vNormal), viewDir), 0.0);
      rim = pow(rim, 3.0);
      vec3 rimColor = mix(vec3(0.08, 0.32, 0.72), pollutionColor, min(aqiValue * 2.2, 1.0));
      finalColor += rimColor * rim * 0.48;

      // Lighting
      float light = max(sunDot * 0.88 + 0.12, 0.04);
      finalColor *= light + 0.08;

      gl_FragColor = vec4(finalColor, 1.0);
    }
  `;

  return (
    <mesh
      ref={meshRef}
      onClick={handleClick}
      onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      <sphereGeometry args={[GLOBE_RADIUS, 80, 80]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        side={THREE.FrontSide}
      />
    </mesh>
  );
}
