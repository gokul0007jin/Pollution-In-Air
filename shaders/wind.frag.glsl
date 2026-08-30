// Wind particle fragment shader
// Renders each particle as a soft glowing circle/point

varying vec3 vColor;
varying float vAlpha;

void main() {
  // Soft circular point sprite (distance from center)
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);

  // Discard pixels outside circle
  if (dist > 0.5) discard;

  // Soft glow falloff
  float alpha = smoothstep(0.5, 0.0, dist) * vAlpha;

  // Additive glow core
  float core = smoothstep(0.2, 0.0, dist) * 0.6;

  gl_FragColor = vec4(vColor + vec3(core), alpha);
}
