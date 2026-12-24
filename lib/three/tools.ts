import { CylinderGeometry, Group, type Material, Mesh, MeshStandardMaterial, LatheGeometry, Vector2 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

interface ToolMaterials {
  paint: Material;
  dark: Material;
  steel: Material;
}

/** Tools are modelled along +Y from the flange. Lengths are flange to tip. */
export const GRIPPER_LENGTH = 0.86;
export const TORCH_LENGTH = 1.25;

export interface Gripper {
  group: Group;
  /** 0 is clamped on the badge tab, 1 is fully open. */
  setOpen: (amount: number) => void;
}

export function createGripper({ dark, steel }: ToolMaterials): Gripper {
  const group = new Group();
  const body = new Mesh(new RoundedBoxGeometry(0.5, 0.24, 0.3, 4, 0.06), dark);
  body.position.y = 0.32;
  const rail = new Mesh(new RoundedBoxGeometry(0.72, 0.07, 0.2, 3, 0.025), steel);
  rail.position.y = 0.455;
  group.add(body, rail);

  const pad = new MeshStandardMaterial({ color: '#111418', roughness: 0.95 });
  const fingers = [-1, 1].map((side) => {
    const finger = new Group();
    const knuckle = new Mesh(new RoundedBoxGeometry(0.13, 0.13, 0.24, 3, 0.03), dark);
    knuckle.position.y = 0.52;
    const blade = new Mesh(new RoundedBoxGeometry(0.075, 0.32, 0.18, 3, 0.025), steel);
    blade.position.y = 0.7;
    const grip = new Mesh(new RoundedBoxGeometry(0.03, 0.15, 0.17, 2, 0.01), pad);
    grip.position.set(-side * 0.045, 0.79, 0);
    finger.add(knuckle, blade, grip);
    group.add(finger);
    return { finger, side };
  });

  const setOpen = (amount: number) => {
    fingers.forEach(({ finger, side }) => {
      finger.position.x = side * (0.225 + amount * 0.13);
    });
  };
  setOpen(1);
  return { group, setOpen };
}

/** MIG torch: neck, gas nozzle, and the wire that carries the arc. */
export function createTorch({ dark, steel }: ToolMaterials): Group {
  const group = new Group();
  const mount = new Mesh(new RoundedBoxGeometry(0.3, 0.26, 0.26, 4, 0.05), dark);
  mount.position.y = 0.3;
  const neck = new Mesh(new CylinderGeometry(0.06, 0.075, 0.42, 24), dark);
  neck.position.y = 0.62;
  const copper = new MeshStandardMaterial({ color: '#c77b45', roughness: 0.3, metalness: 0.9 });
  const nozzle = new Mesh(
    new LatheGeometry(
      [
        new Vector2(0.078, 0),
        new Vector2(0.098, 0.05),
        new Vector2(0.098, 0.2),
        new Vector2(0.07, 0.31),
        new Vector2(0.052, 0.31),
      ],
      32
    ),
    copper
  );
  nozzle.position.y = 0.8;
  const wire = new Mesh(new CylinderGeometry(0.012, 0.012, 0.18, 8), steel);
  wire.position.y = 1.16;
  group.add(mount, neck, nozzle, wire);
  return group;
}
