import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Curve,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Quaternion,
  RingGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp, createStage, damp, prefersReducedMotion } from './stage';

export interface Telemetry {
  /** Wheel speeds per side, -1 to 1. */
  left: number;
  right: number;
  /** Radians clockwise from straight ahead to the nearest open marker, or null. */
  bearing: number | null;
}

export interface RoverDrive {
  /** throttle and turn run -1 to 1; positive turn is to the right. */
  setInput: (throttle: number, turn: number) => void;
  hop: () => void;
  dispose: () => void;
}

interface RoverOptions {
  canvas: HTMLCanvasElement;
  markers: number;
  /** The first frame is on screen. */
  onReady: () => void;
  onMarker: (index: number) => void;
  onTelemetry: (telemetry: Telemetry) => void;
}

const RADIUS = 9;
const WHEEL_RADIUS = 0.33;
const TRACK = 0.6;
const WHEELBASE = 0.58;
const TOP_SPEED = 2.9;
const TURN_RATE = 2.3;
const MAX_PRINTS = 720;
const MAX_DUST = 90;
const Y_AXIS = new Vector3(0, 1, 0);

/** The same asteroid for every visitor. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

class Helix extends Curve<Vector3> {
  constructor(
    private turns: number,
    private radius: number,
    private length: number
  ) {
    super();
  }
  getPoint(t: number, target = new Vector3()) {
    const angle = t * this.turns * Math.PI * 2;
    return target.set(Math.cos(angle) * this.radius, t * this.length, Math.sin(angle) * this.radius);
  }
}

function buildTerrain() {
  const random = seededRandom(16);
  const noise = new SimplexNoise({ random });
  const randomDirection = () => {
    const y = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    return new Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
  };
  const craters = Array.from({ length: 30 }, () => ({
    direction: randomDirection(),
    size: 0.1 + random() * random() * 0.3,
  })).filter(({ direction }) => direction.y < 0.93); // level ground at the start

  /** Surface height above the mean radius, in world units. */
  const heightAt = (d: Vector3) => {
    let h = noise.noise3d(d.x * 1.3, d.y * 1.3, d.z * 1.3) * 0.42;
    h += noise.noise3d(d.x * 3.4 + 9, d.y * 3.4, d.z * 3.4) * 0.13;
    h += noise.noise3d(d.x * 9 + 4, d.y * 9, d.z * 9) * 0.035;
    for (const { direction, size } of craters) {
      const cos = d.dot(direction);
      if (cos < 0.8) continue;
      const t = Math.acos(Math.min(1, cos)) / size;
      if (t > 1.8) continue;
      const depth = size * 1.5;
      if (t < 1) h += depth * (t * t - 1);
      h += depth * 0.34 * Math.exp(-Math.pow((t - 1.02) / 0.24, 2));
    }
    return h;
  };
  /** Bare metal shows through the regolith in patches. */
  const metalAt = (d: Vector3) => clamp((noise.noise3d(d.x * 2.1 - 20, d.y * 2.1, d.z * 2.1) - 0.18) * 3.4, 0, 1);

  return { random, randomDirection, heightAt, metalAt };
}

