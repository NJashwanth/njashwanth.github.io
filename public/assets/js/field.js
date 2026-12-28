// The hero "signal field": a grid of points that bends into flowing ribbons.
// Raw WebGL, no library. The left side holds as an ordered grid (structure),
// the right side flows (signal); scrolling the first screen bends more of the
// grid into the flow, and the pointer pushes points aside.

const VERTEX = `
attribute vec2 a_uv;
uniform float u_time;
uniform float u_morph;
uniform vec2 u_pointer;
uniform float u_pointerOn;
uniform float u_size;
varying float v_mix;
varying float v_core;

void main() {
  float u = a_uv.x;
  float v = a_uv.y;

  vec2 grid = vec2(u * 2.0 - 1.0, v * 2.0 - 1.0) * 0.86;

  float spread = mix(0.9, 0.32, u);
  float wave = sin(u * 4.2 - u_time * 0.55 + v * 2.6) * 0.18
             + sin(u * 9.0 + u_time * 0.35 + v * 5.0) * 0.035;
  vec2 ribbon = vec2(u * 2.0 - 1.0, (v - 0.5) * 2.0 * spread + wave * (0.4 + u));
  ribbon.x *= 0.92;

  float m = smoothstep(0.0, 1.0, clamp(u * 1.5 - 0.45 + u_morph * 0.9, 0.0, 1.0));
  vec2 p = mix(grid, ribbon, m);

  vec2 d = p - u_pointer;
  float r = length(d);
  p += u_pointerOn * normalize(d + 1e-5) * 0.09 * exp(-r * r * 22.0);

  gl_Position = vec4(p, 0.0, 1.0);
  v_mix = m;
  v_core = 1.0 - smoothstep(0.0, 0.07, abs(v - 0.5));
  gl_PointSize = u_size * (1.0 + m * 0.9 + v_core * m * 0.8);
}`;

const FRAGMENT = `
precision mediump float;
varying float v_mix;
varying float v_core;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = 1.0 - smoothstep(0.18, 0.5, d);
  vec3 grid = vec3(0.37, 0.33, 0.41);
  vec3 lilac = vec3(0.72, 0.64, 0.90);
  vec3 saffron = vec3(0.95, 0.65, 0.25);
  vec3 col = mix(grid, lilac, v_mix);
  col = mix(col, saffron, v_core * v_mix);
  gl_FragColor = vec4(col, a * mix(0.85, 1.0, v_mix));
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(log || 'shader compile failed');
  }
  return shader;
}

/**
 * Mounts the field into `host` (the element holding the SVG fallback).
 * Returns a stop function, or null when WebGL is unavailable.
 */
export function mountField(host) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return null;

  let program;
  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'link failed');
  } catch (err) {
    console.warn('[field] falling back to the drawing:', err);
    return null;
  }

  const COLS = 34;
  const ROWS = 27;
  const uv = new Float32Array(COLS * ROWS * 2);
  for (let r = 0, i = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      uv[i++] = c / (COLS - 1);
      uv[i++] = r / (ROWS - 1);
    }
  }

  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  const aUv = gl.getAttribLocation(program, 'a_uv');
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

  const loc = (name) => gl.getUniformLocation(program, name);
  const uTime = loc('u_time');
  const uMorph = loc('u_morph');
  const uPointer = loc('u_pointer');
  const uPointerOn = loc('u_pointerOn');
  const uSize = loc('u_size');

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  host.prepend(canvas);

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = host.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uSize, Math.max(2, (width / 160) * dpr));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  // Pointer, eased toward its target so the field moves like a surface.
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
  const onMove = (e) => {
    const rect = host.getBoundingClientRect();
    pointer.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.ton = Math.abs(pointer.tx) < 1.3 && Math.abs(pointer.ty) < 1.3 ? 1 : 0;
  };
  const onLeave = () => (pointer.ton = 0);
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);

  let morph = 0;
  let targetMorph = 0;
  const onScroll = () => {
    targetMorph = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.8)));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  let visible = true;
  let raf = 0;
  const start = performance.now();
  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    morph += (targetMorph - morph) * 0.06;
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    pointer.on += (pointer.ton - pointer.on) * 0.06;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime, (now - start) / 1000);
    gl.uniform1f(uMorph, morph);
    gl.uniform2f(uPointer, pointer.x, pointer.y);
    gl.uniform1f(uPointerOn, pointer.on);
    gl.drawArrays(gl.POINTS, 0, COLS * ROWS);
    raf = requestAnimationFrame(frame);
  };
  const kick = () => {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  io.observe(host);
  document.addEventListener('visibilitychange', kick);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    host.classList.remove('is-live');
  });

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', kick);
  }

  host.classList.add('is-live');
  kick();
  return stop;
}
