import {
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  type Material,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp } from './stage';

/** Link lengths, in the arm's own units. */
export interface ArmDimensions {
  shoulderHeight: number;
  upper: number;
  fore: number;
  /** Wrist centre to tool tip. */
  tool: number;
}

export interface RobotArm {
  root: Group;
  dimensions: ArmDimensions;
  /** Mount point for a tool; its +Y axis is the direction the tool points. */
  flange: Group;
  /**
   * Pose the arm so the tool tip lands on `tip` (in the arm's local space)
   * with the tool pointing along `direction`. Out-of-reach targets are
   * clamped to the edge of the working envelope.
   */
  solve: (tip: Vector3, direction: Vector3) => void;
  materials: { paint: Material; dark: Material; steel: Material };
}

const UP = new Vector3(0, 1, 0);

export function createArmMaterials() {
  return {
    paint: new MeshPhysicalMaterial({
      color: '#f0aa26',
      roughness: 0.4,
      metalness: 0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.25,
    }),
    dark: new MeshStandardMaterial({ color: '#2a2f38', roughness: 0.5, metalness: 0.45 }),
    steel: new MeshStandardMaterial({ color: '#c3cad3', roughness: 0.28, metalness: 0.9 }),
  };
}

/** Flat link seen from the side: a tapered capsule with a bevelled edge. */
function linkGeometry(length: number, startRadius: number, endRadius: number, thickness: number) {
  const shape = new Shape();
  // Tangent points of the two end circles, so the sides run straight between them.
  const slope = Math.asin((startRadius - endRadius) / length);
  const cos = Math.cos(slope);
  const sin = Math.sin(slope);
  shape.moveTo(startRadius * cos, startRadius * sin);
  shape.lineTo(endRadius * cos, length + endRadius * sin);
  shape.absarc(0, length, endRadius, slope, Math.PI - slope, false);
  shape.lineTo(-startRadius * cos, startRadius * sin);
  shape.absarc(0, 0, startRadius, Math.PI - slope, 2 * Math.PI + slope, false);
  const bevel = Math.min(0.05, thickness / 4);
  const geometry = new ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 28,
  });
  geometry.translate(0, 0, -(thickness - bevel * 2) / 2);
  return geometry;
}

/** Joint housing: a cylinder lying across the arm with a bolted cap on each end. */
function joint(radius: number, width: number, body: Material, cap: Material, bolts: Material) {
  const group = new Group();
  const add = (geometry: BufferGeometry, material: Material, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.z = z;
    group.add(mesh);
    return mesh;
  };
  add(new CylinderGeometry(radius, radius, width, 40), body);
  for (const side of [-1, 1]) {
    add(new CylinderGeometry(radius * 0.8, radius * 0.86, 0.05, 40), cap, side * (width / 2 + 0.02));
    add(new CylinderGeometry(radius * 0.3, radius * 0.3, 0.04, 24), bolts, side * (width / 2 + 0.05));
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const bolt = add(
        new CylinderGeometry(radius * 0.075, radius * 0.075, 0.04, 8),
        bolts,
        side * (width / 2 + 0.045)
      );
      bolt.position.x = Math.cos(angle) * radius * 0.58;
      bolt.position.y = Math.sin(angle) * radius * 0.58;
    }
  }
  return group;
}

function decal(text: string, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = Math.round((256 * height) / width);
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#1a1206';
  context.font = '700 150px Georgia, serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 8);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return new Mesh(
    new PlaneGeometry(width, height),
    new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 })
  );
}

