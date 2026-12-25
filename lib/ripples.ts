/**
 * A still, dark surface that ripples where the cursor moves. Drawn as
 * translucent light and shade, so it sits over the page background in either
 * theme. It renders only while something is moving and costs nothing at rest.
 */

const MAX_DROPS = 18;
const LIFETIME = 3.4;
const SPACING = 64;

const vertexSource = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentSource = `
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform vec4 drops[${MAX_DROPS}];   // x, y, age, strength
uniform vec4 glint;                 // colour and peak opacity of lit slopes
uniform vec4 shade;                 // the same for slopes facing away

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  vec2 slope = vec2(0.0);
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    vec4 drop = drops[i];
    if (drop.w <= 0.0) continue;
    vec2 away = p - drop.xy;
    float d = length(away) + 0.001;
    float edge = d - drop.z * 105.0;
    float spread = 26.0 + drop.z * 26.0;
    // Swells in rather than popping up under the cursor.
    float swell = drop.w * smoothstep(0.0, 0.45, drop.z) * exp(-edge * edge / (spread * spread)) * exp(-drop.z * 1.1);
    slope += away / d * swell * (cos(edge * 0.105) - edge * 19.0 / (spread * spread) * sin(edge * 0.105));
  }
  float light = dot(slope, vec2(-0.5, -0.866));
  float lit = smoothstep(0.0, 1.0, light) * glint.a;
  float dim = smoothstep(0.0, 1.0, -light) * shade.a;
  gl_FragColor = vec4(glint.rgb * lit + shade.rgb * dim, lit + dim);
}`;

const themes = {
  dark: { glint: [0.72, 0.87, 1, 0.28], shade: [0, 0, 0, 0.55] },
  light: { glint: [1, 1, 1, 0.95], shade: [0.16, 0.28, 0.45, 0.2] },
};

/** Follows the pointer across `host`. Throws when WebGL is unavailable. */
export function mountRipples(canvas: HTMLCanvasElement, host: HTMLElement): () => void {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL unavailable');

  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Link failed');
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { size: at('size'), ratio: at('ratio'), drops: at('drops[0]'), glint: at('glint'), shade: at('shade') };

  const drops = Array.from({ length: MAX_DROPS }, () => ({ x: 0, y: 0, age: LIFETIME, strength: 0 }));
  const packed = new Float32Array(MAX_DROPS * 4);
  let next = 0;
  let frame = 0;
  let last = 0;

  function draw() {
    drops.forEach((drop, i) => packed.set([drop.x, drop.y, drop.age, drop.age < LIFETIME ? drop.strength : 0], i * 4));
    const { glint, shade } = themes[document.documentElement.classList.contains('dark') ? 'dark' : 'light'];
    gl!.uniform4fv(uniforms.drops, packed);
    gl!.uniform4fv(uniforms.glint, glint);
    gl!.uniform4fv(uniforms.shade, shade);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    let moving = false;
    for (const drop of drops) {
      drop.age += dt;
      if (drop.age < LIFETIME) moving = true;
    }
    draw();
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  function add(x: number, y: number, strength: number) {
    drops[next] = { x, y, age: 0, strength };
    next = (next + 1) % MAX_DROPS;
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    // Soft shapes hide a low pixel ratio, so there is no need to pay for more.
    const ratio = Math.min(1.25, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.size, width, height);
    gl.uniform1f(uniforms.ratio, ratio);
    draw();
  });
  resize.observe(canvas);

  let lastX = 0;
  let lastY = 0;
  let inside = false;
  const onMove = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const moved = Math.hypot(x - lastX, y - lastY);
    if (inside && moved < SPACING) return;
    // Quick strokes push harder than slow ones.
    if (inside) add(x, y, Math.min(0.85, 0.45 + moved / 260));
    inside = true;
    lastX = x;
    lastY = y;
  };
  const onLeave = () => {
    inside = false;
  };
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerleave', onLeave);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
