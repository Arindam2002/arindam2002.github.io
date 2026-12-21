// main() casts one ray per pixel from a camera that circles the duck, and marches it
// to the duck's surface.
export const raymarch = `
void main() {
  // The camera orbits the duck by its yaw and pitch, and rolls with it.
  vec2 uv = (gl_FragCoord.xy - uCenter) / uScale;
  uv *= rotate(uBody.w);
  vec3 origin = vec3(0., 0., 7.2);
  vec3 ray = normalize(vec3(uv, -7.2));
  origin.yz *= rotate(-uBody.y);
  ray.yz *= rotate(-uBody.y);
  origin.xz *= rotate(uBody.x);
  ray.xz *= rotate(uBody.x);
  origin.y += .5;

  // Skip rays that miss a sphere around the duck (a bigger one when it has the mic).
  vec3 oc = origin - vec3(.3, .6, 0.);
  float b = dot(oc, ray);
  float c = dot(oc, oc) - (uProps.z > .01 ? 16. : 6.6);
  float disc = b * b - c;
  if (disc < 0.) {
    gl_FragColor = vec4(0.);
    return;
  }

  // March along the ray. The closest miss, for its distance, antialiases the outline.
  float t = max(0., -b - sqrt(disc));
  float nearest = 1e3;
  vec2 hit = vec2(1.);
  bool found = false;
  for (int i = 0; i < 104; i++) {
    hit = map(origin + ray * t, true);
    nearest = min(nearest, hit.x / t);
    if (hit.x < .00022 * t) {
      found = true;
      break;
    }
    t += hit.x * .86;
    if (t > 11.) break;
  }
  float pixel = 1. / (uScale * 7.2);
  float alpha = found ? 1. : 1. - smoothstep(0., pixel * 1.1, nearest);
  if (alpha <= .003) {
    gl_FragColor = vec4(0.);
    return;
  }

  vec3 p = origin + ray * t;
  vec3 color = shade(p, normalAt(p), ray, int(hit.y + .5));
  gl_FragColor = vec4(color * alpha, alpha);
}
`;
