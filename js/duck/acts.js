import { clamp, smoothstep } from './math.js';

// Pointing at a post in the writing section makes the duck act it out: it freezes over for
// "The day our AI froze" and puts on a name badge for "The borrowed badge".
export function createActs(posts) {
  const amount = { ice: 0, badge: 0 };
  let wanted = '';

  for (const post of posts) {
    const name = post.dataset.act;
    const start = () => {
      wanted = name;
    };
    const stop = () => {
      if (wanted === name) wanted = '';
    };
    post.addEventListener('pointerenter', start);
    // Lifting a finger counts as leaving, so on touch screens the act stays for a moment.
    post.addEventListener('pointerleave', (event) => setTimeout(stop, event.pointerType === 'touch' ? 1500 : 0));
    post.addEventListener('focusin', start);
    post.addEventListener('focusout', stop);
  }

  // `here` is how much the duck is in the writing section, since it only acts there.
  return function apply(pose, here, dt) {
    for (const name in amount) {
      amount[name] = clamp(amount[name] + (wanted === name ? dt / 620 : -dt / 420), 0, 1);
      const shown = name === 'ice' ? amount[name] : smoothstep(amount[name]);
      pose[name] = Math.max(pose[name], shown * here);
    }
    if (pose.ice > 0.5) pose.followPointer = 0;
  };
}
