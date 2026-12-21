import { fragmentShader, vertexShader } from './shader/index.js';

// Returns a function that draws the duck on the canvas, or null without WebGL.
export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const program = createProgram(gl, vertexShader, fragmentShader);
  if (!program) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniforms = {};
  for (const name of ['uCenter', 'uScale', 'uBody', 'uHead', 'uProps', 'uOutfit', 'uIce']) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  // Draws the duck in `pose`, centred at (x, y) on the canvas, `scale` pixels per model unit.
  return function draw(pose, scale, x, y) {
    const { width, height } = canvas;
    gl.disable(gl.SCISSOR_TEST);
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    // Only shade the box the duck can be in. The mic stand reaches further down.
    const below = pose.mic > 0.01 ? 3.6 : 2.1;
    const tall = pose.mic > 0.01 ? 6 : 4.5;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(
      Math.max(0, Math.floor(x - 2.75 * scale)),
      Math.max(0, Math.floor(y - below * scale)),
      Math.min(width, Math.ceil(5.5 * scale)),
      Math.min(height, Math.ceil(tall * scale)),
    );

    gl.uniform2f(uniforms.uCenter, x, y);
    gl.uniform1f(uniforms.uScale, scale);
    gl.uniform4f(uniforms.uBody, pose.yaw, pose.pitch, pose.squash, pose.roll);
    gl.uniform4f(uniforms.uHead, pose.headYaw, pose.headPitch, pose.blink, pose.beakOpen);
    gl.uniform4f(uniforms.uProps, pose.envelope, pose.chefHat, pose.mic, pose.sweatband);
    gl.uniform4f(uniforms.uOutfit, pose.sunglasses, pose.readingGlasses, pose.tie, pose.badge);
    gl.uniform1f(uniforms.uIce, pose.ice);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  console.error(gl.getShaderInfoLog(shader));
  return null;
}

function createProgram(gl, vertexSource, fragmentSource) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error(gl.getProgramInfoLog(program));
  return null;
}
