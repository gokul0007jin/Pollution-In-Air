'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';

const PARTICLE_COUNT = 40000;
const WIND_TEXTURE_W = 72;  // grid of wind samples (lon steps)
const WIND_TEXTURE_H = 36;  // grid of wind samples (lat steps)

// Build wind velocity texture from wind vector data
function buildWindTexture(
  vectors: { lat: number; lon: number; u: number; v: number }[],
  w: number,
  h: number
): Uint8Array {
  const data = new Uint8Array(w * h * 4);

  // Initialize with neutral (0.5, 0.5 = zero wind)
  for (let i = 0; i < w * h * 4; i += 4) {
    data[i] = 128;
    data[i + 1] = 128;
    data[i + 2] = 0;
    data[i + 3] = 255;
  }

  const MAX_SPEED = 20; // m/s cap for encoding

  for (const v of vectors) {
    const u = (v.lon + 180) / 360;
    const vv = (90 - v.lat) / 180;
    const px = Math.floor(u * w) % w;
    const py = Math.floor(vv * h) % h;
    const idx = (py * w + px) * 4;

    // Encode u/v as 0..255 (0.5 = zero, 0 = -MAX, 1 = +MAX)
    data[idx]     = Math.round(((v.u / MAX_SPEED) * 0.5 + 0.5) * 255);
    data[idx + 1] = Math.round(((v.v / MAX_SPEED) * 0.5 + 0.5) * 255);
    data[idx + 2] = Math.round(Math.min(Math.sqrt(v.u * v.u + v.v * v.v) / MAX_SPEED, 1.0) * 255);
    data[idx + 3] = 255;
  }

  return data;
}

// Generate random positions on sphere surface
function randomSphereSurface(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    positions[i * 3]     = Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.cos(phi);
    positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta);
  }
  return positions;
}

export default function WindParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { windData, aqiData } = useAppStore();

  // Wind texture
  const windTexture = useMemo(() => {
    const tex = new THREE.DataTexture(
      new Uint8Array(WIND_TEXTURE_W * WIND_TEXTURE_H * 4).fill(128),
      WIND_TEXTURE_W,
      WIND_TEXTURE_H,
      THREE.RGBAFormat,
      THREE.UnsignedByteType
    );
    tex.needsUpdate = true;
    return tex;
  }, []);

  // AQI texture (shared concept — recompute from aqiData)
  const aqiTexture = useMemo(() => {
    const data = new Uint8Array(256 * 128 * 4);
    const tex = new THREE.DataTexture(data, 256, 128, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Update wind texture when data arrives
  useEffect(() => {
    if (windData.length === 0) return;
    const data = buildWindTexture(windData, WIND_TEXTURE_W, WIND_TEXTURE_H);
    windTexture.image = { data, width: WIND_TEXTURE_W, height: WIND_TEXTURE_H };
    windTexture.needsUpdate = true;
  }, [windData, windTexture]);

  // Particle geometry with positions, ages, seeds
  const { geometry, positions, ages } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = randomSphereSurface(PARTICLE_COUNT);
    const agesArr = new Float32Array(PARTICLE_COUNT);
    const seeds = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      agesArr[i] = Math.random(); // random start phase
      seeds[i] = Math.random();
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('instanceAge', new THREE.BufferAttribute(agesArr, 1));
    geo.setAttribute('instanceSeed', new THREE.BufferAttribute(seeds, 1));

    return { geometry: geo, positions: pos, ages: agesArr };
  }, []);

  // Vertex shader (inline for particles)
  const vertexShader = `
    uniform float uTime;
    uniform sampler2D uWindTexture;
    uniform sampler2D uAQITexture;
    uniform float uParticleSize;

    attribute float instanceAge;
    attribute float instanceSeed;

    varying vec3 vColor;
    varying float vAlpha;

    const float PI = 3.14159265;
    const float TWO_PI = 6.28318530;
    const float MAX_SPEED = 20.0;

    vec2 sphereToUV(vec3 pos) {
      float r = length(pos);
      float lat = asin(clamp(pos.y / r, -1.0, 1.0));
      float lon = atan(pos.z, -pos.x);
      return vec2(
        (lon + PI) / TWO_PI,
        1.0 - (lat + PI / 2.0) / PI
      );
    }

    vec3 aqiToColor(float t) {
      t = clamp(t, 0.0, 1.0);
      if (t < 0.1)       return mix(vec3(0.0, 0.89, 0.0),   vec3(1.0, 1.0, 0.0),   t / 0.1);
      else if (t < 0.3)  return mix(vec3(1.0, 1.0, 0.0),   vec3(1.0, 0.49, 0.0),  (t - 0.1) / 0.2);
      else if (t < 0.5)  return mix(vec3(1.0, 0.49, 0.0),  vec3(1.0, 0.0, 0.0),   (t - 0.3) / 0.2);
      else if (t < 0.75) return mix(vec3(1.0, 0.0, 0.0),   vec3(0.56, 0.25, 0.59),(t - 0.5) / 0.25);
      else               return mix(vec3(0.56, 0.25, 0.59), vec3(0.49, 0.0, 0.14), (t - 0.75) / 0.25);
    }

    void main() {
      vec2 uv = sphereToUV(position);
      vec4 windSample = texture2D(uWindTexture, uv);
      float u = (windSample.r - 0.5) * 2.0 * MAX_SPEED;
      float v = (windSample.g - 0.5) * 2.0 * MAX_SPEED;

      float aqiNorm = texture2D(uAQITexture, uv).r;
      float age = mod(instanceAge + uTime * 0.04 + instanceSeed, 1.0);
      float lifeFade = sin(age * PI);

      vec3 cleanColor = vec3(0.55, 0.82, 1.0);
      vec3 pollutedColor = aqiToColor(aqiNorm);
      vColor = mix(cleanColor, pollutedColor, smoothstep(0.08, 0.5, aqiNorm));
      vAlpha = lifeFade * mix(0.25, 0.85, aqiNorm) * 0.85;

      // Advect position along wind direction
      float t = age;
      vec3 windDir = normalize(vec3(u, 0.0, v));
      // Cross product to get tangent direction on sphere
      vec3 north = vec3(0.0, 1.0, 0.0);
      vec3 east = normalize(cross(north, position));
      vec3 northTangent = normalize(cross(position, east));

      float speed = windSample.b;
      vec3 advected = normalize(position + (east * u + northTangent * v) * 0.0002 * speed);
      vec3 worldPos = advected * (1.005 + aqiNorm * 0.01);

      vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;

      float camDist = length(mvPosition.xyz);
      gl_PointSize = uParticleSize * (1.0 + aqiNorm * 2.0) * (180.0 / camDist);
    }
  `;

  const fragmentShader = `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec2 uv = gl_PointCoord - vec2(0.5);
      float dist = length(uv);
      if (dist > 0.5) discard;
      float alpha = smoothstep(0.5, 0.05, dist) * vAlpha;
      float core = smoothstep(0.15, 0.0, dist) * 0.5;
      gl_FragColor = vec4(vColor + vec3(core), alpha);
    }
  `;

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWindTexture: { value: windTexture },
      uAQITexture: { value: aqiTexture },
      uParticleSize: { value: 2.5 },
    }),
    [windTexture, aqiTexture]
  );

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
