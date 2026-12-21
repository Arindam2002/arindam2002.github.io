import { startDuck } from './duck/duck.js';
import { revealOnScroll } from './reveal.js';
import { setUpTellTheDuck } from './tell-the-duck.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

revealOnScroll(document.querySelectorAll('[data-reveal]'));

// With reduced motion, or without WebGL, the duck stays a still picture in each section.
const duck = reduceMotion
  ? null
  : startDuck({
      stage: document.getElementById('duck-stage'),
      slots: document.querySelectorAll('.duck-slot'),
      posts: document.querySelectorAll('[data-act]'),
    });

setUpTellTheDuck(document.getElementById('tell-the-duck'), {
  reply: document.getElementById('reply'),
  emailLink: document.getElementById('email-this'),
  duck,
  animate: !reduceMotion,
});