function buildRover() {
  const rover = new Group();
  const black = new MeshStandardMaterial({ color: '#1c1f24', roughness: 0.55, metalness: 0.35 });
  const rubber = new MeshStandardMaterial({ color: '#25282d', roughness: 0.92 });
  const steel = new MeshStandardMaterial({ color: '#c6ccd4', roughness: 0.3, metalness: 0.9 });
  const paint = new MeshStandardMaterial({ color: '#5fb0f5', roughness: 0.4, metalness: 0.25 });
  const board = new MeshStandardMaterial({ color: '#2c8f55', roughness: 0.6 });

  // Open-topped chassis, laid out like the real electronics bay.
  const body = new Group();
  const tray = new Mesh(new RoundedBoxGeometry(0.72, 0.1, 0.98, 3, 0.03), black);
  tray.position.y = -0.06;
  body.add(tray);
  [
    [0, 0.05, 0.48, 0.72, 0.16, 0.035],
    [0, 0.05, -0.48, 0.72, 0.16, 0.035],
    [0.345, 0.05, 0, 0.035, 0.16, 0.98],
    [-0.345, 0.05, 0, 0.035, 0.16, 0.98],
  ].forEach(([x, y, z, w, h, d]) => {
    const wall = new Mesh(new BoxGeometry(w, h, d), black);
    wall.position.set(x, y, z);
    body.add(wall);
  });
  const battery = new Mesh(new RoundedBoxGeometry(0.42, 0.13, 0.28, 3, 0.02), rubber);
  battery.position.set(0, 0.05, -0.02);
  const strap = new Mesh(new BoxGeometry(0.07, 0.14, 0.295), paint);
  strap.position.set(-0.09, 0.052, -0.02);
  const controller = new Mesh(new BoxGeometry(0.2, 0.025, 0.17), board);
  controller.position.set(0.12, 0.03, 0.31);
  const heatsink = new Mesh(new BoxGeometry(0.2, 0.05, 0.035), steel);
  heatsink.position.set(0.12, 0.05, 0.21);
  body.add(battery, strap, controller, heatsink);
  for (const x of [-0.19, 0.19]) {
    for (const z of [-0.37, 0.4]) {
      if (z > 0 && x > 0) continue;
      const motor = new Mesh(new CylinderGeometry(0.06, 0.06, 0.24, 20), steel);
      motor.rotation.z = Math.PI / 2;
      motor.position.set(x, 0.04, z);
      body.add(motor);
    }
  }
  const wire = (color: string, points: [number, number, number][]) => {
    const mesh = new Mesh(
      new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 24, 0.011, 6),
      new MeshStandardMaterial({ color, roughness: 0.5 })
    );
    body.add(mesh);
  };
  wire('#d43b32', [[0.05, 0.12, 0.08], [0.16, 0.2, 0.16], [0.1, 0.1, 0.3]]);
  wire('#e8c034', [[-0.02, 0.12, 0.1], [-0.12, 0.19, 0.22], [0.06, 0.09, 0.33]]);
  wire('#d43b32', [[0.1, 0.12, -0.14], [0.2, 0.2, -0.24], [0.2, 0.09, -0.36]]);
  wire('#e8c034', [[-0.05, 0.12, -0.14], [-0.14, 0.2, -0.26], [-0.2, 0.09, -0.36]]);
  rover.add(body);

  // Chunky treaded wheel: hub, tyre, and lugs merged into one mesh.
  const lugs = Array.from({ length: 20 }, (_, i) => {
    const lug = new BoxGeometry(0.27, 0.05, 0.05);
    lug.translate(0, WHEEL_RADIUS - 0.012, 0);
    lug.rotateX((i / 20) * Math.PI * 2);
    return lug;
  });
  const tyre = new CylinderGeometry(WHEEL_RADIUS - 0.03, WHEEL_RADIUS - 0.03, 0.25, 36).rotateZ(Math.PI / 2);
  const tyreGeometry = mergeGeometries([tyre, ...lugs])!;

  const wheels = [
    { x: -TRACK, z: -WHEELBASE },
    { x: TRACK, z: -WHEELBASE },
    { x: -TRACK, z: WHEELBASE },
    { x: TRACK, z: WHEELBASE },
  ].map(({ x, z }) => {
    const mount = new Group();
    mount.position.set(x, 0, z);
    const wheel = new Group();
    const hub = new Mesh(new CylinderGeometry(0.15, 0.15, 0.27, 24).rotateZ(Math.PI / 2), steel);
    const cap = new Mesh(new CylinderGeometry(0.06, 0.06, 0.29, 16).rotateZ(Math.PI / 2), paint);
    wheel.add(new Mesh(tyreGeometry, rubber), hub, cap);
    // Spokes, so rotation and direction are easy to read.
    for (let i = 0; i < 3; i++) {
      const spoke = new Mesh(new BoxGeometry(0.262, 0.035, 0.48), black);
      spoke.rotation.x = (i / 3) * Math.PI;
      wheel.add(spoke);
    }
    mount.add(wheel);
    // Suspension arm and coil spring back to the chassis.
    const side = Math.sign(x);
    const arm = new Mesh(new RoundedBoxGeometry(0.06, 0.075, 0.44, 2, 0.02), steel);
    arm.position.set(-side * 0.18, 0.02, -Math.sign(z) * 0.17);
    const spring = new Mesh(new TubeGeometry(new Helix(5, 0.045, 0.2), 70, 0.011, 6), paint);
    spring.position.set(-side * 0.18, 0.04, -Math.sign(z) * 0.16);
    mount.add(arm, spring);
    rover.add(mount);
    return { mount, wheel, x, z, drop: 0 };
  });

  rover.traverse((object) => {
    if ((object as Mesh).isMesh) object.castShadow = object.receiveShadow = true;
  });
  return { rover, body, wheels };
}

