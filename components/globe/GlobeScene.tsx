'use client';

import { Canvas } from '@react-three/fiber';
import { Stars, Preload } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import Earth from './Earth';
import WindParticles from './WindParticles';
import GlobeControls from './GlobeControls';
import { useAQIData } from '@/hooks/useAQIData';
import { useWindData } from '@/hooks/useWindData';
import { useGeolocation } from '@/hooks/useGeolocation';

export default function GlobeScene() {
  // Initialize data fetching and geolocation
  useAQIData();
  useWindData();
  useGeolocation();

  return (
    <Canvas
      camera={{
        position: [0, 0, 3.2],
        fov: 45,
        near: 0.1,
        far: 100,
      }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      }}
      style={{ background: '#050a14' }}
      dpr={[1, 2]} // Adaptive pixel ratio
    >
      {/* Ambient space light */}
      <ambientLight intensity={0.08} />

      {/* Sun-like directional light */}
      <directionalLight
        position={[5, 3, 5]}
        intensity={2.2}
        color="#fffbe6"
      />

      {/* Subtle blue fill for atmosphere */}
      <directionalLight
        position={[-3, -2, -3]}
        intensity={0.15}
        color="#1a3a6b"
      />

      {/* Star field background */}
      <Stars
        radius={90}
        depth={50}
        count={6000}
        factor={4}
        saturation={0.3}
        fade
        speed={0.4}
      />

      {/* Earth globe with heatmap */}
      <Earth />

      {/* Wind particle system */}
      <WindParticles />

      {/* Camera orbit controls */}
      <GlobeControls />

      {/* Post-processing effects */}
      <EffectComposer>
        <Bloom
          intensity={0.8}
          luminanceThreshold={0.5}
          luminanceSmoothing={0.9}
          blendFunction={BlendFunction.ADD}
          mipmapBlur
        />
        <Vignette
          offset={0.4}
          darkness={0.6}
          blendFunction={BlendFunction.NORMAL}
        />
      </EffectComposer>

      <Preload all />
    </Canvas>
  );
}
