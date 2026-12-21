import { mix, smoothstep } from './math.js';

// How the duck sits in each section: which way it faces, and what it wears or holds.
// Angles are in radians. followPointer is how much its head turns to follow the pointer.
const resting = {
  yaw: -0.95,
  pitch: 0.1,
  roll: 0,
  squash: 0,
  headYaw: 0,
  headPitch: 0,
  blink: 0,
  beakOpen: 0,
  envelope: 0,
  chefHat: 0,
  mic: 0,
  sweatband: 0,
  sunglasses: 0,
  readingGlasses: 0,
  tie: 0,
  badge: 0,
  ice: 0,
  followPointer: 1,
};

const sections = {
  hero: { headYaw: -0.45 },
  work: { yaw: -0.69, headYaw: -0.25 },
  agent: { yaw: -2.78, pitch: 0.08, envelope: 1, beakOpen: 0.4, followPointer: 0.25 },
  canteen: { yaw: -2.35, pitch: 0.08, chefHat: 1, headYaw: 0.3 },
  writing: { yaw: -1.14, pitch: 0.08, readingGlasses: 1, beakOpen: 0.3, headYaw: -0.12, followPointer: 0.5 },
  music: { yaw: -0.3, pitch: 0.06, mic: 1, beakOpen: 0.75, followPointer: 0 },
  fitness: { yaw: -0.12, pitch: 0.06, sweatband: 1, followPointer: 0 },
  trip: { yaw: -2.52, pitch: 0.09, sunglasses: 1, followPointer: 0.5 },
  hire: { yaw: -1.57, pitch: 0.04, tie: 1, followPointer: 0.7 },
  ask: { yaw: -2.3, headYaw: 0.42 },
};

export const poses = Object.fromEntries(
  Object.entries(sections).map(([name, pose]) => [name, { ...resting, ...pose }]),
);

// Props aren't blended: the old one comes off early in the hop and the new one goes on late,
// so the duck never wears two at once.
const PROPS = new Set(['envelope', 'chefHat', 'mic', 'sweatband', 'sunglasses', 'readingGlasses', 'tie', 'badge']);

export function blendPoses(from, to, t) {
  const pose = {};
  for (const key in from) {
    pose[key] = PROPS.has(key)
      ? from[key] * (1 - smoothstep(t * 2.4)) + to[key] * smoothstep(t * 2.4 - 1.4)
      : mix(from[key], to[key], t);
  }
  return pose;
}
