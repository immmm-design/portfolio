import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  Fog,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  Raycaster,
  RepeatWrapping,
  SphereGeometry,
  SpotLight,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { layoutStrokes, type Stroke } from '@/lib/strokeFont';
import { createRobotArm } from './arm';
import { clamp, createStage, damp, easeInOut, prefersReducedMotion } from './stage';
import { createTorch, TORCH_LENGTH } from './tools';

export type WeldStatus = 'idle' | 'welding' | 'done';

export interface WeldCell {
  /** Swap in a clean plate if needed, then weld the text. */
  weld: (text: string) => void;
  clear: () => void;
  /** Touch only: let a finger draw instead of scrolling the page. */
  setTouchDrawing: (enabled: boolean) => void;
  dispose: () => void;
}

const PLATE = { width: 6.4, depth: 2.9, thickness: 0.14 };
const TEXT_AREA = { width: 5.4, height: 1.25 };
const MAX_DABS = 5200;
const MAX_SPARKS = 200;
const DAB_SPACING = 0.03;

type Move = { kind: 'travel'; to: Vector2 } | { kind: 'weld'; points: Vector2[] };

function radialTexture(stops: [number, string][], size = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Long horizontal streaks, for a plate that has been through a sander. */
function brushedTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#9a9a9a';
  context.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) {
    const shade = 110 + Math.random() * 100;
    context.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.22)`;
    context.fillRect(Math.random() * 512 - 120, Math.random() * 512, 80 + Math.random() * 300, 1);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 1);
  texture.anisotropy = 8;
  return texture;
}

interface WeldCellOptions {
  canvas: HTMLCanvasElement;
  /** The first frame is on screen. */
  onReady: () => void;
  onStatus: (status: WeldStatus) => void;
}

export function mountWeldCell({ canvas, onReady, onStatus }: WeldCellOptions): WeldCell {
  const calm = prefersReducedMotion();
  const camera = new PerspectiveCamera(30, 2, 0.1, 60);
  const stage = createStage({
    canvas,
    alpha: false,
    shadows: true,
    maxDpr: 1.75,
    exposure: 1.1,
    onResize: (w, h) => {
      // Narrow screens step back so the whole plate stays in frame.
      const aspect = w / h;
      const distance = aspect > 1.5 ? 1 : clamp(1.62 / aspect, 1, 1.95);
      camera.aspect = aspect;
      camera.position.set(-0.8 * distance, 1.6 + 6.1 * distance, 0.6 + 10.9 * distance);
      camera.lookAt(0.2, aspect > 1.5 ? 2.12 : 1.75, -0.3);
      camera.updateProjectionMatrix();
      // Fog keeps pace with the camera, or narrow screens go dark.
      scene.fog = new Fog('#0b0d10', 13 * distance, 24 * distance);
    },
    onFrame: (dt) => step(dt),
    onReady,
  });
  stage.camera = camera;
  const { scene } = stage;
  scene.background = new Color('#0b0d10');
  scene.environmentIntensity = 0.24;

  /* ---------- The cell ---------- */

  const floor = new Mesh(
    new PlaneGeometry(60, 60),
    new MeshStandardMaterial({ color: '#171b21', roughness: 0.82, metalness: 0.1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Painted keep-out line around the cell.
  const lineMaterial = new MeshStandardMaterial({ color: '#c98d1c', roughness: 0.8 });
  const outline: [number, number, number, number][] = [
    [0.2, 3.1, 11.6, 0.09],
    [0.2, -5, 11.6, 0.09],
    [-5.6, -0.95, 0.09, 8.19],
    [6, -0.95, 0.09, 8.19],
  ];
  outline.forEach(([x, z, w, d]) => {
    const line = new Mesh(new PlaneGeometry(w, d), lineMaterial);
    line.rotation.x = -Math.PI / 2;
    line.position.set(x, 0.006, z);
    line.receiveShadow = true;
    scene.add(line);
  });

  const key = new SpotLight('#ffe7c4', 150, 30, 0.62, 0.7, 1.7);
  key.position.set(-6.5, 9.5, -1.5);
  key.target.position.set(0.3, 0.8, -0.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  const fill = new SpotLight('#7f9cff', 70, 30, 0.8, 0.8, 1.7);
  fill.position.set(7, 6, -5);
  fill.target.position.set(0, 1.5, -0.5);
  scene.add(key, key.target, fill, fill.target);

  const arm = createRobotArm({ shoulderHeight: 1.45, upper: 3.35, fore: 3.05, tool: TORCH_LENGTH });
  arm.flange.add(createTorch(arm.materials));
  arm.root.position.set(1.2, 0, -3.35);
  arm.flange.traverse((object) => {
    object.castShadow = true;
  });
  scene.add(arm.root);

  // Fixture: pedestal, tilting table, clamps, and the plate itself.
  const dark = new MeshStandardMaterial({ color: '#262b33', roughness: 0.55, metalness: 0.5 });
  const pedestal = new Mesh(new RoundedBoxGeometry(2.2, 0.5, 0.7, 4, 0.08), dark);
  pedestal.position.set(0, 0.22, 0.1);
  const plateFrame = new Group();
  plateFrame.position.set(0, 1.12, 0.5);
  plateFrame.rotation.x = 0.66;
  const flip = new Group();
  plateFrame.add(flip);
  const brushed = brushedTexture();
  const plate = new Mesh(
    new RoundedBoxGeometry(PLATE.width, PLATE.thickness, PLATE.depth, 3, 0.03),
    new MeshStandardMaterial({
      color: '#7d858e',
      metalness: 0.78,
      roughness: 0.62,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.35,
    })
  );
  plate.position.y = -PLATE.thickness / 2;
  flip.add(plate);
  for (const side of [-1, 1]) {
    const trunnion = new Mesh(new CylinderGeometry(0.17, 0.17, 0.5, 28), dark);
    trunnion.rotation.z = Math.PI / 2;
    trunnion.position.set(side * (PLATE.width / 2 + 0.2), -PLATE.thickness / 2, 0);
    const post = new Mesh(new RoundedBoxGeometry(0.3, 1.5, 0.44, 3, 0.05), dark);
    post.position.set(side * (PLATE.width / 2 + 0.42), 0.62, 0.5);
    plateFrame.add(trunnion);
    scene.add(post);
    [post, trunnion].forEach((m) => {
      m.castShadow = m.receiveShadow = true;
    });
  }
  [pedestal, plate].forEach((m) => {
    m.castShadow = m.receiveShadow = true;
  });
  scene.add(pedestal, plateFrame);

  /* ---------- Weld bead ---------- */

  // Each dab remembers when it was laid down; the shader cools it from there.
  const now = { value: 0 };
  const birth = new InstancedBufferAttribute(new Float32Array(MAX_DABS).fill(-100), 1);
  birth.setUsage(DynamicDrawUsage);
  const beadGeometry = new SphereGeometry(1, 12, 8);
  beadGeometry.setAttribute('aBirth', birth);
  const beadMaterial = new MeshStandardMaterial({ color: '#a7aeb6', metalness: 0.88, roughness: 0.34 });
  beadMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uNow = now;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aBirth;\nvarying float vBirth;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBirth = aBirth;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNow;\nvarying float vBirth;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float heat = exp(-(uNow - vBirth) * 0.85);
        vec3 glow = mix(vec3(0.4, 0.008, 0.0), vec3(0.95, 0.13, 0.0), smoothstep(0.06, 0.45, heat));
        glow = mix(glow, vec3(1.0, 0.5, 0.08), smoothstep(0.5, 0.95, heat));
        totalEmissiveRadiance += glow * smoothstep(0.015, 0.6, heat) * 1.25;
        // Hot metal lights itself; keep the lamps from washing it out.
        float hot = smoothstep(0.03, 0.4, heat);
        diffuseColor.rgb *= 1.0 - 0.9 * hot;
        metalnessFactor *= 1.0 - hot;
        roughnessFactor = mix(roughnessFactor, 1.0, hot);`
      );
  };
  const bead = new InstancedMesh(beadGeometry, beadMaterial, MAX_DABS);
  bead.count = 0;
  bead.frustumCulled = false;
  bead.castShadow = false;

  // Heat tint: the straw, purple, and blue bands that form beside a weld.
  const tint = new InstancedMesh(
    new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      map: radialTexture([
        [0, 'rgba(20,22,28,0.2)'],
        [0.4, 'rgba(26,40,74,0.12)'],
        [0.62, 'rgba(70,38,70,0.06)'],
        [0.82, 'rgba(150,100,40,0.035)'],
        [1, 'rgba(150,110,50,0)'],
      ]),
      transparent: true,
      depthWrite: false,
    }),
    Math.ceil(MAX_DABS / 3)
  );
  tint.count = 0;
  tint.frustumCulled = false;
  tint.renderOrder = 1;
  bead.renderOrder = 2;
  flip.add(tint, bead);

  const matrix = new Matrix4();
  const place = new Vector3();
  const size = new Vector3();
  const spin = new Quaternion();
  const Y_AXIS = new Vector3(0, 1, 0);
  let dabs = 0;
  let beadScale = 1;

  function layDab(point: Vector2, heading: number, bornAt: number) {
    if (dabs >= MAX_DABS) return;
    const wobble = 1 + Math.sin(dabs * 0.9) * 0.05;
    spin.setFromAxisAngle(Y_AXIS, heading);
    place.set(point.x, 0.004, -point.y);
    size.set(0.052, 0.034, 0.075 * wobble).multiplyScalar(beadScale);
    bead.setMatrixAt(dabs, matrix.compose(place, spin, size));
    birth.setX(dabs, bornAt);
    if (dabs % 3 === 0) {
      const index = dabs / 3;
      place.y = 0.0015 + (index % 40) * 0.00004;
      size.setScalar(0.44 * beadScale);
      tint.setMatrixAt(index, matrix.compose(place, spin, size));
      tint.count = index + 1;
      tint.instanceMatrix.needsUpdate = true;
    }
    dabs += 1;
    bead.count = dabs;
    bead.instanceMatrix.needsUpdate = true;
    birth.needsUpdate = true;
  }

  function cleanPlate() {
    dabs = 0;
    bead.count = 0;
    tint.count = 0;
  }

  /* ---------- Arc, glow, sparks ---------- */

  const arcLight = new PointLight('#ffd9a0', 0, 9, 1.8);
  const halo = new Sprite(
    new SpriteMaterial({
      map: radialTexture([
        [0, 'rgba(255,255,255,1)'],
        [0.08, 'rgba(255,244,214,0.95)'],
        [0.25, 'rgba(255,190,96,0.4)'],
        [0.6, 'rgba(255,140,40,0.09)'],
        [1, 'rgba(255,120,20,0)'],
      ]),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
    })
  );
  halo.visible = false;
  halo.renderOrder = 4;
  scene.add(arcLight, halo);

  const sparkPositions = new Float32Array(MAX_SPARKS * 6);
  const sparkColors = new Float32Array(MAX_SPARKS * 6);
  const sparkGeometry = new BufferGeometry();
  sparkGeometry.setAttribute('position', new BufferAttribute(sparkPositions, 3).setUsage(DynamicDrawUsage));
  sparkGeometry.setAttribute('color', new BufferAttribute(sparkColors, 3).setUsage(DynamicDrawUsage));
  const sparkLines = new LineSegments(
    sparkGeometry,
    new LineBasicMaterial({ vertexColors: true, blending: AdditiveBlending, transparent: true, depthWrite: false })
  );
  sparkLines.frustumCulled = false;
  sparkLines.renderOrder = 3;
  scene.add(sparkLines);
  const sparks = Array.from({ length: MAX_SPARKS }, () => ({
    position: new Vector3(),
    velocity: new Vector3(),
    life: 0,
    span: 1,
  }));
  let nextSpark = 0;

  const plateNormal = new Vector3();
  const plateRight = new Vector3();
  const plateUp = new Vector3();
  const plateQuaternion = new Quaternion();
  plateFrame.updateWorldMatrix(true, false);
  plateFrame.getWorldQuaternion(plateQuaternion);
  plateNormal.set(0, 1, 0).applyQuaternion(plateQuaternion);
  plateRight.set(1, 0, 0).applyQuaternion(plateQuaternion);
  plateUp.set(0, 0, -1).applyQuaternion(plateQuaternion);

  function throwSparks(origin: Vector3, count: number) {
    for (let i = 0; i < count; i++) {
      const spark = sparks[nextSpark];
      nextSpark = (nextSpark + 1) % MAX_SPARKS;
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.5 + Math.random() * 1.9;
      spark.position.copy(origin);
      spark.velocity
        .copy(plateNormal)
        .multiplyScalar(1.1 + Math.random() * 2.6)
        .addScaledVector(plateRight, Math.cos(angle) * spread)
        .addScaledVector(plateUp, Math.sin(angle) * spread);
      spark.span = spark.life = 0.35 + Math.random() * 0.65;
    }
  }

  const relative = new Vector3();
  function updateSparks(dt: number) {
    sparks.forEach((spark, i) => {
      const o = i * 6;
      if (spark.life <= 0) {
        sparkColors.fill(0, o, o + 6);
        return;
      }
      spark.life -= dt;
      spark.velocity.y -= 9.8 * dt;
      spark.position.addScaledVector(spark.velocity, dt);
      // Skip off the plate, then off the floor.
      relative.copy(spark.position).sub(plateFrame.position);
      const above = relative.dot(plateNormal);
      const overPlate =
        Math.abs(relative.dot(plateRight)) < PLATE.width / 2 && Math.abs(relative.dot(plateUp)) < PLATE.depth / 2;
      if (overPlate && above < 0.01 && above > -0.3 && spark.velocity.dot(plateNormal) < 0) {
        spark.velocity.addScaledVector(plateNormal, -1.45 * spark.velocity.dot(plateNormal)).multiplyScalar(0.7);
        spark.position.addScaledVector(plateNormal, 0.012 - above);
      } else if (spark.position.y < 0.02 && spark.velocity.y < 0) {
        spark.velocity.y *= -0.4;
        spark.velocity.multiplyScalar(0.6);
        spark.position.y = 0.02;
      }
      const { position: p, velocity: v } = spark;
      sparkPositions.set([p.x, p.y, p.z, p.x - v.x * 0.032, p.y - v.y * 0.032, p.z - v.z * 0.032], o);
      const heat = clamp(spark.life / spark.span, 0, 1);
      sparkColors.set([1.6 * heat, (0.55 + heat * 0.75) * heat, heat * heat * 0.55, 0.5 * heat, 0.13 * heat, 0], o);
    });
    sparkGeometry.attributes.position.needsUpdate = true;
    sparkGeometry.attributes.color.needsUpdate = true;
  }

  /* ---------- Motion ---------- */

  const REST = { u: 1.9, v: 0.9, lift: 1.25 };
  const torch = { ...REST };
  const pointer = { pressed: false, u: 0, v: 0 };
  /** What the hand has drawn but the torch has not reached yet. */
  let trail: Vector2[] = [];
  let onTrail = false;
  let touchDrawing = false;
  let mode: 'rest' | 'program' | 'hand' = 'rest';
  let program: Move[] = [];
  let move: { from: { u: number; v: number; lift: number }; t: number; duration: number } | null = null;
  let along = 0;
  let segment = 0;
  let weldSpeed = 1.4;
  let carry = 0;
  let arcOn = 0;
  let flipping = 0;
  let pending: (() => void) | null = null;
  let coolUntil = 0;
  let sparkDebt = 0;

  const tipWorld = new Vector3();
  const tipLocal = new Vector3();
  const aim = new Vector3();
  const scratch = new Vector2();

  function plateToWorld(u: number, v: number, lift: number, out: Vector3) {
    return out
      .copy(plateFrame.position)
      .addScaledVector(plateRight, u)
      .addScaledVector(plateUp, v)
      .addScaledVector(plateNormal, lift + 0.012);
  }

  function poseArm() {
    plateToWorld(torch.u, torch.v, torch.lift, tipWorld);
    // Torch leans back toward the arm, as it would on a real push weld.
    aim.copy(plateNormal).multiplyScalar(-1).addScaledVector(plateRight, -0.22).addScaledVector(plateUp, -0.42);
    tipLocal.copy(tipWorld).sub(arm.root.position);
    arm.solve(tipLocal, aim);
  }

  function setStatus(status: WeldStatus) {
    onStatus(status);
  }

  function withCleanPlate(then: () => void) {
    program = [];
    trail = [];
    onTrail = false;
    move = null;
    if (dabs === 0) {
      then();
      return;
    }
    if (calm) {
      cleanPlate();
      then();
      return;
    }
    mode = 'rest';
    flipping = Math.max(flipping, 0.0001);
    pending = then;
  }

  function plan(strokes: Stroke[]) {
    let length = 0;
    program = strokes.flatMap((stroke): Move[] => {
      const points = stroke.map(([x, y]) => new Vector2(x, y));
      for (let i = 1; i < points.length; i++) length += points[i].distanceTo(points[i - 1]);
      return [
        { kind: 'travel', to: points[0] },
        { kind: 'weld', points },
      ];
    });
    // Short words take their time; long ones speed up rather than drag on.
    weldSpeed = clamp(length / 6.5, 1.5, 4.6);
    along = 0;
    segment = 0;
    carry = 0;
    move = null;
    mode = 'program';
    setStatus('welding');
    wake();
  }

  function weld(text: string) {
    const { strokes, capHeight } = layoutStrokes(text, TEXT_AREA.width, TEXT_AREA.height);
    if (!strokes.length) return;
    withCleanPlate(() => {
      beadScale = clamp(capHeight / TEXT_AREA.height, 0.5, 1) * 1.05;
      plan(strokes);
    });
    wake();
  }

  /** Lay a finished, cold bead with no animation. */
  function stamp(text: string) {
    cleanPlate();
    const { strokes, capHeight } = layoutStrokes(text, TEXT_AREA.width, TEXT_AREA.height);
    beadScale = clamp(capHeight / TEXT_AREA.height, 0.5, 1) * 1.05;
    strokes.forEach((stroke) => {
      for (let i = 1; i < stroke.length; i++) {
        const [ax, ay] = stroke[i - 1];
        const [bx, by] = stroke[i];
        const length = Math.hypot(bx - ax, by - ay);
        for (let d = 0; d < length; d += DAB_SPACING * beadScale) {
          scratch.set(ax + ((bx - ax) * d) / length, ay + ((by - ay) * d) / length);
          layDab(scratch, Math.atan2(by - ay, bx - ax), -100);
        }
      }
    });
  }

  /** Move the torch along the plate, laying dabs at an even spacing. */
  function weldTo(u: number, v: number) {
    const du = u - torch.u;
    const dv = v - torch.v;
    const distance = Math.hypot(du, dv);
    const spacing = DAB_SPACING * beadScale;
    const heading = Math.atan2(dv, du);
    let d = spacing - carry;
    while (d <= distance) {
      scratch.set(torch.u + (du * d) / distance, torch.v + (dv * d) / distance);
      layDab(scratch, heading, now.value);
      d += spacing;
    }
    carry = distance - (d - spacing);
    torch.u = u;
    torch.v = v;
    torch.lift = 0;
  }

  function runProgram(dt: number): boolean {
    const current = program[0];
    if (!current) {
      mode = 'rest';
      setStatus('done');
      return false;
    }
    if (current.kind === 'travel') {
      if (!move) {
        const distance = Math.hypot(current.to.x - torch.u, current.to.y - torch.v) + torch.lift;
        move = { from: { ...torch }, t: 0, duration: clamp(distance / 7, 0.16, 0.7) };
      }
      move.t = Math.min(1, move.t + dt / move.duration);
      const e = easeInOut(move.t);
      const hop = Math.min(0.28, Math.hypot(current.to.x - move.from.u, current.to.y - move.from.v) * 0.22);
      torch.u = move.from.u + (current.to.x - move.from.u) * e;
      torch.v = move.from.v + (current.to.y - move.from.v) * e;
      torch.lift = move.from.lift * (1 - e) + Math.sin(Math.PI * move.t) * hop;
      if (move.t >= 1) {
        move = null;
        torch.lift = 0;
        program.shift();
        along = 0;
        segment = 0;
        carry = 0;
      }
      return false;
    }
    let budget = weldSpeed * dt;
    const { points } = current;
    while (budget > 0 && segment < points.length - 1) {
      const from = points[segment];
      const to = points[segment + 1];
      const length = from.distanceTo(to) || 1e-6;
      const take = Math.min(budget, length - along);
      along += take;
      budget -= take;
      weldTo(from.x + ((to.x - from.x) * along) / length, from.y + ((to.y - from.y) * along) / length);
      if (along >= length - 1e-6) {
        along = 0;
        segment += 1;
      }
    }
    if (segment >= points.length - 1) program.shift();
    return true;
  }

  function runHand(dt: number): boolean {
    if (trail.length) {
      // Retrace the drawn line itself, so a quick hand still gets its shape.
      let budget = 8.5 * dt;
      if (!onTrail) {
        const start = trail[0];
        const distance = start.distanceTo(scratch.set(torch.u, torch.v));
        const k = distance > budget ? budget / distance : 1;
        torch.u += (start.x - torch.u) * k;
        torch.v += (start.y - torch.v) * k;
        torch.lift = Math.max(0, torch.lift - 4.5 * dt);
        if (k === 1 && torch.lift === 0) {
          onTrail = true;
          carry = 0;
          trail.shift();
        }
        return false;
      }
      while (budget > 0 && trail.length) {
        const next = trail[0];
        const distance = Math.hypot(next.x - torch.u, next.y - torch.v);
        if (distance <= budget) {
          if (distance > 1e-5) weldTo(next.x, next.y);
          budget -= distance;
          trail.shift();
        } else {
          const k = budget / distance;
          weldTo(torch.u + (next.x - torch.u) * k, torch.v + (next.y - torch.v) * k);
          budget = 0;
        }
      }
      return true;
    }
    if (pointer.pressed) return onTrail;
    if (onTrail) {
      onTrail = false;
      setStatus('done');
    }
    // Hovering: follow the cursor a little above the plate.
    torch.u = damp(torch.u, pointer.u, 7, dt);
    torch.v = damp(torch.v, pointer.v, 7, dt);
    torch.lift = damp(torch.lift, 0.42, 7, dt);
    return false;
  }

  function step(dt: number) {
    now.value += dt;

    if (flipping > 0) {
      // Rotate the finished plate away; it comes round clean.
      const before = flipping;
      flipping += dt / 0.85;
      torch.lift = damp(torch.lift, 1.7, 9, dt);
      if (before < 0.5 && flipping >= 0.5) cleanPlate();
      if (flipping >= 1) {
        flipping = 0;
        const next = pending;
        pending = null;
        next?.();
      }
      flip.rotation.x = -easeInOut(clamp(flipping, 0, 1)) * Math.PI * 2;
    }

    let burning = false;
    if (flipping === 0) {
      if (mode === 'program') burning = runProgram(dt);
      else if (mode === 'hand') burning = runHand(dt);
      else {
        torch.u = damp(torch.u, REST.u, 3.2, dt);
        torch.v = damp(torch.v, REST.v, 3.2, dt);
        torch.lift = damp(torch.lift, REST.lift, 3.2, dt);
      }
    }
    poseArm();

    // The arc breathes rather than strobes: small, smoothed variation only.
    arcOn = damp(arcOn, burning ? 1 : 0, burning ? 40 : 14, dt);
    const flicker = calm ? 1 : 0.9 + Math.sin(now.value * 47) * 0.05 + Math.sin(now.value * 31) * 0.05;
    plateToWorld(torch.u, torch.v, 0.12, arcLight.position);
    arcLight.intensity = arcOn * 26 * flicker;
    halo.visible = arcOn > 0.02;
    plateToWorld(torch.u, torch.v, 0.05, halo.position);
    halo.scale.setScalar((0.9 + 0.35 * flicker) * arcOn * (0.75 + 0.25 * beadScale));

    if (burning) {
      coolUntil = now.value + 6;
      if (!calm) {
        sparkDebt += dt * 95;
        const count = Math.floor(sparkDebt);
        sparkDebt -= count;
        throwSparks(halo.position, count);
      }
    }
    updateSparks(dt);

    const settled =
      mode === 'rest' && flipping === 0 && Math.abs(torch.lift - REST.lift) < 0.004 && now.value > coolUntil;
    if (settled) stage.setRunning(false);
  }

  function wake() {
    stage.setRunning(true);
  }

  /* ---------- Drawing by hand ---------- */

  const raycaster = new Raycaster();
  const cursor = new Vector2();
  const hitTarget = new Mesh(
    new PlaneGeometry(PLATE.width, PLATE.depth).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ visible: false })
  );
  plateFrame.add(hitTarget);

  function locate(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    cursor.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    raycaster.setFromCamera(cursor, camera);
    const hit = raycaster.intersectObject(hitTarget)[0];
    if (!hit) return false;
    relative.copy(hit.point).sub(plateFrame.position);
    pointer.u = clamp(relative.dot(plateRight), -PLATE.width / 2 + 0.15, PLATE.width / 2 - 0.15);
    pointer.v = clamp(relative.dot(plateUp), -PLATE.depth / 2 + 0.15, PLATE.depth / 2 - 0.15);
    return true;
  }

  const allowed = (event: PointerEvent) => event.pointerType === 'mouse' || event.pointerType === 'pen' || touchDrawing;

  const onMove = (event: PointerEvent) => {
    if (!allowed(event) || mode === 'program' || flipping > 0) return;
    const onPlate = locate(event);
    canvas.style.cursor = onPlate ? 'crosshair' : '';
    if (pointer.pressed) {
      const last = trail[trail.length - 1];
      if (onPlate && (!last || Math.hypot(last.x - pointer.u, last.y - pointer.v) > 0.02)) {
        trail.push(new Vector2(pointer.u, pointer.v));
      }
      wake();
    } else if (onPlate) {
      mode = 'hand';
      wake();
    } else if (mode === 'hand' && !trail.length) {
      mode = 'rest';
    }
  };
  const onDown = (event: PointerEvent) => {
    if (!allowed(event) || event.button !== 0 || flipping > 0) return;
    if (!locate(event)) return;
    // Taking over by hand stops whatever the robot was writing.
    program = [];
    move = null;
    trail = [new Vector2(pointer.u, pointer.v)];
    onTrail = false;
    if (dabs === 0) beadScale = 0.85;
    pointer.pressed = true;
    mode = 'hand';
    canvas.setPointerCapture(event.pointerId);
    setStatus('welding');
    wake();
  };
  const onUp = () => {
    pointer.pressed = false;
  };
  const onLeave = () => {
    if (mode === 'hand' && !pointer.pressed && !trail.length) mode = 'rest';
    wake();
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.style.touchAction = 'pan-y';

  /* ---------- First run ---------- */

  poseArm();
  let demo: IntersectionObserver | undefined;
  if (calm) {
    stamp('HELLO');
    setStatus('idle');
  } else {
    // Introduce itself once the visitor is actually looking.
    demo = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        demo?.disconnect();
        if (mode === 'rest' && dabs === 0) weld('HELLO');
      },
      { threshold: 0.55 }
    );
    demo.observe(canvas);
  }
  stage.setRunning(true);

  return {
    weld,
    clear: () => {
      withCleanPlate(() => setStatus('idle'));
      wake();
    },
    setTouchDrawing: (enabled) => {
      touchDrawing = enabled;
      canvas.style.touchAction = enabled ? 'none' : 'pan-y';
    },
    dispose: () => {
      demo?.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
      brushed.dispose();
      stage.dispose();
    },
  };
}
