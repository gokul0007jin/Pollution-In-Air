'use client';

import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';

export default function GlobeControls() {
  const controlsRef = useRef<any>(null);
  const { targetLat, targetLon, globeRotating, setGlobeRotating } = useAppStore();
  const { camera } = useThree();

  // Auto-rotation speed
  const autoRotateRef = useRef(true);
  const flyTargetRef = useRef<THREE.Quaternion | null>(null);
  const flyProgressRef = useRef(0);

  useEffect(() => {
    if (targetLat !== null && targetLon !== null) {
      // Compute target camera quaternion to look at this lat/lon
      const phi = (90 - targetLat) * (Math.PI / 180);
      const theta = (targetLon + 180) * (Math.PI / 180);
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);

      // We orbit the globe, so we move camera to face this point
      // Camera position on sphere at radius 3.0
      const camPos = new THREE.Vector3(-x * 3.2, y * 3.2, z * 3.2);
      flyTargetRef.current = new THREE.Quaternion().setFromUnitVectors(
        camera.position.clone().normalize(),
        camPos.normalize()
      );
      flyProgressRef.current = 0;
      autoRotateRef.current = false;
    }
  }, [targetLat, targetLon, camera]);

  useFrame((state, delta) => {
    if (!controlsRef.current) return;

    // Smooth fly-to animation
    if (flyTargetRef.current && flyProgressRef.current < 1) {
      flyProgressRef.current = Math.min(1, flyProgressRef.current + delta * 0.8);
      const t = easeInOutCubic(flyProgressRef.current);

      const startPos = camera.position.clone().normalize().multiplyScalar(3.2);
      const targetPos = new THREE.Vector3(0, 0, 3.2).applyQuaternion(flyTargetRef.current);

      camera.position.lerpVectors(camera.position, targetPos, t * 0.1);
      camera.lookAt(0, 0, 0);
      controlsRef.current.update();

      if (flyProgressRef.current >= 1) {
        flyTargetRef.current = null;
      }
      return;
    }

    // Auto-rotate globe
    if (autoRotateRef.current && globeRotating) {
      controlsRef.current.autoRotate = true;
      controlsRef.current.autoRotateSpeed = 0.3;
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.5}
      zoomSpeed={0.8}
      minDistance={1.5}
      maxDistance={6}
      onStart={() => {
        autoRotateRef.current = false;
        if (controlsRef.current) {
          controlsRef.current.autoRotate = false;
        }
      }}
    />
  );
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
