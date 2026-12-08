precision mediump float;

/** @resolution */
uniform vec2 u_resolution;

/**
 * @label Strength
 * @default 0.07
 * @range 0, 0.3
 */
uniform float u_strength;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  float n = hash(floor(gl_FragCoord.xy));
  float a = abs(n - 0.5) * 2.0 * u_strength;
  vec3 c = n > 0.5 ? vec3(1.0) : vec3(0.0);
  gl_FragColor = vec4(c * a, a);
}
