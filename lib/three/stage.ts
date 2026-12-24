import {
  type Camera,
  NeutralToneMapping,
  PMREMGenerator,
  Scene,
  type Texture,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface StageOptions {
  canvas: HTMLCanvasElement;
  alpha?: boolean;
  shadows?: boolean;
  exposure?: number;
  /** Ceiling on device pixel ratio; the stage lowers it further if frames run slow. */
  maxDpr?: number;
  onResize: (width: number, height: number) => void;
  /** Called once, when the first frame is on screen. */
  onReady?: () => void;
  onFrame: (dt: number, time: number) => void;
}

export interface Stage {
  scene: Scene;
  renderer: WebGLRenderer;
  camera: Camera | null;
  /** Draw one frame now, for scenes that are not animating. */
  render: () => void;
  /** Continuous rendering on or off; it also pauses itself off screen. */
  setRunning: (running: boolean) => void;
  dispose: () => void;
}

/**
 * Renderer, environment light, resize handling, and a frame loop that only
 * runs while the canvas is on screen and the tab is visible. Throws when
 * WebGL is unavailable, so callers can fall back to their static version.
 */
export function createStage(options: StageOptions): Stage {
  const { canvas, onResize, onFrame } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: options.alpha ?? true });
  let dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr ?? 2);
  renderer.setPixelRatio(dpr);
  // Neutral keeps saturated paint close to its authored colour.
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = options.exposure ?? 1;
  renderer.shadowMap.enabled = options.shadows ?? false;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment: Texture = pmrem.fromScene(room, 0.04).texture;
  scene.environment = environment;
  pmrem.dispose();

  const stage: Stage = {
    scene,
    renderer,
    camera: null,
    render: () => {
      if (stage.camera && compiled) renderer.render(scene, stage.camera);
    },
    setRunning: (next) => {
      wanted = next;
      sync();
    },
    dispose,
  };

  let wanted = false;
  let onScreen = false;
  let raf = 0;
  let last = 0;
  let time = 0;
  let slowFrames = 0;
  let compiling = false;
  let compiled = false;
  let disposed = false;

  // Shaders compile off the main thread first, so the page never stalls on them.
  const compile = async () => {
    if (compiling || !stage.camera) return;
    compiling = true;
    try {
      await renderer.compileAsync(scene, stage.camera);
    } catch {
      // Rendering compiles anything still missing.
    }
    if (disposed) return;
    compiled = true;
    stage.render();
    options.onReady?.();
  };

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    onResize(width, height);
    void compile();
    if (!raf) stage.render();
  };

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const elapsed = (now - last) / 1000;
    last = now;
    if (!compiled) return;
    const dt = Math.min(elapsed, 1 / 30);
    time += dt;
    onFrame(dt, time);
    stage.render();

    // Sustained slow frames: trade resolution for smoothness, a step at a time.
    slowFrames = elapsed > 0.03 && elapsed < 0.5 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 45 && dpr > 1) {
      dpr = Math.max(1, dpr * 0.7);
      slowFrames = 0;
      renderer.setPixelRatio(dpr);
      resize();
    }
  };

  function sync() {
    const run = wanted && onScreen && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', sync);

  function dispose() {
    disposed = true;
    cancelAnimationFrame(raf);
    raf = 0;
    wanted = false;
    resizeObserver.disconnect();
    visibility.disconnect();
    document.removeEventListener('visibilitychange', sync);
    scene.traverse((object) => {
      const mesh = object as { geometry?: { dispose(): void }; material?: { dispose(): void } | { dispose(): void }[] };
      mesh.geometry?.dispose();
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material?.dispose();
    });
    environment.dispose();
    room.dispose();
    renderer.dispose();
  }

  return stage;
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Exponential approach that behaves the same at any frame rate. */
export const damp = (from: number, to: number, rate: number, dt: number) =>
  to + (from - to) * Math.exp(-rate * dt);

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
