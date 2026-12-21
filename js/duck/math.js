export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const mix = (from, to, t) => from + (to - from) * t;

// Eases from 0 to 1 as t goes from 0 to 1, and holds outside that range.
export function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}
