import { clamp } from './math.js';

// The head turns towards the pointer for a while after it moves, then turns back.
// A nod dips the head, and fades out.
export function createGaze() {
  let target = null;
  let since = 0;
  let yaw = 0;
  let pitch = 0;
  let nod = 0;

  return {
    lookAt(x, y) {
      target = { x, y };
      since = performance.now();
    },
    nod() {
      nod = 0.2;
    },
    apply(pose, place, now, dt) {
      let wantYaw = 0;
      let wantPitch = 0;
      if (target && now - since < 2600 && pose.followPointer > 0.01) {
        const dx = clamp((target.x - place.x) / (innerWidth * 0.5), -1, 1);
        const dy = clamp((target.y - (place.y - place.scale * 0.6)) / (innerHeight * 0.6), -1, 1);
        wantYaw = clamp(-1.57 + dx * 1.05 - pose.yaw, -1.05, 1.05) - pose.headYaw;
        wantPitch = -dy * 0.38;
      }
      const ease = Math.min(1, dt / 150);
      yaw += (wantYaw * pose.followPointer - yaw) * ease;
      pitch += (wantPitch * pose.followPointer - pitch) * ease;
      nod *= Math.exp(-dt / 130);
      pose.headYaw += yaw;
      pose.headPitch += pitch - nod;
    },
  };
}

// Blinks every 2.6 to 6.4 seconds, except when frozen.
export function createBlink() {
  let next = 2600;
  let phase = 0;

  return function apply(pose, now, dt) {
    if (now > next) {
      phase = 1;
      next = now + 2600 + Math.random() * 3800;
    }
    phase = Math.max(0, phase - dt / 170);
    pose.blink = pose.ice > 0.5 ? 0 : Math.sin(Math.PI * phase);
  };
}

// Squeezing squashes the duck on a spring, so it wobbles back when let go. It also squashes
// a little as it takes off and lands.
export function createSquash() {
  let held = false;
  let amount = 0;
  let speed = 0;

  return {
    hold(down) {
      held = down;
    },
    apply(pose, t, dt) {
      speed += (((held ? 0.34 : 0) - amount) * 260 - speed * 13) * dt / 1000;
      amount += speed * dt / 1000;
      const takeoff = t > 0 ? Math.exp(-(((t - 0.08) / 0.06) ** 2)) * 0.14 : 0;
      const landing = t < 1 ? Math.exp(-(((t - 0.95) / 0.05) ** 2)) * 0.16 : 0;
      pose.squash = clamp(amount + takeoff + landing, -0.25, 0.5);
    },
  };
}

// While it talks, the beak flaps open and shut.
export function createTalk() {
  let left = 0;

  return {
    start() {
      left = 520;
    },
    apply(pose, dt) {
      if (left <= 0) return;
      left -= dt;
      pose.beakOpen = Math.max(pose.beakOpen, Math.abs(Math.sin(left / 70)) * 0.8);
    },
  };
}
