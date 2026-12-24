/**
 * A single-stroke font: letters as the paths a pen (or welding torch)
 * follows, not outlines. Drawn on a grid six units tall, baseline at y = 0.
 */
export type Point = [number, number];
export type Stroke = Point[];

interface Glyph {
  width: number;
  strokes: Stroke[];
}

const HEIGHT = 6;
const LETTER_GAP = 1.65;

/** Elliptical arc in degrees; a negative sweep runs clockwise. */
function arc(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Stroke {
  const steps = Math.max(4, Math.ceil(Math.abs(to - from) / 11));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry] as Point;
  });
}

const glyph = (width: number, ...strokes: Stroke[]): Glyph => ({ width, strokes });

const P_BOWL: Stroke = [[0, 0], [0, 6], [2.1, 6], ...arc(2.1, 4.4, 1.6, 1.6, 90, -90), [0, 2.8]];
const SIX: Stroke = [...arc(3.2, 2.2, 3.2, 3.8, 96, 180), ...arc(1.8, 1.85, 1.8, 1.85, 180, 540)];

const GLYPHS: Record<string, Glyph> = {
  A: glyph(4.2, [[0, 0], [2.1, 6], [4.2, 0]], [[0.8, 2.2], [3.4, 2.2]]),
  B: glyph(4, [[0, 0], [0, 6], [2.1, 6], ...arc(2.1, 4.6, 1.4, 1.4, 90, -90), [0, 3.2]], [[2.1, 3.2], ...arc(2.4, 1.6, 1.6, 1.6, 90, -90), [0, 0]]),
  C: glyph(4.1, arc(2.4, 3, 2.4, 3, 48, 312)),
  D: glyph(4.2, [[0, 0], [0, 6], [1.6, 6], ...arc(1.6, 3, 2.6, 3, 90, -90), [0, 0]]),
  E: glyph(3.4, [[3.4, 6], [0, 6], [0, 0], [3.4, 0]], [[0, 3.1], [2.8, 3.1]]),
  F: glyph(3.3, [[3.3, 6], [0, 6], [0, 0]], [[0, 3.1], [2.7, 3.1]]),
  G: glyph(4.5, [...arc(2.4, 3, 2.4, 3, 48, 345), [4.5, 2.7], [2.7, 2.7]]),
  H: glyph(4, [[0, 0], [0, 6]], [[0, 3], [4, 3]], [[4, 6], [4, 0]]),
  I: glyph(0.2, [[0.1, 0], [0.1, 6]]),
  J: glyph(2.9, [[2.9, 6], [2.9, 1.6], ...arc(1.45, 1.5, 1.45, 1.5, 0, -165)]),
  K: glyph(3.9, [[0, 0], [0, 6]], [[3.6, 6], [0, 2.3]], [[1.35, 3.6], [3.9, 0]]),
  L: glyph(3.2, [[0, 6], [0, 0], [3.2, 0]]),
  M: glyph(4.8, [[0, 0], [0, 6], [2.4, 1.9], [4.8, 6], [4.8, 0]]),
  N: glyph(4, [[0, 0], [0, 6], [4, 0], [4, 6]]),
  O: glyph(4.8, arc(2.4, 3, 2.4, 3, 90, 450)),
  P: glyph(3.7, P_BOWL),
  Q: glyph(4.8, arc(2.4, 3, 2.4, 3, 90, 450), [[3, 1.6], [4.7, -0.3]]),
  R: glyph(3.9, P_BOWL, [[1.9, 2.8], [3.9, 0]]),
  S: glyph(3.8, [...arc(1.95, 4.5, 1.65, 1.5, 38, 270), ...arc(1.9, 1.5, 1.85, 1.5, 90, -145)]),
  T: glyph(4, [[0, 6], [4, 6]], [[2, 6], [2, 0]]),
  U: glyph(4, [[0, 6], [0, 2], ...arc(2, 2, 2, 2, 180, 360), [4, 6]]),
  V: glyph(4.1, [[0, 6], [2.05, 0], [4.1, 6]]),
  W: glyph(5.8, [[0, 6], [1.5, 0], [2.9, 4.7], [4.3, 0], [5.8, 6]]),
  X: glyph(3.9, [[0, 6], [3.9, 0]], [[3.9, 6], [0, 0]]),
  Y: glyph(4, [[0, 6], [2, 2.9], [4, 6]], [[2, 2.9], [2, 0]]),
  Z: glyph(3.8, [[0, 6], [3.8, 6], [0, 0], [3.8, 0]]),
  '0': glyph(3.8, arc(1.9, 3, 1.9, 3, 90, 450)),
  '1': glyph(1.5, [[0, 4.7], [1.5, 6], [1.5, 0]]),
  '2': glyph(3.6, [...arc(1.8, 4.3, 1.7, 1.7, 165, -35), [0, 0], [3.6, 0]]),
  '3': glyph(3.6, [...arc(1.7, 4.6, 1.55, 1.4, 142, -90), ...arc(1.75, 1.6, 1.85, 1.6, 90, -145)]),
  '4': glyph(4, [[3, 0], [3, 6], [0, 1.7], [4, 1.7]]),
  '5': glyph(3.6, [[3.3, 6], [0.5, 6], [0.25, 3.4], ...arc(1.75, 1.9, 1.85, 1.9, 125, -145)]),
  '6': glyph(3.6, SIX),
  '7': glyph(3.6, [[0, 6], [3.6, 6], [1.2, 0]]),
  '8': glyph(3.6, arc(1.8, 4.55, 1.5, 1.45, 270, 630), arc(1.8, 1.55, 1.8, 1.55, 90, 450)),
  '9': glyph(3.6, SIX.map(([x, y]) => [3.6 - x, 6 - y] as Point)),
  '&': glyph(4.4, [[4.3, 0], [0.95, 4.1], ...arc(1.8, 4.75, 1.1, 1.25, 215, -35), [0.6, 2.6], ...arc(1.75, 1.5, 1.6, 1.5, 145, 320), [4.3, 2.9]]),
  '-': glyph(2.2, [[0, 2.8], [2.2, 2.8]]),
  '+': glyph(3, [[0, 2.8], [3, 2.8]], [[1.5, 4.3], [1.5, 1.3]]),
  '.': glyph(0.2, [[0.05, 0], [0.15, 0.1]]),
  "'": glyph(0.2, [[0.1, 6], [0.1, 4.7]]),
  '!': glyph(0.2, [[0.1, 6], [0.1, 1.7]], [[0.05, 0], [0.15, 0.1]]),
  '?': glyph(3.2, [...arc(1.6, 4.4, 1.55, 1.6, 160, -60), [1.6, 1.8]], [[1.55, 0], [1.65, 0.1]]),
  ' ': glyph(1.9),
};

/** What the font can draw: upper-cased, accents folded onto base letters. */
export function weldable(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014_]/g, '-')
    .toUpperCase()
    .split('')
    .filter((character) => character in GLYPHS)
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Lay text out centred on the origin, as large as fits in the box.
 * Returns the strokes in writing order and the cap height used.
 */
export function layoutStrokes(text: string, maxWidth: number, maxHeight: number) {
  const glyphs = weldable(text)
    .split('')
    .map((character) => GLYPHS[character]);
  const total = glyphs.reduce((sum, g) => sum + g.width + LETTER_GAP, -LETTER_GAP);
  if (total <= 0) return { strokes: [] as Stroke[], capHeight: 0 };
  const scale = Math.min(maxHeight / HEIGHT, maxWidth / total);
  let cursor = -total / 2;
  const strokes: Stroke[] = [];
  for (const g of glyphs) {
    for (const stroke of g.strokes) {
      strokes.push(stroke.map(([x, y]) => [(cursor + x) * scale, (y - HEIGHT / 2) * scale]));
    }
    cursor += g.width + LETTER_GAP;
  }
  return { strokes, capHeight: scale * HEIGHT };
}
