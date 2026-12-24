/**
 * One lane of a swimming pool, seen from above. Raw WebGL: a single quad, with
 * ripples summed from a short list of recent drops. No texture passes, so it
 * stays cheap enough to run beside everything else on the page.
 */

const MAX_DROPS = 20;
const SWIM_SPEED = 46;
const STROKE_RATE = 5.2;
const TURN_SECONDS = 0.75;

const vertexSource = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const fragmentSource = `
precision highp float;
uniform vec2 size;
uniform float ratio;
uniform float time;
uniform vec4 drops[${MAX_DROPS}];   // x, y, birth, strength
uniform vec4 swimmer;               // x, y, facing (-1..1), stroke phase
uniform float glide;                // 1 just after a turn, under water

float capsule(vec2 p, vec2 a, vec2 b, float ra, float rb) {
  vec2 ab = b - a;
  float k = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * k) - mix(ra, rb, k);
}

float height(vec2 p) {
  float h = 0.55 * sin(p.x * 0.045 + time * 1.1) + 0.45 * sin(p.y * 0.07 - time * 0.9 + p.x * 0.02)
          + 0.3 * sin((p.x - p.y) * 0.05 + time * 1.4);
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    float age = time - drops[i].z;
    if (age < 0.0 || age > 3.2) continue;
    float edge = distance(p, drops[i].xy) - age * 62.0;
    float spread = 9.0 + age * 9.0;
    h += drops[i].w * 5.0 * exp(-edge * edge / (spread * spread)) * exp(-age * 1.5) * sin(edge * 0.34);
  }
  return h;
}

vec2 cell(vec2 c) {
  return fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5453);
}

// Light gathered along the seams between drifting cells.
float caustic(vec2 p, float speed) {
  vec2 base = floor(p);
  vec2 f = p - base;
  float near = 8.0;
  float next = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 c = 0.5 + 0.42 * sin(time * speed + 6.2831 * cell(base + o));
    float d = length(o + c - f);
    if (d < near) { next = near; near = d; } else if (d < next) next = d;
  }
  return pow(1.0 - smoothstep(0.0, 0.34, next - near), 2.0);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float h = height(p);
  vec2 slope = vec2(height(p + vec2(1.0, 0.0)) - h, height(p + vec2(0.0, 1.0)) - h);

  // The floor, bent by the surface above it.
  vec2 q = p + slope * 9.0;
  float mid = size.y * 0.5;
  vec3 colour = mix(vec3(0.035, 0.33, 0.47), vec3(0.06, 0.46, 0.6), smoothstep(0.0, size.x, q.x));
  vec2 tile = abs(fract(q / 13.0) - 0.5);
  colour *= 1.0 - 0.13 * smoothstep(0.44, 0.49, max(tile.x, tile.y));
  float inset = 34.0;
  float lane = step(abs(q.y - mid), 5.0) * step(inset, q.x) * step(q.x, size.x - inset);
  float cross = step(abs(q.y - mid), 17.0) * (step(abs(q.x - inset), 4.5) + step(abs(q.x - size.x + inset), 4.5));
  colour = mix(colour, vec3(0.02, 0.11, 0.2), 0.8 * min(1.0, lane + cross));
  float light = caustic(q * 0.03, 0.8) * 0.6 + caustic(q * 0.052 + 7.0, 1.1) * 0.4;
  colour += vec3(0.32, 0.5, 0.48) * light * 0.62;

  // The surface: a soft sheen on slopes facing the light.
  float sheen = dot(slope, normalize(vec2(-0.6, -0.8)));
  colour += vec3(0.75, 0.92, 1.0) * smoothstep(0.12, 1.5, sheen) * 0.75;
  colour *= 1.0 - 0.3 * smoothstep(0.1, 1.6, -sheen);

  // Lane ropes ride on the water.
  float bob = h * 0.35;
  for (int i = 0; i < 2; i++) {
    float y = (i == 0 ? 15.0 : size.y - 15.0) + bob;
    float along = fract(p.x / 9.0);
    float block = mod(floor(p.x / 63.0), 2.0);
    float disc = 4.2 * sqrt(max(0.0, 1.0 - pow(abs(along - 0.5) * 2.05, 4.0)));
    float cover = smoothstep(0.6, -0.6, abs(p.y - y) - disc);
    vec3 floatColour = mix(vec3(0.95, 0.71, 0.27), vec3(0.93, 0.96, 0.98), block);
    colour = mix(colour * (1.0 - 0.25 * smoothstep(8.0, 0.0, abs(p.y - y - 5.0))), floatColour * (0.72 + 0.32 * smoothstep(3.5, -3.5, p.y - y)), cover);
  }

  // The swimmer, facing +x in its own frame.
  float facing = swimmer.z;
  float squash = max(abs(facing), 0.3) * (facing < 0.0 ? -1.0 : 1.0);
  vec2 s = (p - swimmer.xy) * vec2(1.0 / squash, 1.0) / 1.5;
  if (abs(s.x) < 46.0 && abs(s.y) < 24.0) {
    float phase = swimmer.w;
    float kick = sin(phase * 3.0) * 1.7 * (1.0 - glide * 0.5);
    float legs = min(capsule(s, vec2(-9.0, 2.1), vec2(-25.0, 2.4 + kick), 2.3, 1.2), capsule(s, vec2(-9.0, -2.1), vec2(-25.0, -2.4 + kick), 2.3, 1.2));
    float trunk = capsule(s, vec2(8.0, 0.0), vec2(-7.0, 0.0), 5.6, 3.7);
    float shorts = capsule(s, vec2(-6.0, 0.0), vec2(-10.5, 0.0), 4.1, 3.9);
    float cap = length((s - vec2(17.0, 0.0)) * vec2(0.88, 1.0)) - 4.1;
    vec3 skin = vec3(0.93, 0.73, 0.57);
    float soft = 0.7;
    // White water off the kick.
    float foam = smoothstep(9.0, 1.0, length((s - vec2(-28.0, 0.0)) * vec2(0.55, 1.0)));
    foam *= smoothstep(0.9, 0.15, length(fract(s * 0.42 + cell(vec2(floor(time * 12.0)))) - 0.5) + cell(floor(s * 0.42 + cell(vec2(floor(time * 12.0))))).x * 0.7) * (1.0 - glide);
    colour = mix(colour, vec3(0.92, 0.98, 1.0), foam * 0.7);
    vec3 body = colour;
    body = mix(body, skin * 0.93, smoothstep(soft, -soft, legs));
    for (int i = 0; i < 2; i++) {
      float side = i == 0 ? 1.0 : -1.0;
      float a = phase + (i == 0 ? 0.0 : 3.14159);
      // Sweep forward over the water, then pull back beneath it.
      vec2 reach = vec2(9.0 + 15.0 * cos(a), side * (6.0 + 5.5 * abs(sin(a))));
      vec2 hand = mix(reach, vec2(29.0, side * 1.6), glide);
      float over = max(smoothstep(-0.35, 0.35, -sin(a)), 0.0);
      float arm = capsule(s, vec2(8.5, side * 4.8), hand, 2.1, 1.5);
      vec3 armColour = mix(mix(skin, vec3(0.1, 0.5, 0.62), 0.5), skin * 1.04, over);
      body = mix(body, armColour, smoothstep(soft, -soft, arm));
    }
    body = mix(body, skin * (0.92 + 0.16 * smoothstep(4.0, -4.0, s.y)), smoothstep(soft, -soft, trunk));
    body = mix(body, vec3(0.07, 0.08, 0.11), smoothstep(soft, -soft, shorts));
    body = mix(body, vec3(0.95, 0.71, 0.27) * (0.88 + 0.24 * smoothstep(3.0, -3.0, s.y)), smoothstep(soft, -soft, cap));
    colour = mix(body, mix(body, colour, 0.55), glide);
  }

  gl_FragColor = vec4(colour, 1.0);
}`;

