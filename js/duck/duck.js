import { createActs } from './acts.js';
import { createBlink, createGaze, createSquash, createTalk } from './habits.js';
import { blendPoses, poses } from './poses.js';
import { createRenderer } from './renderer.js';
import { squeak } from './squeak.js';
import { addTravelMotion, hop, measureSlots, moveTowards, placeOf, presenceIn, targetSlot } from './travel.js';

// The live duck: one small canvas that hops from slot to slot as you scroll down the page.
// Returns null when it can't draw, and the still pictures stay where they are.
export function startDuck({ stage, slots: slotElements, posts }) {
  const canvas = stage.querySelector('canvas');
  const button = stage.querySelector('button');
  const draw = createRenderer(canvas);
  if (!draw) return null;

  const root = document.documentElement;
  const act = createActs(posts);
  const gaze = createGaze();
  const blink = createBlink();
  const squash = createSquash();
  const talk = createTalk();

  let slots = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let pixelRatio = 1;
  let maxPixelRatio = 1.75;
  let slowFrames = 0;
  let lastDrawn = '';
  let at = null;
  let previous = 0;
  let frameId = 0;
  let squeezed = false;

  // The canvas only has to fit the biggest duck and what it holds, not the whole page.
  function measure() {
    slots = measureSlots(slotElements);
    const biggest = Math.max(...slots.map((slot) => slot.scale));
    pixelRatio = Math.min(devicePixelRatio || 1, maxPixelRatio);
    canvasWidth = Math.ceil(Math.min(biggest * 5.6, innerWidth * 1.5));
    canvasHeight = Math.ceil(biggest * 4.2);
    canvas.width = canvasWidth * pixelRatio;
    canvas.height = canvasHeight * pixelRatio;
    canvas.style.width = `${canvasWidth}px`;
    canvas.style.height = `${canvasHeight}px`;
    lastDrawn = '';
  }

  function frame(now) {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(50, now - previous);
    previous = now;

    const target = targetSlot(slots);
    at = moveTowards(at ?? target, target, dt);
    const index = Math.min(slots.length - 2, Math.floor(at));
    const t = at - index;
    const from = placeOf(slots[index]);
    const to = placeOf(slots[index + 1]);

    const pose = blendPoses(poses[from.name], poses[to.name], t);
    const place = hop(from, to, t);
    root.classList.toggle('duck-airborne', t > 0.14 && t < 1);
    addTravelMotion(pose, place, from, to, t, now);
    act(pose, presenceIn(['writing'], from, to, t), dt);
    gaze.apply(pose, place, now, dt);
    blink(pose, now, dt);
    squash.apply(pose, t, dt);
    talk.apply(pose, dt);
    render(pose, place, dt);
  }

  function render(pose, place, dt) {
    const left = place.x - canvasWidth / 2;
    const top = place.y - canvasHeight / 2;
    canvas.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    button.style.width = `${place.scale * 2.1}px`;
    button.style.height = `${place.scale * 2.3}px`;
    button.style.transform = `translate3d(${place.x - place.scale * 1.05}px, ${place.y - place.scale * 1.05}px, 0)`;

    // Moving the canvas is cheap. Redraw only when the duck itself has changed.
    const key = Object.values(pose).map((value) => value.toFixed(3)).join() + place.scale.toFixed(1);
    if (key === lastDrawn) return;
    lastDrawn = key;
    draw(pose, place.scale * pixelRatio, (canvasWidth * pixelRatio) / 2, (canvasHeight * pixelRatio) / 2);

    // If drawing keeps being slow, drop to a lower resolution.
    slowFrames = dt > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 0.25);
    if (slowFrames > 14 && maxPixelRatio > 0.8) {
      maxPixelRatio *= 0.75;
      slowFrames = 0;
      measure();
    }
  }

  function squeeze(down) {
    if (down === squeezed) return;
    squeezed = down;
    squash.hold(down);
    squeak(down ? 'squeeze' : 'release');
  }

  button.addEventListener('pointerdown', () => squeeze(true));
  addEventListener('pointerup', () => squeeze(false));
  addEventListener('pointercancel', () => squeeze(false));
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!event.repeat) squeeze(true);
  });
  button.addEventListener('keyup', () => squeeze(false));
  button.addEventListener('blur', () => squeeze(false));
  addEventListener('pointermove', (event) => gaze.lookAt(event.clientX, event.clientY + scrollY), { passive: true });

  measure();
  root.classList.add('duck-live');
  frameId = requestAnimationFrame(frame);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frameId);
    root.classList.remove('duck-live', 'duck-airborne');
  });

  return {
    talk: () => talk.start(),
    // Nods along and looks at (x, y), a point on the page.
    listen(x, y) {
      gaze.nod();
      gaze.lookAt(x, y);
    },
  };
}
