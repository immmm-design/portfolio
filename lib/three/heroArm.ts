import { DirectionalLight, OrthographicCamera, Vector3 } from 'three';
import { createRobotArm } from './arm';
import { clamp, createStage, damp, easeInOut, prefersReducedMotion } from './stage';
import { createGripper, GRIPPER_LENGTH } from './tools';

interface HeroArmElements {
  /** Positioned box that holds the badge and the canvas. */
  frame: HTMLElement;
  /** The badge: a normal page element the arm appears to hold. */
  badge: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The first frame is on screen. */
  onReady: () => void;
  onHeld: () => void;
  onDragged: () => void;
}

/** Badge width the arm's proportions were drawn against, in px. */
const REFERENCE_WIDTH = 320;
const UNIT = 100;
const CAMERA_PITCH = 0.2;
/** Turns the arm's working plane away from the viewer so it reads as solid. */
const PLANE_YAW = 0.42;
const DOWN = new Vector3(0, -1, 0);

/**
 * A robot arm that walks up to the badge, grips its tab, and holds it. The
 * badge can be dragged; it hangs from the gripper and swings as it moves.
 *
 * The camera is orthographic with one world unit per CSS pixel, which is
 * what lets a DOM element and a WebGL gripper stay locked together.
 */
export function mountHeroArm({ frame, badge, canvas, onReady, onHeld, onDragged }: HeroArmElements) {
  const calm = prefersReducedMotion();
  const camera = new OrthographicCamera(0, 1, 1, 0, -4000, 4000);
  camera.rotation.x = -CAMERA_PITCH;

  let scale = 1;
  let height = 1;
  const tab = { x: 0, y: 0 };
  const base = { x: 0, y: 0 };

  const stage = createStage({
    canvas,
    maxDpr: 2,
    exposure: 1.05,
    onResize: (w, h) => {
      height = h;
      camera.right = w;
      camera.top = h;
      camera.updateProjectionMatrix();
      measure();
      pose();
    },
    onFrame: (dt) => step(dt),
    onReady,
  });
  stage.camera = camera;

  const key = new DirectionalLight('#fff4e0', 2.4);
  key.position.set(-400, 700, 900);
  const rim = new DirectionalLight('#9db8ff', 1.1);
  rim.position.set(700, 300, -500);
  stage.scene.add(key, rim);
  stage.scene.environmentIntensity = 0.55;

  const arm = createRobotArm({ shoulderHeight: 1.3, upper: 3.12, fore: 2.62, tool: GRIPPER_LENGTH });
  const gripper = createGripper(arm.materials);
  arm.flange.add(gripper.group);
  stage.scene.add(arm.root);

  // Badge offset from home (px, y down), and its swing about the tab.
  const offset = { x: 0, y: 0, vx: 0, vy: 0 };
  const swing = { angle: 0, velocity: 0 };
  const look = { x: 0, y: 0 };
  const lookTarget = { x: 0, y: 0 };
  const drag = { active: false, x: 0, y: 0, startX: 0, startY: 0, id: -1 };
  let phase: 'approach' | 'held' = calm ? 'held' : 'approach';
  let clock = 0;
  let grip = calm ? 0 : 1;
  let quiet = 0;
  // Tool tip relative to the tab while approaching (px, y down).
  const approach = { x: 150, y: -70 };

  function measure() {
    scale = badge.offsetWidth / REFERENCE_WIDTH;
    tab.x = badge.offsetLeft + badge.offsetWidth / 2 - canvas.offsetLeft;
    tab.y = badge.offsetTop - canvas.offsetTop - 9 * scale;
    base.x = badge.offsetLeft + badge.offsetWidth + 84 * scale - canvas.offsetLeft;
    base.y = badge.offsetTop + badge.offsetHeight - canvas.offsetTop;
    arm.root.scale.setScalar(scale * UNIT);
  }

  const tip = new Vector3();
  /** Pose the arm so the gripper lands on a canvas point (px, y down). */
  function reachFor(x: number, y: number) {
    const yaw = PLANE_YAW + look.x * 0.12;
    const cosPitch = Math.cos(CAMERA_PITCH);
    const sinPitch = Math.sin(CAMERA_PITCH);
    const right = x - base.x;
    const up = base.y - y;
    // Point on the arm's (yawed) working plane that projects to (right, up).
    const radius = -right / Math.cos(yaw);
    const depth = radius * Math.sin(yaw);
    const rise = (up + depth * sinPitch) / cosPitch;
    arm.root.position.set(base.x, (height - base.y) / cosPitch, 0);
    tip.set(right, rise, depth).divideScalar(scale * UNIT);
    arm.solve(tip, DOWN);
  }

  function pose() {
    gripper.setOpen(grip);
    if (phase === 'held') {
      badge.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${swing.angle}rad)`;
      reachFor(tab.x + offset.x, tab.y + offset.y);
    } else {
      reachFor(tab.x + approach.x * scale, tab.y + approach.y * scale);
    }
  }

  function step(dt: number) {
    look.x = damp(look.x, lookTarget.x, 5, dt);
    look.y = damp(look.y, lookTarget.y, 5, dt);

    if (phase === 'approach') {
      clock += dt;
      const travel = easeInOut(clamp(clock / 1, 0, 1));
      const descend = easeInOut(clamp((clock - 0.95) / 0.4, 0, 1));
      approach.x = 150 * (1 - travel);
      approach.y = -70 + 24 * travel + 46 * descend;
      grip = 1 - clamp((clock - 1.38) / 0.18, 0, 1);
      if (clock > 1.62) {
        phase = 'held';
        offset.vy = -90;
        onHeld();
      }
      pose();
      return;
    }

    // Spring the pivot to the pointer while dragging, otherwise to a point
    // that leans a few pixels toward the cursor.
    const goalX = drag.active ? drag.x : look.x * 9;
    const goalY = drag.active ? drag.y : -7 * scale + look.y * 6;
    const stiffness = drag.active ? 420 : 130;
    const damping = drag.active ? 34 : 13;
    const steps = 3;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const ax = (goalX - offset.x) * stiffness - offset.vx * damping;
      const ay = (goalY - offset.y) * stiffness - offset.vy * damping;
      offset.vx += ax * h;
      offset.vy += ay * h;
      offset.x += offset.vx * h;
      offset.y += offset.vy * h;
      if (!calm) {
        // The badge hangs from its tab, so sideways acceleration swings it.
        const pull = clamp(ax, -9000, 9000) / 520;
        const torque = -26 * Math.sin(swing.angle) - 2.6 * swing.velocity + pull * 0.55 * Math.cos(swing.angle);
        swing.velocity += torque * h;
        swing.angle = clamp(swing.angle + swing.velocity * h, -0.6, 0.6);
      }
    }
    pose();

    // Nothing moving: stop drawing until the pointer comes back.
    const energy =
      Math.abs(offset.vx) + Math.abs(offset.vy) + Math.abs(swing.velocity) * 60 + Math.abs(swing.angle) * 60;
    quiet = energy < 0.6 && !drag.active && Math.abs(look.x - lookTarget.x) < 0.004 ? quiet + dt : 0;
    if (quiet > 0.6) {
      // Whole pixels and no residual tilt, so the badge text rests crisp.
      offset.x = Math.round(offset.x);
      offset.y = Math.round(offset.y);
      swing.angle = 0;
      swing.velocity = 0;
      pose();
      stage.render();
      stage.setRunning(false);
    }
  }

  const wake = () => {
    quiet = 0;
    stage.setRunning(true);
  };

  /** Travel eases off toward the edge of reach instead of stopping dead. */
  const rubber = (value: number, limit: number) => Math.sign(value) * limit * (1 - Math.exp(-Math.abs(value) / limit));

  const onPointerMove = (event: PointerEvent) => {
    if (drag.active && event.pointerId === drag.id) {
      drag.x = rubber(event.clientX - drag.startX, 130 * scale);
      drag.y = rubber(event.clientY - drag.startY, event.clientY < drag.startY ? 62 * scale : 90 * scale);
      wake();
    } else if (event.pointerType === 'mouse' && !calm) {
      const box = frame.getBoundingClientRect();
      if (box.bottom < 0) return;
      lookTarget.x = clamp((event.clientX - (box.left + box.width / 2)) / window.innerWidth, -1, 1);
      lookTarget.y = clamp((event.clientY - (box.top + box.height / 2)) / window.innerHeight, -1, 1);
      if (phase === 'held') wake();
    }
  };

  const onPointerDown = (event: PointerEvent) => {
    if (phase !== 'held' || drag.active || event.button !== 0) return;
    drag.active = true;
    drag.id = event.pointerId;
    drag.startX = event.clientX - offset.x;
    drag.startY = event.clientY - offset.y;
    drag.x = offset.x;
    drag.y = offset.y;
    badge.setPointerCapture(event.pointerId);
    badge.dataset.dragging = 'true';
    wake();
  };

  const onPointerEnd = (event: PointerEvent) => {
    if (!drag.active || event.pointerId !== drag.id) return;
    const moved = Math.hypot(drag.x, drag.y) > 12;
    drag.active = false;
    delete badge.dataset.dragging;
    if (moved) onDragged();
    wake();
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  badge.addEventListener('pointerdown', onPointerDown);
  badge.addEventListener('pointerup', onPointerEnd);
  badge.addEventListener('pointercancel', onPointerEnd);

  measure();
  pose();
  stage.render();
  if (calm) onHeld();
  stage.setRunning(true);

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    badge.removeEventListener('pointerdown', onPointerDown);
    badge.removeEventListener('pointerup', onPointerEnd);
    badge.removeEventListener('pointercancel', onPointerEnd);
    badge.style.transform = '';
    stage.dispose();
  };
}
