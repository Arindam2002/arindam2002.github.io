// The colour and glossiness of each material, as vec4(colour, gloss).
// light is the key light after shadows, fill the fill light, sky how much the surface faces up,
// ao the ambient occlusion, and frost how iced over this point is.
export const materials = `
vec4 material(int id, vec3 p, float light, float fill, float sky, float ao, float frost) {
  if (id == BODY) {
    vec3 yellow = mix(vec3(1., .55, .0), vec3(1., .815, .03), smoothstep(.05, .85, light * .8 + fill * .16 + sky * .12));
    vec3 color = yellow * (.6 + .46 * light + .14 * fill) * mix(vec3(.9, .62, .3), vec3(1.), ao);
    vec3 ice = mix(vec3(.36, .62, .8), vec3(.93, .985, 1.), light * .7 + sky * .3) * mix(.72, 1., ao);
    return vec4(mix(color, ice, frost), mix(.72, 1., frost));
  }
  if (id == BEAK) {
    vec3 color = mix(vec3(.78, .16, .02), vec3(1., .42, .07), light) * (.62 + .5 * light) * mix(.45, 1., ao);
    return vec4(mix(color, vec3(.62, .8, .9) * (.6 + .5 * light), frost * .8), .75);
  }
  if (id == EYES) {
    vec3 e = toHead(p);
    float catchlight = 1. - smoothstep(.036, .046, length(vec2(e.y - .262, abs(e.z) - .312)));
    vec3 color = vec3(.028, .024, .03);
    if (uHead.z < .5) color = mix(color, vec3(1.), catchlight);
    return vec4(color, 1.);
  }
  if (id == ENVELOPE) {
    // Paper with a folded flap, and airmail stripes around the edge.
    vec3 e = (toHead(p) - vec3(.9, -.1, .03)) / max(uProps.x, .01);
    e.xy *= rotate(.14);
    e.x -= .5;
    vec3 paper = vec3(.985, .98, .96);
    vec3 color = paper;
    if (e.y > -.08) color *= mix(.8, 1., smoothstep(.006, .016, abs(e.y - (abs(e.x) * .62 - .06))));
    if (abs(e.y) > .3 || abs(e.x) > .48) {
      float stripe = fract((e.x + e.y) * 4.6);
      color = stripe < .25 ? vec3(.83, .14, .16) : stripe < .5 ? paper : stripe < .75 ? vec3(.1, .28, .62) : paper;
    }
    return vec4(color * (.6 + .42 * light) * mix(.6, 1., ao), .1);
  }
  if (id == CHEF_HAT) {
    return vec4(vec3(.985, .98, .965) * (.56 + .46 * light + .05 * fill) * mix(.55, 1., ao), .08);
  }
  if (id == MIC) {
    vec3 e = p - vec3(1.72, .98, 0.);
    vec2 grille = abs(fract(vec2(atan(e.z, e.x) * 4.2, e.y * 15.)) - .5);
    return vec4(mix(vec3(.16), vec3(.5), smoothstep(.28, .42, max(grille.x, grille.y))) * (.5 + .7 * light), .6);
  }
  if (id == MIC_STAND) {
    return vec4(vec3(.2, .25, .27) * (.6 + .8 * light), .8);
  }
  if (id == SWEATBAND) {
    vec3 e = toHead(p) - vec3(-.02, .27, 0.);
    e.xy *= rotate(-.16);
    vec3 color = abs(e.y) < .034 ? vec3(.82, .13, .13) : vec3(.97, .965, .95);
    return vec4(color * (.58 + .44 * light) * mix(.6, 1., ao), .06);
  }
  if (id == GLASSES) {
    return vec4(.02, .022, .028, 1.25);
  }
  if (id == PENCIL) {
    // From the tip: graphite, bare wood, paint, the metal band and the eraser.
    vec3 e = toHead(p) - vec3(.86, -.115, .1);
    e.yz *= rotate(.1);
    vec3 color = e.z > .645 ? vec3(.1, .1, .12)
               : e.z > .51 ? vec3(.93, .76, .55)
               : e.z > -.5 ? vec3(.97, .965, .94)
               : e.z > -.58 ? vec3(.62, .68, .7)
               : vec3(.86, .3, .27);
    return vec4(color * (.6 + .46 * light) * mix(.6, 1., ao), .35);
  }
  if (id == TIE) {
    return vec4(vec3(.74, .11, .1) * (.62 + .5 * light) * mix(.6, 1., ao), .12);
  }
  if (id == COLLAR) {
    return vec4(vec3(.985, .98, .965) * (.58 + .44 * light + .05 * fill) * mix(.55, 1., ao), .08);
  }
  if (id == BADGE) {
    // A photo and three lines of text.
    vec2 e = vec2(p.z, p.y - .02 - (1. - uOutfit.w) * 1.5);
    vec3 color = vec3(.985, .98, .965);
    vec2 photo = abs(e - vec2(.12, -.01)) - vec2(.075, .1);
    if (max(photo.x, photo.y) < 0.) color = vec3(.1, .28, .36);
    if (abs(e.y - .05) < .016 && e.x < 0. && e.x > -.2) color = vec3(.1, .16, .18);
    if (abs(e.y + .02) < .012 && e.x < 0. && e.x > -.2) color = vec3(.55, .62, .64);
    if (abs(e.y + .08) < .012 && e.x < 0. && e.x > -.13) color = vec3(.55, .62, .64);
    return vec4(color * (.58 + .44 * light) * mix(.6, 1., ao), .3);
  }
  // LANYARD
  return vec4(vec3(.74, .11, .1) * (.62 + .5 * light) * mix(.6, 1., ao), .1);
}
`;
