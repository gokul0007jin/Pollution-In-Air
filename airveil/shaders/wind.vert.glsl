// Wind particle vertex shader
// Each particle is an instance at a position on the globe surface
// Uses the wind velocity texture to advect position over time

uniform float uTime;
uniform float uDelta;
uniform sampler2D uWindTexture;  // Wind velocity encoded in RG channels
uniform sampler2D uAQITexture;   // AQI heatmap in R channel (0-1 normalized)
uniform float uGlobeRadius;
uniform float uParticleSize;

attribute vec3 instancePosition;
attribute float instanceAge;
attribute float instanceSeed;

varying vec3 vColor;
varying float vAlpha;

const float PI = 3.14159265358979323846;
const float TWO_PI = 6.28318530717958647692;

// Convert 3D sphere position to lat/lon UV for texture lookup
vec2 sphereToUV(vec3 pos) {
  float lat = asin(pos.y / length(pos));
  float lon = atan(pos.z, -pos.x);
  float u = (lon + PI) / TWO_PI;
  float v = (lat + PI / 2.0) / PI;
  return vec2(u, 1.0 - v);
}

// AQI color ramp (matches EPA standard)
vec3 aqiToColor(float t) {
  // t is 0..1 normalized (0 = good, 1 = hazardous)
  if (t < 0.1)       return mix(vec3(0.0, 0.89, 0.0),   vec3(1.0, 1.0, 0.0),   t / 0.1);
  else if (t < 0.3)  return mix(vec3(1.0, 1.0, 0.0),   vec3(1.0, 0.49, 0.0),  (t - 0.1) / 0.2);
  else if (t < 0.5)  return mix(vec3(1.0, 0.49, 0.0),  vec3(1.0, 0.0, 0.0),   (t - 0.3) / 0.2);
  else if (t < 0.75) return mix(vec3(1.0, 0.0, 0.0),   vec3(0.56, 0.25, 0.59),(t - 0.5) / 0.25);
  else               return mix(vec3(0.56, 0.25, 0.59), vec3(0.49, 0.0, 0.14), (t - 0.75) / 0.25);
}

void main() {
  // Sample wind velocity at particle's position
  vec2 uv = sphereToUV(instancePosition);
  vec4 windSample = texture2D(uWindTexture, uv);
  // Wind encoded: R = u component (east), G = v component (north), mapped 0..1 → -1..1
  vec2 wind = (windSample.rg - 0.5) * 2.0 * 12.0; // scale to m/s

  // AQI at this position
  float aqiNorm = texture2D(uAQITexture, uv).r;

  // Particle age fades in/out for trail effect (0 = new, 1 = dying)
  float age = mod(instanceAge + uTime * 0.05 + instanceSeed, 1.0);
  float lifeFade = sin(age * PI); // bell curve alpha

  // Color: white (clean air) → AQI color ramp (polluted)
  vec3 cleanColor = vec3(0.6, 0.85, 1.0); // light blue-white
  vec3 pollutedColor = aqiToColor(aqiNorm);
  vColor = mix(cleanColor, pollutedColor, smoothstep(0.1, 0.6, aqiNorm));

  // Alpha based on age and AQI intensity
  vAlpha = lifeFade * mix(0.3, 0.9, aqiNorm);

  // Position: instance position offset slightly above globe surface
  vec3 worldPos = instancePosition * (uGlobeRadius + 0.01);

  vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
  gl_Position = projectionMatrix * mvPosition;

  // Particle size scales with AQI and proximity to camera
  float camDist = length(mvPosition.xyz);
  gl_PointSize = uParticleSize * (1.0 + aqiNorm * 1.5) * (200.0 / camDist);
}
