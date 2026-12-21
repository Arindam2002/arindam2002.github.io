// The duck is drawn entirely in a fragment shader, from signed distance functions:
// no 3D library and no model file. GLSL wants every function defined before it's used,
// so the parts are joined in this order.
import { shapes } from './shapes.js';
import { props } from './props.js';
import { outfit } from './outfit.js';
import { model } from './model.js';
import { materials } from './materials.js';
import { lighting } from './lighting.js';
import { raymarch } from './raymarch.js';

export const fragmentShader = [shapes, props, outfit, model, materials, lighting, raymarch].join('\n');

// One triangle big enough to cover the canvas, so the fragment shader runs for every pixel.
export const vertexShader = `
attribute vec2 corner;

void main() {
  gl_Position = vec4(corner, 0., 1.);
}
`;
