// The duck itself: body, head, beak and eyes, plus whatever it wears or holds.
// Thin parts (pencil, tie, badge) cast no shadows: they would only add noise.
export const model = `
vec2 addBeak(vec2 hit, vec3 head) {
  float open = uHead.w;
  vec3 k = head - vec3(.62, -.1, 0.);
  float smile = k.x * k.x * .62 - k.z * k.z * .2;
  vec3 upper = k - vec3(.04, .045 + smile, 0.);
  upper.xy *= rotate(-.1 - open * .25);
  vec3 lower = k - vec3(-.01, -.035 + smile * .8 - open * .03, 0.);
  lower.xy *= rotate(-.02 + open * .62);
  float beak = smoothMin(ellipsoid(upper, vec3(.34, .085, .31)), ellipsoid(lower, vec3(.28, .08, .25)), .016);
  return closest(hit, beak * .8, BEAK);
}

vec2 addEyes(vec2 hit, vec3 head) {
  vec3 eye = vec3(head.xy, abs(head.z)) - vec3(.45, .185, .35);
  eye.xz *= rotate(-.66);
  eye.xy *= rotate(-.3);
  float blink = uHead.z;
  return closest(hit, ellipsoid(eye, vec3(.055, .158 * (1. - blink * .88), .122)), EYES);
}

vec2 map(vec3 p, bool withThinParts) {
  // Squashing presses the duck down from the top and makes it a little wider.
  float squash = uBody.z;
  p.y = (p.y + .74) / (1. - squash) - .74;
  p.xz *= 1. - squash * .42;

  float body = ellipsoid(p - vec3(-.02, -.02, 0.), vec3(1.1, .74, .88));
  body = smoothMin(body, ellipsoid(p - vec3(.42, .14, 0.), vec3(.7, .62, .7)), .3);
  vec3 tail = p - vec3(-1.02, .4, 0.);
  tail.xy *= rotate(.72);
  body = smoothMin(body, ellipsoid(tail, vec3(.42, .17, .34)), .34);
  body = smoothMax(body, -(p.y + .66), .12);  // a flat bottom, so it floats upright
  vec3 wing = vec3(p.xy, abs(p.z)) - vec3(-.26, .1, .74);
  wing.xy *= rotate(.3);
  wing.yz *= rotate(-.2);
  body = smoothMin(body, ellipsoid(wing, vec3(.62, .36, .2)), .07);
  body = smoothMin(body, ellipsoid(p - vec3(.5, .64, 0.), vec3(.42, .36, .42)), .22);
  float chest = body;

  vec3 head = toHead(p);
  body = smoothMin(body, ellipsoid(head, vec3(.61, .6, .6)), .1);
  vec2 hit = vec2(body, float(BODY));
  hit = addBeak(hit, head);
  hit = addEyes(hit, head);

  if (uProps.x > .01) hit = addEnvelope(hit, head, uProps.x);
  if (uProps.y > .01) hit = addChefHat(hit, head, uProps.y);
  if (uProps.z > .01) hit = addMicrophone(hit, p, uProps.z);
  if (uProps.w > .01) hit = addSweatband(hit, head, uProps.w);
  if (uOutfit.x > .01) hit = addSunglasses(hit, head, uOutfit.x);
  if (uOutfit.y > .01) {
    hit = addReadingGlasses(hit, head, uOutfit.y);
    if (withThinParts) hit = addPencil(hit, head, uOutfit.y);
  }
  if (withThinParts && uOutfit.z > .01) hit = addTie(hit, p, chest, uOutfit.z);
  if (withThinParts && uOutfit.w > .01) hit = addBadge(hit, p, chest, uOutfit.w);
  return hit;
}
`;
