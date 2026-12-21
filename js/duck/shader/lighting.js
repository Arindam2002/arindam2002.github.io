// Normals, ambient occlusion, soft shadows and two softbox lights.
export const lighting = `
vec3 normalAt(vec3 p) {
  vec2 e = vec2(.0012, -.0012);
  return normalize(e.xyy * map(p + e.xyy, true).x + e.yyx * map(p + e.yyx, true).x
                 + e.yxy * map(p + e.yxy, true).x + e.xxx * map(p + e.xxx, true).x);
}

float occlusion(vec3 p, vec3 n) {
  float o = 0., weight = 1.;
  for (int i = 1; i < 6; i++) {
    float h = .055 * float(i);
    o += (h - map(p + n * h, true).x) * weight;
    weight *= .72;
  }
  return clamp(1. - 1.5 * o, 0., 1.);
}

float softShadow(vec3 p, vec3 toLight) {
  float shade = 1., t = .05;
  for (int i = 0; i < 18; i++) {
    float h = map(p + toLight * t, false).x;
    shade = min(shade, 9. * h / t);
    t += clamp(h, .04, .2);
    if (shade < .01 || t > 2.4) break;
  }
  return clamp(shade, 0., 1.);
}

// How much of a rectangular softbox a reflected ray sees.
float softbox(vec3 ray, vec3 facing, vec3 side, vec3 up, vec2 halfSize, float blur) {
  float f = dot(ray, facing);
  if (f <= 0.) return 0.;
  vec2 q = abs(vec2(dot(ray, side), dot(ray, up)) / f);
  return (1. - smoothstep(halfSize.x - blur, halfSize.x + blur, q.x))
       * (1. - smoothstep(halfSize.y - blur, halfSize.y + blur, q.y));
}

// The lights turn with the camera, like a product shot on a turntable.
vec3 withCamera(vec3 v) {
  v.yz *= rotate(-uBody.y);
  v.xz *= rotate(uBody.x);
  return normalize(v);
}

vec3 shade(vec3 p, vec3 n, vec3 ray, int id) {
  vec3 key = withCamera(vec3(-.46, .74, .5));
  vec3 fill = withCamera(vec3(.8, .15, .55));
  vec3 up = vec3(0., 1., 0.);
  vec3 keySide = normalize(cross(up, key)), keyUp = cross(key, keySide);
  vec3 fillSide = normalize(cross(up, fill)), fillUp = cross(fill, fillSide);

  float ao = occlusion(p, n);
  float lit = mix(.35, 1., softShadow(p + n * .02, key));
  float light = clamp(dot(n, key) * .62 + .38, 0., 1.) * lit;
  float fillLight = clamp(dot(n, fill) * .5 + .5, 0., 1.);
  float sky = n.y * .5 + .5;

  // Ice creeps up from the bottom, with a wavy edge.
  float frost = uIce > .995 ? 1. : uIce < .005 ? 0. : smoothstep(-.05, .07,
    uIce * 3.1 - .95 - p.y + .07 * sin(p.z * 9. + p.x * 5.) + .05 * sin(p.x * 17. - p.z * 13.));
  vec4 surface = material(id, p, light, fillLight, sky, ao, frost);

  vec3 reflected = reflect(ray, n);
  float highlights = softbox(reflected, key, keySide, keyUp, vec2(.26, .4), .13) * .56 * (.3 + .7 * lit)
                   + softbox(reflected, fill, fillSide, fillUp, vec2(.07, .46), .09) * .17;
  float rim = pow(1. - clamp(dot(n, -ray), 0., 1.), 4.);
  float gloss = surface.a;
  vec3 color = surface.rgb + gloss * ao * highlights + rim * gloss * .3 * vec3(.85, .93, 1.) * (.4 + .6 * sky);
  return pow(clamp(color, 0., 1.), vec3(.96));
}
`;
