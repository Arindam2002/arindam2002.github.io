// The other four, packed into uOutfit. Glasses drop in from above. The tie and the badge are cut
// to the shape of the chest, so they take its distance field as well.
export const outfit = `
vec2 addSunglasses(vec2 hit, vec3 head, float amount) {
  float away = 1. - amount;
  vec3 a = vec3(head.xy, abs(head.z)) - vec3(away * .45, away * 1.1, 0.);
  vec3 lens = a - vec3(.545, .18, .372);
  lens.xz *= rotate(-.6);
  lens.xy *= rotate(-.16);
  lens.z *= 1. - lens.y * .5;
  float lenses = roundBox(lens, vec3(.034, .185, .245), .03) * .85;
  float bridge = capsule(a, vec3(.66, .245, 0.), vec3(.64, .25, .17), .03);
  float arm = capsule(a, vec3(.37, .25, .575), vec3(-.2, .16, .6), .03);
  return closest(hit, min(lenses, min(bridge, arm)), GLASSES);
}

vec2 addReadingGlasses(vec2 hit, vec3 head, float amount) {
  float away = 1. - amount;
  vec3 a = vec3(head.xy, abs(head.z)) - vec3(away * .5, away * 1.1, 0.);
  vec3 lens = a - vec3(.56, .13, .345);
  lens.xz *= rotate(-.5);
  lens.xy *= rotate(-.12);
  float rim = length(vec2(length(lens.yz) - .215, lens.x)) - .024;
  float bridge = capsule(a, vec3(.69, .17, 0.), vec3(.665, .16, .14), .024);
  float arm = min(capsule(a, vec3(.44, .17, .545), vec3(.12, .185, .588), .02),
                  capsule(a, vec3(.12, .185, .588), vec3(-.28, .17, .535), .02));
  return closest(hit, min(rim, min(bridge, arm)) * .9, GLASSES);
}

vec2 addPencil(vec2 hit, vec3 head, float amount) {
  float away = 1. - amount;
  vec3 q = head - vec3(.86 + away * .6, -.115 - away * 1.2, .1);
  q.yz *= rotate(.1);
  float radius = .06 * clamp((.7 - q.z) / .19, .1, 1.);  // sharpened at one end
  return closest(hit, max(length(q.xy) - radius, abs(q.z) - .68) * .8, PENCIL);
}

vec2 addTie(vec2 hit, vec3 p, float chest, float amount) {
  float y = p.y;
  float width = y > -.12 ? mix(.185, .07, clamp((y + .12) / .6, 0., 1.))
                         : .185 * max(0., 1. - (-.12 - y) / .17);
  float blade = max(max((abs(p.z) - width * amount) * .85, y - .5), -y - .282);
  blade = max(max(blade, chest - .045), -p.x + .3);
  float knotWidth = mix(.07, .115, clamp((y - .45) / .17, 0., 1.)) * amount;
  float knot = max(max((abs(p.z) - knotWidth) * .85, abs(y - .535) - .09), max(chest - .085, -p.x + .3));
  hit = closest(hit, min(blade, knot) * .8, TIE);

  float notch = .1 * (1. - smoothstep(.02, .3, abs(p.z))) * step(.5, p.x) * smoothstep(0., .1, abs(p.z));
  float collar = max(abs(y - .66 + .16 * (p.x - .5)) - .075 - notch, chest - .06 * amount);
  return closest(hit, collar * .8, COLLAR);
}

vec2 addBadge(vec2 hit, vec3 p, float chest, float amount) {
  float drop = (1. - amount) * 1.5;
  vec2 d = abs(vec2(p.z, p.y - .02 - drop)) - vec2(.235, .17);
  float card = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .025;
  hit = closest(hit, max(max(card, chest - .05), -p.x + .3) * .8, BADGE);

  float strap = abs(abs(p.z) - .06 - .42 * max(0., p.y - .2 - drop)) - .028;
  float lanyard = max(max(max(strap, -p.y + .19 + drop), p.y - .74), max(chest - .035, -p.x + .1));
  return closest(hit, lanyard * .75, LANYARD);
}
`;