export function createRobotArm(dimensions: ArmDimensions): RobotArm {
  const { shoulderHeight, upper, fore, tool } = dimensions;
  const materials = createArmMaterials();
  const { paint, dark, steel } = materials;
  const root = new Group();

  // Base: bolted plinth and the turret that yaws on it.
  const plate = new Mesh(new CylinderGeometry(0.74, 0.78, 0.12, 48), dark);
  plate.position.y = 0.06;
  const plinth = new Mesh(new CylinderGeometry(0.54, 0.64, shoulderHeight * 0.32, 48), paint);
  plinth.position.y = 0.12 + shoulderHeight * 0.16;
  root.add(plate, plinth);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + 0.2;
    const bolt = new Mesh(new CylinderGeometry(0.045, 0.045, 0.06, 6), steel);
    bolt.position.set(Math.cos(angle) * 0.68, 0.14, Math.sin(angle) * 0.68);
    root.add(bolt);
  }

  const turret = new Group();
  turret.position.y = 0.12 + shoulderHeight * 0.32;
  const ring = new Mesh(new CylinderGeometry(0.5, 0.5, 0.07, 48), dark);
  ring.position.y = 0.035;
  const riser = shoulderHeight - turret.position.y;
  const column = new Mesh(new RoundedBoxGeometry(0.78, riser + 0.1, 0.62, 5, 0.14), paint);
  column.position.y = 0.07 + riser / 2 - 0.05;
  const motor = new Mesh(new CylinderGeometry(0.2, 0.2, 0.42, 32), dark);
  motor.position.set(-0.36, 0.34, 0);
  turret.add(ring, column, motor);
  root.add(turret);

  // Shoulder and upper arm.
  const shoulder = new Group();
  shoulder.position.y = riser;
  shoulder.add(joint(0.4, 0.76, dark, paint, steel));
  const upperArm = new Group();
  const upperLink = new Mesh(linkGeometry(upper, 0.36, 0.27, 0.42), paint);
  upperArm.add(upperLink);
  for (const side of [-1, 1]) {
    const inset = new Mesh(linkGeometry(upper * 0.5, 0.15, 0.11, 0.03), dark);
    inset.position.set(0, upper * 0.27, side * 0.212);
    upperArm.add(inset);
  }
  shoulder.add(upperArm);
  turret.add(shoulder);

  // Elbow, its counter-housing, and the forearm.
  const elbow = new Group();
  elbow.position.y = upper;
  elbow.add(joint(0.31, 0.66, dark, paint, steel));
  const housing = new Mesh(new RoundedBoxGeometry(0.46, 0.62, 0.44, 5, 0.12), paint);
  housing.position.set(0, -0.12, 0);
  const rearMotor = new Mesh(new CylinderGeometry(0.15, 0.15, 0.26, 28), dark);
  rearMotor.position.y = -0.52;
  const foreLink = new Mesh(linkGeometry(fore * 0.94, 0.25, 0.145, 0.34), paint);
  const label = decal('IM', 0.46, 0.27);
  label.position.set(0, fore * 0.4, 0.172);
  label.rotation.z = Math.PI / 2;
  const labelBack = label.clone();
  labelBack.position.z = -0.172;
  labelBack.rotation.set(0, Math.PI, -Math.PI / 2);
  elbow.add(housing, rearMotor, foreLink, label, labelBack);
  upperArm.add(elbow);

  // Cable dress pack running along the top of the forearm.
  const hose = new Mesh(
    new TubeGeometry(
      new CatmullRomCurve3([
        new Vector3(-0.2, -0.42, 0.1),
        new Vector3(-0.44, 0.1, 0.12),
        new Vector3(-0.34, fore * 0.42, 0.1),
        new Vector3(-0.26, fore * 0.72, 0.08),
        new Vector3(-0.1, fore * 0.97, 0.04),
      ]),
      40,
      0.042,
      10
    ),
    dark
  );
  const clip = new Mesh(new TorusGeometry(0.055, 0.02, 8, 20), steel);
  clip.position.set(-0.33, fore * 0.44, 0.1);
  clip.rotation.x = Math.PI / 2;
  elbow.add(hose, clip);

  // Wrist: a ball joint, so the tool can point anywhere.
  const wrist = new Group();
  wrist.position.y = fore;
  wrist.add(new Mesh(new SphereGeometry(0.165, 32, 24), dark));
  const flange = new Group();
  const collar = new Mesh(new CylinderGeometry(0.13, 0.15, 0.14, 32), steel);
  collar.position.y = 0.14;
  flange.add(collar);
  wrist.add(flange);
  elbow.add(wrist);

  root.traverse((object) => {
    if ((object as Mesh).isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  const wristTarget = new Vector3();
  const parentRotation = new Quaternion();
  const rootRotation = new Quaternion();
  const toolRotation = new Quaternion();
  const worldDirection = new Vector3();
  let yaw = 0;

  const solve = (tip: Vector3, direction: Vector3) => {
    worldDirection.copy(direction).normalize();
    wristTarget.copy(tip).addScaledVector(worldDirection, -tool);

    const radial = Math.hypot(wristTarget.x, wristTarget.z);
    if (radial > 0.05) yaw = Math.atan2(-wristTarget.z, wristTarget.x);
    turret.rotation.y = yaw;

    // Two-link solution in the arm's plane, elbow on the upper side.
    const rise = wristTarget.y - shoulderHeight;
    const reach = clamp(Math.hypot(radial, rise), Math.abs(upper - fore) + 0.05, upper + fore - 0.01);
    const bearing = Math.atan2(radial, rise);
    const lift = Math.acos(clamp((upper * upper + reach * reach - fore * fore) / (2 * upper * reach), -1, 1));
    const upperAngle = bearing - lift;
    const x = Math.sin(bearing) * reach - Math.sin(upperAngle) * upper;
    const y = Math.cos(bearing) * reach - Math.cos(upperAngle) * upper;
    const foreAngle = Math.atan2(x, y);
    upperArm.rotation.z = -upperAngle;
    elbow.rotation.z = -(foreAngle - upperAngle);

    // Undo the arm's own rotation so the tool keeps its world direction.
    root.updateWorldMatrix(true, false);
    wrist.updateWorldMatrix(true, false);
    wrist.getWorldQuaternion(parentRotation).invert();
    root.getWorldQuaternion(rootRotation);
    toolRotation.setFromUnitVectors(UP, worldDirection).premultiply(rootRotation);
    flange.quaternion.copy(parentRotation).multiply(toolRotation);
  };

  return { root, dimensions, flange, solve, materials };
}
