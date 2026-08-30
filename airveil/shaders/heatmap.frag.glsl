// AQI Heatmap fragment shader
// Blends the AQI texture over the Earth using additive glow

uniform sampler2D uEarthTexture;    // Base earth day texture
uniform sampler2D uAQITexture;      // AQI heatmap data texture
uniform sampler2D uNightTexture;    // City lights (night side)
uniform vec3 uSunDirection;         // Direction to sun for day/night
uniform float uTime;
uniform float uGlowIntensity;       // Global pollution glow

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

// AQI color ramp matching the vertex shader
vec3 aqiToColor(float t) {
  if (t < 0.1)       return mix(vec3(0.0, 0.89, 0.0),   vec3(1.0, 1.0, 0.0),   t / 0.1);
  else if (t < 0.3)  return mix(vec3(1.0, 1.0, 0.0),   vec3(1.0, 0.49, 0.0),  (t - 0.1) / 0.2);
  else if (t < 0.5)  return mix(vec3(1.0, 0.49, 0.0),  vec3(1.0, 0.0, 0.0),   (t - 0.3) / 0.2);
  else if (t < 0.75) return mix(vec3(1.0, 0.0, 0.0),   vec3(0.56, 0.25, 0.59),(t - 0.5) / 0.25);
  else               return mix(vec3(0.56, 0.25, 0.59), vec3(0.49, 0.0, 0.14), (t - 0.75) / 0.25);
}

void main() {
  // Base earth color
  vec4 earthColor = texture2D(uEarthTexture, vUv);

  // Day/night determination
  float sunDot = dot(normalize(vNormal), normalize(uSunDirection));
  float dayFactor = smoothstep(-0.1, 0.3, sunDot);

  // City lights on night side
  vec4 nightColor = texture2D(uNightTexture, vUv);
  vec3 baseColor = mix(
    earthColor.rgb * 0.05 + nightColor.rgb * 0.8,  // night
    earthColor.rgb,                                  // day
    dayFactor
  );

  // AQI overlay
  float aqiValue = texture2D(uAQITexture, vUv).r;

  // Only show pollution above threshold (Good AQI = 50/500 = 0.1 normalized)
  float pollutionMask = smoothstep(0.08, 0.2, aqiValue);

  // AQI glow color
  vec3 pollutionColor = aqiToColor(aqiValue);

  // Pulse animation for hazardous zones
  float pulse = 0.85 + 0.15 * sin(uTime * 2.0 + vUv.x * 10.0 + vUv.y * 8.0);
  float hazardous = smoothstep(0.6, 0.8, aqiValue);
  float glowMod = mix(1.0, pulse, hazardous);

  // Atmospheric limb darkening (edges of globe darker)
  float limb = pow(max(sunDot, 0.0), 0.5);

  // Blend pollution heatmap over earth
  vec3 finalColor = baseColor;
  finalColor = mix(finalColor, pollutionColor * 1.4, pollutionMask * 0.65 * glowMod);

  // Add subtle atmospheric rim
  vec3 viewDir = normalize(cameraPosition - vPosition);
  float rim = 1.0 - max(dot(normalize(vNormal), viewDir), 0.0);
  rim = pow(rim, 3.0);
  vec3 rimColor = mix(vec3(0.1, 0.4, 0.8), pollutionColor, min(aqiValue * 2.0, 1.0));
  finalColor += rimColor * rim * 0.4;

  // Apply lighting
  float light = max(sunDot, 0.05);
  finalColor *= (0.3 + 0.7 * light);

  gl_FragColor = vec4(finalColor, earthColor.a);
}
