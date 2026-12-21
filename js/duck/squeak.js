// A rubber duck squeak, made on the spot: a buzzy tone through a narrow filter, its pitch
// bending up when squeezed and down when let go.
const SOUNDS = {
  squeeze: { from: 720, peak: 1420, to: 1180, seconds: 0.16, volume: 0.13 },
  release: { from: 1150, peak: 760, to: 620, seconds: 0.11, volume: 0.07 },
};

let audio = null;

export function squeak(kind) {
  if (!audio) {
    if (!window.AudioContext) return;
    audio = new AudioContext();
  }
  const { from, peak, to, seconds, volume } = SOUNDS[kind];
  const start = audio.currentTime;
  const tone = audio.createOscillator();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();

  tone.type = 'sawtooth';
  tone.frequency.setValueAtTime(from, start);
  tone.frequency.exponentialRampToValueAtTime(peak, start + seconds * 0.4);
  tone.frequency.exponentialRampToValueAtTime(to, start + seconds);
  filter.type = 'bandpass';
  filter.frequency.value = 2300;
  filter.Q.value = 1.1;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);

  tone.connect(filter).connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + seconds + 0.02);
}
