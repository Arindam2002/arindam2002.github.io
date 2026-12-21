// Four of the things the duck wears or holds, the ones packed into uProps. Each grows or slides
// into place as its amount goes from 0 to 1.
export const props = `
vec2 addEnvelope(vec2 hit, vec3 head, float amount) {
  vec3 q = (head - vec3(.9, -.1, .03)) / amount;
  q.xy *= rotate(.14);
  q.x -= .5;
  return closest(hit, roundBox(q, vec3(.54, .36, .022), .018) * amount, ENVELOPE);
}

vec2 addChefHat(vec2 hit, vec3 head, float amount) {
  vec3 q = (head - vec3(-.07, .5, 0.)) / amount;
  q.xy *= rotate(-.13);
  float band = roundCylinder(q - vec3(0., .16, 0.), .41, .22, .03);
  vec3 top = q - vec3(0., .5, 0.);
  float puff = ellipsoid(top, vec3(.58, .3, .58)) - .035 * cos(atan(top.z, top.x) * 8.);
  return closest(hit, smoothMin(band, puff, .06) * .75 * amount, CHEF_HAT);
}

// The microphone stands in front of the duck, so it lives in body space, not head space.
vec2 addMicrophone(vec2 hit, vec3 p, float amount) {
  vec3 q = p - vec3(1.72, .98 - (1. - amount) * 2.6, 0.);
  vec3 grille = q;
  grille.xy *= rotate(-.5);
  hit = closest(hit, ellipsoid(grille, vec3(.2, .19, .19)), MIC);
  float stand = min(capsule(q, vec3(.06, -.1, 0.), vec3(.42, -.72, 0.), .075),
                    capsule(q, vec3(.36, -.6, 0.), vec3(.36, -1.9, 0.), .035));
  return closest(hit, stand, MIC_STAND);
}

vec2 addSweatband(vec2 hit, vec3 head, float amount) {
  vec3 q = head - vec3(-.02, .27, 0.);
  q.xy *= rotate(-.16);
  vec2 ring = abs(vec2(length(q.xz) - .545, q.y)) - vec2(.03, .095 * amount);
  return closest(hit, length(max(ring, 0.)) - .025, SWEATBAND);
}
`;
