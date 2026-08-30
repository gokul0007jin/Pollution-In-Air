import * as THREE from 'three';

/**
 * Convert geographic coordinates (lat/lon in degrees) to a 3D Cartesian
 * position on a unit sphere, with optional radius.
 */
export function latLonToVector3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

/**
 * Convert a 3D point on a sphere back to lat/lon in degrees.
 */
export function vector3ToLatLon(v: THREE.Vector3): { lat: number; lon: number } {
  const r = v.length();
  const lat = 90 - (Math.acos(v.y / r) * 180) / Math.PI;
  const lon = ((Math.atan2(v.z, -v.x) * 180) / Math.PI) - 180;
  return { lat, lon };
}

/**
 * Convert lat/lon to UV coordinates on a sphere texture map [0..1].
 */
export function latLonToUV(lat: number, lon: number): { u: number; v: number } {
  const u = (lon + 180) / 360;
  const v = (90 - lat) / 180;
  return { u, v };
}

/**
 * Interpolate between two geographic coordinates.
 */
export function lerpLatLon(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
  t: number
): { lat: number; lon: number } {
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lon: a.lon + (b.lon - a.lon) * t,
  };
}

/**
 * Calculate the great circle distance between two lat/lon points (in km).
 */
export function greatCircleDistance(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Gaussian splat weight for heatmap painting (distance in degrees).
 */
export function gaussianWeight(distanceDeg: number, sigma = 8.0): number {
  return Math.exp(-(distanceDeg * distanceDeg) / (2 * sigma * sigma));
}

/**
 * Calculate the quaternion rotation needed to face a lat/lon point from globe center.
 */
export function latLonToQuaternion(lat: number, lon: number): THREE.Quaternion {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const euler = new THREE.Euler(-phi + Math.PI / 2, theta, 0, 'YXZ');
  return new THREE.Quaternion().setFromEuler(euler);
}
