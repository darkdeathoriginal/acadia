// Geometry for the mountain scene. Everything is seeded, so a subject keeps the
// same silhouette between renders and between server and client.

type Point = [number, number];

/** mulberry32: a tiny deterministic random number generator. */
function random(seed: number) {
  let a = seed * 0x9e3779b1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A line from a to b broken into uneven, wobbling steps, like a rock face. */
function jagged(a: Point, b: Point, steps: number, wobble: number, rnd) {
  const points: Point[] = [a];
  for (let i = 1; i < steps; i++) {
    const t = (i + (rnd() - 0.5) * 0.5) / steps;
    points.push([
      a[0] + (b[0] - a[0]) * t + (rnd() - 0.5) * wobble,
      a[1] + (b[1] - a[1]) * t + (rnd() - 0.5) * wobble * 0.7,
    ]);
  }
  points.push(b);
  return points;
}

const path = (points: Point[]) =>
  "M" + points.map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z";

/** One peak: a lit west face, a shaded east face, and a few facets on each. */
export function peak(
  x: number,
  top: number,
  base: number,
  half: number,
  seed: number,
) {
  const rnd = random(seed);
  const h = base - top;
  const apex: Point = [x, top];
  const left = jagged([x - half, base], apex, 6, half * 0.14, rnd);
  const right = jagged(apex, [x + half, base], 6, half * 0.14, rnd);

  // The spine zigzags down from the apex and splits light from shade.
  const spine: Point[] = [apex];
  for (let i = 1; i <= 5; i++) {
    const side = i % 2 ? 1 : -1;
    spine.push([
      x + side * half * (0.05 + rnd() * 0.05) * i * 0.8 + half * 0.05 * i,
      top + (h * i) / 5,
    ]);
  }

  // Facets catch the opposite light, which is what makes it read as rock.
  const facet = (dir: 1 | -1, at: number): string => {
    const y = top + h * at;
    const edge = x + dir * half * at;
    return path([
      [x + dir * half * at * 0.42, y],
      [edge - dir * half * 0.05, y + h * 0.13],
      [x + dir * half * at * 0.62, y + h * (0.3 + rnd() * 0.1)],
    ]);
  };

  return {
    lit: path([...left, ...spine.slice(1)]),
    shade: path([...spine, ...right.slice(1).reverse()]),
    litFacets: [facet(1, 0.36), facet(1, 0.6)],
    shadeFacets: [facet(-1, 0.3), facet(-1, 0.56)],
  };
}

/** Everything above y, with a ragged lower edge: the clip for the snow cap. */
export function snowline(
  x: number,
  top: number,
  y: number,
  half: number,
  seed: number,
) {
  const rnd = random(seed + 77);
  const teeth = Math.max(8, Math.round((half * 2) / 8));
  const points: Point[] = [
    [x + half, top - 10],
    [x - half, top - 10],
  ];
  for (let i = 0; i <= teeth; i++) {
    points.push([
      x - half + (2 * half * i) / teeth,
      y - (i % 2 ? 1 : 0) * Math.min(11, (y - top) * 0.5) * (0.6 + rnd() * 0.4),
    ]);
  }
  return path(points);
}

/** A distant range across the full width. */
export function range(
  width: number,
  base: number,
  height: number,
  spacing: number,
  seed: number,
) {
  const rnd = random(seed);
  const points: Point[] = [[-20, base]];
  let up = true;
  for (
    let x = -20;
    x < width + spacing;
    x += (spacing / 2) * (0.7 + rnd() * 0.6)
  ) {
    points.push([
      x,
      base - height * (up ? 0.65 + rnd() * 0.35 : 0.2 + rnd() * 0.25),
    ]);
    up = !up;
  }
  points.push([width + spacing, base]);
  return path(points);
}

export function stars(width: number, height: number, count: number) {
  const rnd = random(5);
  return Array.from({ length: count }, () => ({
    x: rnd() * width,
    y: rnd() * height,
    r: 0.5 + rnd() * 0.9,
    o: 0.35 + rnd() * 0.6,
  }));
}