/** Nested tubes that fade with height: a bright core with soft edges. */
function lightShaft() {
  const height = 3.8;
  const tubes = [0.018, 0.036, 0.06, 0.088, 0.12].map((radius) => {
    const tube = new CylinderGeometry(radius * 1.15, radius, height, 14, 12, true).translate(0, height / 2, 0);
    const y = tube.getAttribute('position');
    const fade = new Float32Array(y.count * 3);
    for (let i = 0; i < y.count; i++) fade.fill((1 - y.getY(i) / height) ** 1.6, i * 3, i * 3 + 3);
    tube.setAttribute('color', new BufferAttribute(fade, 3));
    return tube;
  });
  return mergeGeometries(tubes);
}

export function mountRover({ canvas, markers, onReady, onMarker, onTelemetry }: RoverOptions): RoverDrive {
  const calm = prefersReducedMotion();
  const camera = new PerspectiveCamera(42, 1.6, 0.1, 200);
  const stage = createStage({
    canvas,
    alpha: false,
    shadows: true,
    maxDpr: 1.75,
    exposure: 1.1,
    onResize: (w, h) => {
      camera.aspect = w / h;
      camera.fov = w / h > 1.1 ? 42 : 56;
      camera.updateProjectionMatrix();
    },
    onFrame: (dt, time) => step(dt, time),
    onReady,
  });
  stage.camera = camera;
  const { scene } = stage;
  scene.background = new Color('#07080b');
  scene.environmentIntensity = 0.28;

  const sun = new DirectionalLight('#fff0d8', 3.3);
  sun.position.set(-6, RADIUS + 7, 3.5);
  sun.target.position.set(0, RADIUS, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target, new HemisphereLight('#6f86c9', '#2a1f14', 0.55));

  /* ---------- Asteroid ---------- */

  const terrain = buildTerrain();
  // The rover stays put at the top; the world, stars included, turns under it.
  const world = new Group();
  scene.add(world);

  const ground = new IcosahedronGeometry(1, 52);
  const positions = ground.attributes.position as BufferAttribute;
  const colors = new Float32Array(positions.count * 3);
  const direction = new Vector3();
  const regolith = new Color('#6b5a4b');
  const shade = new Color('#352c27');
  const metal = new Color('#b9a58a');
  const tone = new Color();
  for (let i = 0; i < positions.count; i++) {
    direction.fromBufferAttribute(positions, i).normalize();
    const h = terrain.heightAt(direction);
    direction.multiplyScalar(RADIUS + h);
    positions.setXYZ(i, direction.x, direction.y, direction.z);
    direction.normalize();
    tone.copy(regolith).lerp(shade, clamp(0.35 - h * 1.1, 0, 1)).lerp(metal, terrain.metalAt(direction) * 0.8);
    tone.toArray(colors, i * 3);
  }
  ground.setAttribute('color', new BufferAttribute(colors, 3));
  ground.computeVertexNormals();
  const asteroid = new Mesh(
    ground,
    new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0.32, flatShading: true })
  );
  asteroid.receiveShadow = true;
  world.add(asteroid);

  const matrix = new Matrix4();
  const rotation = new Quaternion();
  const place = new Vector3();
  const scale = new Vector3();

  // Loose rocks, small enough to drive over.
  const rocks = new InstancedMesh(
    new IcosahedronGeometry(1, 0),
    new MeshStandardMaterial({ color: '#6e6054', roughness: 0.85, metalness: 0.25, flatShading: true }),
    340
  );
  for (let i = 0; i < rocks.count; i++) {
    const d = terrain.randomDirection();
    const size = 0.025 + terrain.random() * terrain.random() * 0.11;
    place.copy(d).multiplyScalar(RADIUS + terrain.heightAt(d) + size * 0.25);
    rotation.setFromAxisAngle(d, terrain.random() * 6);
    scale.set(size, size * (0.6 + terrain.random() * 0.5), size * (0.7 + terrain.random() * 0.6));
    rocks.setMatrixAt(i, matrix.compose(place, rotation, scale));
  }
  rocks.castShadow = rocks.receiveShadow = true;
  world.add(rocks);

  const starPositions = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) terrain.randomDirection().multiplyScalar(90).toArray(starPositions, i * 3);
  const starGeometry = new BufferGeometry();
  starGeometry.setAttribute('position', new BufferAttribute(starPositions, 3));
  world.add(new Points(starGeometry, new PointsMaterial({ color: '#dfe6ff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.8 })));

  /* ---------- Survey markers ---------- */

  // Bearings from the start, spread so finding all four takes a lap.
  const layout = [
    { heading: 0.35, arc: 0.62 },
    { heading: -1.05, arc: 1.35 },
    { heading: 2.5, arc: 1.5 },
    { heading: 1.25, arc: 1.75 },
  ];
  const blue = new Color('#8cc8ff');
  const green = new Color('#4ade80');
  const beamGeometry = lightShaft();
  const pins = layout.slice(0, markers).map(({ heading, arc }) => {
    const d = new Vector3(Math.sin(heading) * Math.sin(arc), Math.cos(arc), -Math.cos(heading) * Math.sin(arc));
    const pin = new Group();
    pin.position.copy(d).multiplyScalar(RADIUS + terrain.heightAt(d) - 0.03);
    pin.quaternion.setFromUnitVectors(Y_AXIS, d);
    const glow = new MeshBasicMaterial({ color: blue.clone(), transparent: true, opacity: 0.95 });
    const beamMaterial = new MeshBasicMaterial({
      color: blue.clone(),
      transparent: true,
      opacity: 0.1,
      vertexColors: true,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    });
    const post = new Mesh(new CylinderGeometry(0.025, 0.03, 0.8, 10), new MeshStandardMaterial({ color: '#d5dae0', metalness: 0.8, roughness: 0.3 }));
    post.position.y = 0.4;
    post.castShadow = true;
    const head = new Mesh(new IcosahedronGeometry(0.12, 0), glow);
    head.position.y = 0.92;
    const beam = new Mesh(beamGeometry, beamMaterial);
    beam.position.y = 0.92;
    const ringMaterial = new MeshBasicMaterial({ color: blue.clone(), transparent: true, opacity: 0.4, depthWrite: false, side: DoubleSide });
    const ring = new Mesh(new RingGeometry(0.62, 0.68, 48).rotateX(-Math.PI / 2), ringMaterial);
    ring.position.y = 0.14;
    pin.add(post, head, beam, ring);
    world.add(pin);
    return { pin, head, glow, beamMaterial, ringMaterial, direction: d, found: false };
  });

  /* ---------- Rover, prints, dust ---------- */

  const { rover, body, wheels } = buildRover();
  rover.scale.setScalar(1.12);
  scene.add(rover);

  const prints = new InstancedMesh(
    new PlaneGeometry(0.24, 0.1).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: '#120e0b', transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    MAX_PRINTS
  );
  prints.count = 0;
  prints.frustumCulled = false;
  prints.instanceMatrix.setUsage(DynamicDrawUsage);
  world.add(prints);
  let printIndex = 0;
  let sincePrint = 0;

  const dustPositions = new Float32Array(MAX_DUST * 3).fill(9999);
  const dustGeometry = new BufferGeometry();
  dustGeometry.setAttribute('position', new BufferAttribute(dustPositions, 3).setUsage(DynamicDrawUsage));
  const dust = Array.from({ length: MAX_DUST }, () => ({ p: new Vector3(), v: new Vector3(), life: 0 }));
  const dustPoints = new Points(dustGeometry, new PointsMaterial({ color: '#b9a48c', size: 0.045, transparent: true, opacity: 0.55, depthWrite: false }));
  dustPoints.frustumCulled = false;
  scene.add(dustPoints);
  let dustIndex = 0;

  /* ---------- Driving ---------- */

  const input = { throttle: 0, turn: 0 };
  const speed = { forward: 0, turn: 0 };
  let yaw = 0;
  let ride = 0;
  let hopHeight = 0;
  let hopVelocity = 0;
  let pitch = 0;
  let roll = 0;
  let shake = 0;
  const inverse = new Quaternion();
  const delta = new Quaternion();
  const axis = new Vector3();
  const sample = new Vector3();
  const local = new Vector3();

  /** Height of the ground at a point beside the rover, in world space. */
  function groundAt(x: number, z: number) {
    sample.set(x, Math.sqrt(RADIUS * RADIUS - x * x - z * z), z).normalize();
    local.copy(sample).applyQuaternion(inverse);
    const r = RADIUS + terrain.heightAt(local);
    return Math.sqrt(Math.max(0, r * r - x * x - z * z));
  }

  function step(dt: number, time: number) {
    const grounded = hopHeight <= 0.001;
    speed.forward = damp(speed.forward, input.throttle * TOP_SPEED, grounded ? 4.5 : 0.6, dt);
    speed.turn = damp(speed.turn, input.turn * TURN_RATE, grounded ? 7 : 1.2, dt);

    // Turn the rover first and let the camera swing round after it, so a
    // spin on the spot reads as the rover turning, not the world.
    yaw -= speed.turn * dt;
    const follow = yaw * (1 - Math.exp(-2.6 * dt));
    yaw -= follow;
    world.quaternion.premultiply(delta.setFromAxisAngle(Y_AXIS, -follow));

    const travel = (speed.forward * dt) / RADIUS;
    if (Math.abs(travel) > 1e-7) {
      axis.set(Math.cos(yaw), 0, -Math.sin(yaw));
      world.quaternion.premultiply(delta.setFromAxisAngle(axis, travel));
    }
    world.quaternion.normalize();
    inverse.copy(world.quaternion).invert();

    // Four independent wheels: each side gets its own speed.
    const difference = (speed.turn * TRACK * 1.12) / TOP_SPEED;
    const left = clamp(speed.forward / TOP_SPEED + difference, -1, 1);
    const right = clamp(speed.forward / TOP_SPEED - difference, -1, 1);

    if (!grounded || hopVelocity > 0) {
      hopVelocity -= 2.3 * dt;
      hopHeight += hopVelocity * dt;
      if (hopHeight <= 0) {
        if (hopVelocity < -0.8) {
          shake = calm ? 0 : 0.05;
          wheels.forEach((w) => kick(w.x, w.z, 5, 0.7));
        }
        hopHeight = 0;
        hopVelocity = 0;
      }
    }

    const cos = Math.cos(yaw);
    const sin = Math.sin(yaw);
    const contact = wheels.map(({ x, z }) => {
      const sx = x * 1.12;
      const sz = z * 1.12;
      return groundAt(sx * cos + sz * sin, -sx * sin + sz * cos);
    });
    const mean = (contact[0] + contact[1] + contact[2] + contact[3]) / 4;
    const slopePitch = Math.atan2((contact[0] + contact[1] - contact[2] - contact[3]) / 2, WHEELBASE * 2.24);
    const slopeRoll = Math.atan2((contact[1] + contact[3] - contact[0] - contact[2]) / 2, TRACK * 2.24);
    if (!ride) ride = mean;
    ride = damp(ride, mean, 16, dt);
    pitch = damp(pitch, slopePitch + (input.throttle * TOP_SPEED - speed.forward) * 0.022, 9, dt);
    roll = damp(roll, slopeRoll, 9, dt);
    rover.position.y = ride + WHEEL_RADIUS * 1.12 + hopHeight;
    rover.rotation.set(0, yaw, 0);
    body.rotation.set(pitch, 0, roll);
    body.position.y = 0.17 + Math.sin(time * 23) * 0.003 * Math.abs(speed.forward);

    wheels.forEach((w, i) => {
      // Springs let each wheel follow the ground under it.
      const target = hopHeight > 0.02 ? -0.1 : clamp((contact[i] - ride) / 1.12, -0.16, 0.2);
      w.drop = damp(w.drop, target, 18, dt);
      w.mount.position.y = w.drop;
      const side = w.x < 0 ? left : right;
      w.wheel.rotation.x -= ((side * TOP_SPEED) / WHEEL_RADIUS) * dt;
      if (grounded && Math.abs(side) > 0.35 && Math.random() < dt * 9 * Math.abs(side)) kick(w.x, w.z, 1, side);
    });

    layPrints(dt, left, right, grounded, cos, sin);
    driftDust(dt);

    // Markers: nearest open one drives the compass.
    let nearest: number | null = null;
    let nearestAngle = Infinity;
    pins.forEach((pin, index) => {
      sample.copy(pin.direction).applyQuaternion(world.quaternion);
      const angle = Math.acos(clamp(sample.y, -1, 1));
      pin.head.rotation.y = time * 1.4;
      pin.head.position.y = 0.92 + Math.sin(time * 2 + index) * 0.03;
      if (pin.found) return;
      if (angle * RADIUS < 1.05) {
        pin.found = true;
        pin.glow.color.copy(green);
        pin.beamMaterial.color.copy(green);
        pin.beamMaterial.opacity = 0.07;
        pin.ringMaterial.color.copy(green);
        onMarker(index);
        return;
      }
      if (angle < nearestAngle) {
        nearestAngle = angle;
        nearest = Math.atan2(sample.x, -sample.z) + yaw;
      }
    });
    onTelemetry({ left, right, bearing: nearest });

    shake = damp(shake, 0, 7, dt);
    const lead = calm ? 0 : speed.forward * 0.06;
    camera.position.set(Math.sin(time * 40) * shake, RADIUS + 2.75 + hopHeight * 0.35, 4.7 + lead);
    camera.lookAt(0, RADIUS + 0.25 + hopHeight * 0.6, -1.5);
  }

  function kick(x: number, z: number, count: number, side: number) {
    for (let i = 0; i < count; i++) {
      const grain = dust[dustIndex];
      dustIndex = (dustIndex + 1) % MAX_DUST;
      const wx = x * Math.cos(yaw) + z * Math.sin(yaw);
      const wz = -x * Math.sin(yaw) + z * Math.cos(yaw);
      grain.p.set(wx * 1.12 + (Math.random() - 0.5) * 0.25, ride + 0.04, wz * 1.12 + 0.2 * Math.sign(side));
      grain.v.set((Math.random() - 0.5) * 0.7, 0.35 + Math.random() * 0.75, (0.3 + Math.random() * 0.8) * Math.sign(side));
      grain.life = 1.2 + Math.random();
    }
  }

  function driftDust(dt: number) {
    dust.forEach((grain, i) => {
      if (grain.life <= 0) {
        dustPositions[i * 3 + 1] = 9999;
        return;
      }
      // Barely any gravity: dust hangs, and the ground slides out from under it.
      grain.life -= dt;
      grain.v.y -= 0.55 * dt;
      grain.p.addScaledVector(grain.v, dt);
      grain.p.x += Math.sin(yaw) * speed.forward * dt;
      grain.p.z += Math.cos(yaw) * speed.forward * dt;
      grain.p.toArray(dustPositions, i * 3);
    });
    dustGeometry.attributes.position.needsUpdate = true;
  }

  function layPrints(dt: number, left: number, right: number, grounded: boolean, cos: number, sin: number) {
    sincePrint += Math.max(Math.abs(left), Math.abs(right)) * TOP_SPEED * dt;
    if (!grounded || sincePrint < 0.13) return;
    sincePrint = 0;
    wheels.forEach(({ x, z }, i) => {
      if (i < 2 && Math.abs(speed.turn) < 0.3) return; // rear wheels overwrite the front tracks
      const sx = (x * cos + z * sin) * 1.12;
      const sz = (-x * sin + z * cos) * 1.12;
      const y = groundAt(sx, sz);
      place.set(sx, y, sz).applyQuaternion(inverse);
      sample.copy(place).normalize();
      place.addScaledVector(sample, 0.012);
      rotation.copy(inverse).multiply(delta.setFromUnitVectors(Y_AXIS, axis.set(sx, y, sz).normalize()));
      rotation.multiply(delta.setFromAxisAngle(Y_AXIS, yaw));
      prints.setMatrixAt(printIndex, matrix.compose(place, rotation, scale.setScalar(1)));
      printIndex = (printIndex + 1) % MAX_PRINTS;
      prints.count = Math.min(MAX_PRINTS, prints.count + 1);
    });
    prints.instanceMatrix.needsUpdate = true;
  }

  step(1 / 60, 0);
  stage.setRunning(true);

  return {
    setInput: (throttle, turn) => {
      input.throttle = clamp(throttle, -1, 1);
      input.turn = clamp(turn, -1, 1);
    },
    hop: () => {
      if (hopHeight <= 0.001) {
        hopVelocity = 1.75;
        hopHeight = 0.002;
      }
    },
    dispose: () => stage.dispose(),
  };
}
