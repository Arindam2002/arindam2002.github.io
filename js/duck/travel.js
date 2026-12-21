import { clamp, mix, smoothstep } from './math.js';

// Reads where each slot is on the page. scale is pixels per model unit: the duck is about
// 2.75 units tall, so it fills the slot's height. inset is how far a notch reaches in from the sides.
export function measureSlots(elements) {
  const inset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--inset')) || 0;
  return [...elements].map((element) => {
    const box = element.getBoundingClientRect();
    return {
      name: element.dataset.pose,
      x: box.left + box.width / 2,
      y: box.top + scrollY + box.height / 2,
      scale: box.height / 2.75,
      sectionTop: element.closest('.section').getBoundingClientRect().top + scrollY,
      inset,
    };
  });
}

// The slot the duck should be in: it moves on once the next section is well into view.
export function targetSlot(slots) {
  let target = 0;
  while (target < slots.length - 1) {
    const next = slots[target + 1];
    const threshold = Math.min(innerHeight, next.sectionTop - slots[target].sectionTop) - innerHeight * 0.34;
    if (next.sectionTop - scrollY >= threshold) break;
    target++;
  }
  return target;
}

// `at` is the duck's position along the slots: 2.5 is halfway from the third to the fourth.
// It hops one slot every 640 ms and never falls more than one slot behind.
export function moveTowards(at, target, dt) {
  if (Math.abs(target - at) > 1.3) at = target - Math.sign(target - at);
  return at + clamp(target - at, -dt / 640, dt / 640);
}

// In the fitness section the duck runs across the screen as the section scrolls up, clear of any notch.
export function placeOf(slot) {
  if (slot.name !== 'fitness') return slot;
  const progress = smoothstep((innerHeight * 0.74 - (slot.sectionTop - scrollY)) / (innerHeight * 0.7));
  const start = slot.inset + slot.scale * 1.5;
  const end = innerWidth - slot.inset - slot.scale * 2.1;
  return { ...slot, x: mix(start, end, progress), running: true };
}

// Where the duck is `t` of the way through a hop from one slot to the next. lift is 1 at the
// top of the jump, where the duck also looks a little smaller.
export function hop(from, to, t) {
  const lift = Math.sin(Math.PI * t);
  return {
    lift,
    x: mix(from.x, to.x, t * t * (1.6 - 0.6 * t)),
    y: from.y + (to.y - from.y) * (1.85 * t * t - 0.85 * t),
    scale: mix(from.scale, to.scale, t) * (1 - lift * 0.14),
  };
}

// How much the duck is in any of these sections, `t` of the way from one slot to the next.
export function presenceIn(names, from, to, t) {
  return (names.includes(from.name) ? 1 - t : 0) + (names.includes(to.name) ? t : 0);
}

// Mid-hop it spins a little and leans into the jump. Running, it rocks with each stride.
// On water, it bobs.
export function addTravelMotion(pose, place, from, to, t, now) {
  pose.yaw += place.lift * 0.5;
  pose.roll += place.lift * (to.x > from.x ? -0.22 : 0.22);

  const runner = from.running && t < 0.5 ? from : to.running && t >= 0.5 ? to : null;
  if (runner) {
    const stride = runner.x / (runner.scale * 0.34);
    pose.roll += Math.sin(stride) * 0.1 * (1 - place.lift);
    place.y -= Math.abs(Math.sin(stride)) * runner.scale * 0.12 * (1 - place.lift);
  }

  const afloat = presenceIn(['hero', 'ask'], from, to, t);
  place.y += Math.sin(now / 820) * place.scale * 0.03 * afloat;
  pose.roll += Math.sin(now / 1130) * 0.022 * afloat;
}