export interface Pool {
  dispose: () => void;
}

/** Throws when WebGL is unavailable; the caller keeps its CSS backdrop. */
export function mountPool(canvas: HTMLCanvasElement): Pool {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL unavailable');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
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
  const uniforms = {
    size: at('size'),
    ratio: at('ratio'),
    time: at('time'),
    drops: at('drops[0]'),
    swimmer: at('swimmer'),
    glide: at('glide'),
  };

  let width = 1;
  let height = 1;
  let ratio = 1;
  let clock = 4;
  const drops = new Float32Array(MAX_DROPS * 4).fill(-100);
  let dropIndex = 0;

  function drop(x: number, y: number, strength: number) {
    drops.set([x, y, clock, strength], dropIndex * 4);
    dropIndex = (dropIndex + 1) % MAX_DROPS;
  }

  /* ---------- Laps ---------- */

  const WALL = 44;
  let x = -1;
  let heading = 1;
  let facing = 1;
  let phase = 0;
  let glide = 0;
  let turning = 0;
  let wake = 0;

  function swim(dt: number) {
    if (turning > 0) {
      // Flip turn: tuck, rotate, push off the wall and glide.
      turning = Math.max(0, turning - dt);
      const k = 1 - turning / TURN_SECONDS;
      facing = -heading * Math.cos(Math.PI * k);
      if (turning === 0) {
        facing = heading;
        glide = 1;
        drop(x - heading * 18, height / 2, 0.9);
      }
      return;
    }
    glide = Math.max(0, glide - dt / 1.3);
    x += heading * SWIM_SPEED * (1 + glide * 1.1) * dt;
    const before = phase;
    phase += STROKE_RATE * (1 - glide) * dt;
    // A ripple each time a hand enters the water.
    if (glide < 0.2 && Math.floor(before / Math.PI) !== Math.floor(phase / Math.PI)) {
      const side = Math.floor(phase / Math.PI) % 2 ? -1 : 1;
      drop(x + heading * 28, height / 2 + side * 8, 0.42);
    }
    wake += dt;
    if (wake > 0.42) {
      wake = 0;
      drop(x - heading * 32, height / 2, 0.3);
    }
    if ((heading > 0 && x > width - WALL) || (heading < 0 && x < WALL)) {
      heading = -heading;
      turning = TURN_SECONDS;
      drop(x + -heading * 14, height / 2, 0.8);
    }
  }

  function draw() {
    gl!.uniform2f(uniforms.size, width, height);
    gl!.uniform1f(uniforms.ratio, ratio);
    gl!.uniform1f(uniforms.time, clock);
    gl!.uniform4fv(uniforms.drops, drops);
    gl!.uniform4f(uniforms.swimmer, x, height / 2, facing, phase % (Math.PI * 2));
    gl!.uniform1f(uniforms.glide, glide);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  let frame = 0;
  let last = 0;
  let onScreen = false;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    swim(dt);
    draw();
  };
  const update = () => {
    const run = onScreen && !document.hidden && !calm;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!run && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const resize = new ResizeObserver(([entry]) => {
    const previous = width;
    width = Math.max(1, entry.contentRect.width);
    height = Math.max(1, entry.contentRect.height);
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    x = x < 0 ? width * 0.3 : (x / previous) * width;
    draw();
  });
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', update);

  /* ---------- Fingers in the water ---------- */

  let lastX = 0;
  let lastY = 0;
  let trailing = false;
  const point = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  };
  const onMove = (event: PointerEvent) => {
    const [px, py] = point(event);
    const moved = Math.hypot(px - lastX, py - lastY);
    if (trailing && moved < 16) return;
    if (trailing) drop(px, py, Math.min(0.75, 0.25 + moved / 90));
    trailing = true;
    lastX = px;
    lastY = py;
  };
  const onDown = (event: PointerEvent) => {
    const [px, py] = point(event);
    drop(px, py, 1.7);
  };
  const onLeave = () => {
    trailing = false;
  };
  if (!calm) {
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerleave', onLeave);
  }

  return {
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', update);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerleave', onLeave);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
