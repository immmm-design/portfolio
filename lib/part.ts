/**
 * The bracket that travels down the "How I work" line. Everything is a pure
 * function of `t`, so the same part can be drawn statically or scrubbed:
 *   0 loose sketch, 1 dimensioned drawing, 2 stress test, 3 finished part.
 */

interface Circle {
  x: number;
  y: number;
  r: number;
}

// The plate is the hull of three circles, with a hole at each centre.
const corners: Circle[] = [
  { x: 0, y: -22, r: 24 },
  { x: 44, y: 24, r: 15 },
  { x: -44, y: 24, r: 15 },
];
const holes: Circle[] = [
  { x: 0, y: -22, r: 12 },
  { x: 44, y: 24, r: 5.5 },
  { x: -44, y: 24, r: 5.5 },
];

type Point = [number, number];

function hull(circles: Circle[]): Point[] {
  const points: Point[] = [];
  const normals = circles.map((a, i) => {
    const b = circles[(i + 1) % circles.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    return Math.atan2(dy, dx) - Math.acos((a.r - b.r) / Math.hypot(dx, dy));
  });
  circles.forEach((c, i) => {
    let from = normals[(i + circles.length - 1) % circles.length];
    const to = normals[i];
    while (from > to) from -= Math.PI * 2;
    const steps = 14;
    for (let s = 0; s <= steps; s++) {
      const angle = from + ((to - from) * s) / steps;
      points.push([c.x + Math.cos(angle) * c.r, c.y + Math.sin(angle) * c.r]);
    }
  });
  return resample(points, 96);
}

function resample(points: Point[], count: number): Point[] {
  const closed = [...points, points[0]];
  const lengths = [0];
  for (let i = 1; i < closed.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(closed[i][0] - closed[i - 1][0], closed[i][1] - closed[i - 1][1]));
  }
  const total = lengths[lengths.length - 1];
  let segment = 1;
  return Array.from({ length: count }, (_, n) => {
    const at = (total * n) / count;
    while (lengths[segment] < at) segment++;
    const k = (at - lengths[segment - 1]) / (lengths[segment] - lengths[segment - 1]);
    const [ax, ay] = closed[segment - 1];
    const [bx, by] = closed[segment];
    return [ax + (bx - ax) * k, ay + (by - ay) * k];
  });
}

const ring = ({ x, y, r }: Circle): Point[] =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });

const outline = hull(corners);
const rings = holes.map(ring);

/** Pushes points off the true line the way a quick hand does. */
function sketch(points: Point[], seed: number, amount: number, centre: Point = [0, 0]): string {
  const loose = points.map(([px, py], i): Point => {
    const x = px - centre[0];
    const y = py - centre[1];
    const a = (i / points.length) * Math.PI * 2;
    const wander =
      Math.sin(a * 2 + seed * 2.1) * 2.6 + Math.sin(a * 3 + seed * 4.7) * 1.7 + Math.sin(a * 7 + seed * 1.3) * 0.7;
    const reach = 1 + wander * amount * 0.034;
    const lean = amount * 0.05 * Math.sin(seed * 3.4);
    return [
      centre[0] + (x * Math.cos(lean) - y * Math.sin(lean)) * reach + amount * 2.4 * Math.sin(seed * 5.1),
      centre[1] + (x * Math.sin(lean) + y * Math.cos(lean)) * reach + amount * 2.4 * Math.cos(seed * 2.9),
    ];
  });
  return toPath(loose);
}

const toPath = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

/** Plate with its holes cut out; fill with the even-odd rule. */
export const platePath = [outline, ...rings].map(toPath).join('');
export const outlinePath = toPath(outline);

/** 0 before `a`, 1 after `b`, eased between. */
export function ramp(t: number, a: number, b: number): number {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

export function sketchPaths(t: number): { strokes: string[]; holes: string[]; looseness: number } {
  const looseness = 1 - ramp(t, 0, 0.9);
  return {
    looseness,
    strokes: [1, 2, 3].map((seed) => sketch(outline, seed, looseness)),
    holes: rings.map((points, i) => sketch(points, i + 4.2, looseness * 1.5, [holes[i].x, holes[i].y])),
  };
}
