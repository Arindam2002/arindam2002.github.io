// Uniforms, material ids and the distance functions the duck is built from.
export const shapes = `
precision highp float;

uniform vec2 uCenter;  // where the duck's centre is on the canvas, in pixels
uniform float uScale;  // pixels per model unit
uniform vec4 uBody;    // yaw, pitch, squash, roll
uniform vec4 uHead;    // turn, tilt, blink, beak open
uniform vec4 uProps;   // envelope, chef's hat, microphone, sweatband
uniform vec4 uOutfit;  // sunglasses, reading glasses and pencil, shirt and tie, name badge
uniform float uIce;    // 0 is a normal duck, 1 is frozen solid

const int BODY = 1;
const int BEAK = 2;
const int EYES = 3;
const int ENVELOPE = 4;
const int CHEF_HAT = 5;
const int MIC = 6;
const int MIC_STAND = 7;
const int SWEATBAND = 8;
const int GLASSES = 9;
const int PENCIL = 10;
const int TIE = 11;
const int COLLAR = 12;
const int BADGE = 13;
const int LANYARD = 14;

mat2 rotate(float angle) {
  float s = sin(angle), c = cos(angle);
  return mat2(c, -s, s, c);
}

float ellipsoid(vec3 p, vec3 radii) {
  float a = length(p / radii), b = length(p / (radii * radii));
  return a * (a - 1.) / b;
}

float smoothMin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}

float smoothMax(float a, float b, float k) {
  return -smoothMin(-a, -b, k);
}

float roundBox(vec3 p, vec3 size, float radius) {
  vec3 q = abs(p) - size + radius;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - radius;
}

float roundCylinder(vec3 p, float radius, float halfHeight, float edge) {
  vec2 d = vec2(length(p.xz) - radius + edge, abs(p.y) - halfHeight + edge);
  return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - edge;
}

float capsule(vec3 p, vec3 a, vec3 b, float radius) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
  return length(pa - ba * h) - radius;
}

// A hit is (distance, material). This keeps the nearer one.
vec2 closest(vec2 hit, float d, int id) {
  return d < hit.x ? vec2(d, float(id)) : hit;
}

// Moves a point into the head's own space, so the head can turn and tilt on its neck.
const vec3 NECK = vec3(.5, .72, 0.);
const vec3 HEAD_CENTRE = vec3(.56, 1.14, 0.);

vec3 toHead(vec3 p) {
  vec3 h = p - NECK;
  h.xz *= rotate(uHead.x);
  h.xy *= rotate(-uHead.y);
  return h + NECK - HEAD_CENTRE;
}
`;
