// The mountain world, drawn on canvas. Same idea as components/Scene.tsx (lit
// west face, shaded east face, snow only above the line) with more rock in it,
// because here a peak can be a thousand pixels tall.
import { clamp, lerp, rand } from "./motion.js";

const FLOOR = 40;

const rgb = (c) => {
  if (c[0] === "#") {
    const n = parseInt(c.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  return c.match(/[\d.]+/g).slice(0, 3).map(Number);
};
export const mix = (a, b, p) => {
  const x = rgb(a);
  const y = rgb(b);
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], p))).join(",")})`;
};
const alpha = (c, a) => `rgba(${rgb(c).join(",")},${a})`;

const poly = (points) => {
  const p = new Path2D();
  points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
};

/** One mountain. Lateral position f runs 0 at the spine to 1 at the outer edge. */
function mountain(x, top, base, half, seed, rough = 1) {
  const h = base - top;
  const r = (k) => rand(seed * 31.7 + k * 7.13);
  const N = 11;

  const edge = (dir) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const v = i / N;
      const jag = i && i < N ? (r(i + (dir > 0 ? 40 : 80)) - 0.5) * 0.115 * rough : 0;
      const step = i % 2 ? 0.018 : -0.012;
      return [
        x + dir * half * (v ** 1.06 + jag * (0.35 + v * 0.65) + (i && i < N ? step : 0)),
        top + h * (v + (i && i < N ? (r(i + 120 + dir) - 0.5) * 0.03 * rough : 0)),
      ];
    });
  const spineAt = (v) => {
    const i = v * 8;
    const k = Math.floor(i);
    const zig = (n) =>
      n === 0 ? 0 : (n % 2 ? 1 : -1) * (0.045 + r(n + 200) * 0.05) * (0.5 + n * 0.12) + 0.035 * n;
    return x + half * lerp(zig(k), zig(k + 1), i - k);
  };
  const spine = Array.from({ length: 9 }, (_, i) => [spineAt(i / 8), top + (h * i) / 8]);
  const at = (dir, f, v) => [lerp(spineAt(clamp(v)), x + dir * half * v, f), top + h * v];

  // Shards run down the slope, the way the logo is cut.
  const shards = (dir, count, off) =>
    Array.from({ length: count }, (_, i) => {
      const v = 0.1 + (0.72 * (i + r(off + i) * 0.7)) / count;
      const f = 0.12 + r(off + i + 20) * 0.55;
      const len = 0.09 + r(off + i + 40) * 0.17;
      const w = 0.13 + r(off + i + 60) * 0.2;
      return poly([
        at(dir, f, v),
        at(dir, Math.min(0.96, f + w), v + len * 0.62),
        at(dir, f + w * 0.42, v + len * 0.7),
        at(dir, f + w * 0.3, v + len * 1.35),
        at(dir, Math.max(0.03, f - 0.05), v + len * 0.55),
      ]);
    });

  const left = edge(-1);
  const right = edge(1);
  return {
    x, top, base, half, h,
    lit: poly([...left.slice().reverse(), ...spine.slice(1)]),
    shade: poly([...spine, ...right.slice(1).reverse()]),
    litShards: shards(-1, 7, 300),
    shadeShards: shards(1, 7, 500),
  };
}

/** Ragged lower edge of the snow. Teeth hang up from the line, never below it. */
function snowClip(m, y, seed) {
  const teeth = 42;
  const points = [
    [m.x + m.half * 1.3, m.top - 40],
    [m.x - m.half * 1.3, m.top - 40],
  ];
  const depth = Math.min(m.h * 0.065, (y - m.top) * 0.45);
  for (let i = 0; i <= teeth; i++) {
    const long = i % 4 === 2 ? 1.5 : 1;
    points.push([
      m.x - m.half * 1.3 + (2.6 * m.half * i) / teeth,
      y - (i % 2 ? depth * long * (0.45 + rand(seed + i * 3.3) * 0.55) : 0),
    ]);
  }
  return poly(points);
}

function paintRock(ctx, m, c) {
  const g = (a, b) => {
    const l = ctx.createLinearGradient(0, m.top, 0, m.base);
    l.addColorStop(0, a);
    l.addColorStop(1, b);
    return l;
  };
  const lit = g(c.lit, c.litLow);
  const shade = g(c.shade, c.shadeLow);
  ctx.fillStyle = lit;
  ctx.fill(m.lit);
  // Hairline in the same colour closes the seam between the two faces.
  ctx.lineWidth = 1;
  ctx.strokeStyle = lit;
  ctx.stroke(m.lit);
  ctx.fillStyle = shade;
  ctx.fill(m.shade);
  m.litShards.forEach((p, i) => {
    ctx.globalAlpha = 0.2 + (i % 3) * 0.1;
    ctx.fillStyle = shade;
    ctx.fill(p);
  });
  m.shadeShards.forEach((p, i) => {
    ctx.globalAlpha = 0.16 + (i % 3) * 0.09;
    ctx.fillStyle = lit;
    ctx.fill(p);
  });
  ctx.globalAlpha = 1;
}

function paintSnow(ctx, m, clip, c) {
  ctx.save();
  ctx.clip(clip);
  ctx.fillStyle = c.snowLit;
  ctx.fill(m.lit);
  ctx.strokeStyle = c.snowLit;
  ctx.lineWidth = 1;
  ctx.stroke(m.lit);
  ctx.fillStyle = c.snowShade;
  ctx.fill(m.shade);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = c.snowShade;
  m.litShards.forEach((p) => ctx.fill(p));
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = c.snowLit;
  m.shadeShards.forEach((p) => ctx.fill(p));
  ctx.restore();
}

/** An endless range behind the chart. */
function paintRange(ctx, w, o) {
  const { base, height, spacing, pan, seed, c, haze } = o;
  const from = Math.floor(pan / spacing) - 2;
  const to = Math.ceil((pan + w) / spacing) + 2;
  const list = [];
  for (let i = from; i <= to; i++) {
    const n = i + seed * 100;
    const h = height * (0.5 + rand(n) * 0.5);
    list.push([i * spacing + (rand(n + 0.5) - 0.5) * spacing * 0.5 - pan, h, n]);
  }
  list.sort((a, b) => b[1] - a[1]);
  for (const [x, h, n] of list) {
    const m = mountain(x, base - h, base, Math.max(spacing * 0.75, h * 0.8), n, 1.2);
    paintRock(ctx, m, c);
    if (o.snow && h > height * 0.72) {
      paintSnow(ctx, m, snowClip(m, base - height * 0.7, n), {
        snowLit: o.snow[0],
        snowShade: o.snow[1],
      });
    }
  }
  if (haze) {
    const g = ctx.createLinearGradient(0, base - height * 0.8, 0, base);
    g.addColorStop(0, alpha(haze, 0));
    g.addColorStop(1, alpha(haze, 0.75));
    ctx.fillStyle = g;
    ctx.fillRect(0, base - height, w, height + 2);
  }
}

export const yOf = (chart, value) =>
  chart.base -
  chart.plot *
    (0.16 + (0.84 * (clamp(value, FLOOR, 104) - FLOOR)) / (100 - FLOOR));
export const xOf = (chart, i) =>
  chart.cx + (i - (chart.peaks.length - 1) / 2) * chart.step;

export function drawWorld(ctx, w, h, o) {
  const p = o.pal;
  const s = o.scale ?? 1; // size of the backdrop relative to a full frame
  const horizon = o.horizon ?? h;
  const pan = o.pan ?? 0;
  const zoom = o.zoom ?? 1;
  const t = o.t ?? 0;

  ctx.clearRect(0, 0, w, h);

  // Sky
  const shift = o.skyShift ?? 0;
  const sky = ctx.createLinearGradient(0, shift, 0, shift + h);
  sky.addColorStop(0, p["sky-top"]);
  sky.addColorStop(0.55, p["sky-mid"]);
  sky.addColorStop(1, p["sky-low"]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  if (p.star !== "transparent" && (o.stars ?? 1) > 0) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 230; i++) {
      const x = rand(i) * w * 1.1 - ((pan * 0.03) % w);
      const y = rand(i + 0.3) * h * 0.72 + shift * 0.25;
      const big = rand(i + 0.7) ** 6;
      ctx.globalAlpha =
        (o.stars ?? 1) *
        (0.25 + rand(i + 0.9) * 0.6) *
        (0.75 + 0.25 * Math.sin(t * (1 + rand(i) * 2) + i));
      ctx.beginPath();
      ctx.arc(((x % w) + w) % w, y, (0.7 + big * 1.9) * Math.sqrt(s), 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  if (o.orb) {
    const { x, y, r, glow = 1 } = o.orb;
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
    halo.addColorStop(0, alpha(p.orb, 0.6 * glow));
    halo.addColorStop(0.2, alpha(p.orb, 0.3 * glow));
    halo.addColorStop(0.5, alpha(p.orb, 0.09 * glow));
    halo.addColorStop(1, alpha(p.orb, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
    ctx.fillStyle = p.orb;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }

  // Three ranges, each nearer and darker than the last
  const layer = (depth, height, spacing, seed, c, extra) =>
    paintRange(ctx, w, {
      base: horizon,
      height: height * s * lerp(1, zoom, depth),
      spacing: spacing * s * lerp(1, zoom, depth),
      pan: pan * depth + (o.panOffset ?? 0) * depth,
      seed,
      c,
      ...extra,
    });
  const far = p["range-far"];
  const mid = p["range-mid"];
  const low = p["sky-low"];
  const lift = o.lift ?? 1;
  layer(0.12, 560 * lift, 430, 3, {
    lit: mix(far, low, 0.35), litLow: mix(far, low, 0.65),
    shade: mix(far, p["sky-mid"], 0.25), shadeLow: mix(far, low, 0.5),
  }, { haze: low, snow: [mix(p["snow-lit"], far, 0.62), mix(p["snow-shade"], far, 0.7)] });
  layer(0.25, 380 * lift, 320, 7, {
    lit: mix(mid, far, 0.5), litLow: mix(mid, low, 0.4),
    shade: mid, shadeLow: mix(mid, low, 0.25),
  }, { haze: mix(low, mid, 0.4) });

  // The chart
  const ch = o.chart;
  if (ch) {
    const lineY = yOf(ch, ch.lineAt);
    const items = ch.peaks.map((k, i) => ({ ...k, i, x: xOf(ch, i), y: yOf(ch, k.value) }));

    const paintLine = (a) => {
      if (!(ch.line > 0)) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.fg;
      ctx.lineWidth = ch.lineWidth;
      ctx.lineCap = "round";
      ctx.setLineDash([ch.lineWidth * 1.6, ch.lineWidth * 4]);
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(w * ch.line, lineY);
      ctx.stroke();
      ctx.restore();
    };
    paintLine(0.8);

    for (const k of items.slice().sort((a, b) => a.y - b.y)) {
      if (k.grow <= 0.001) continue;
      const height = ch.base - k.y;
      const half = Math.min(Math.max(ch.step * 0.82, height * 0.42), height * 0.95);
      const seed = k.seed;
      const y = ch.base - height * k.grow;
      const m = mountain(k.x, y, ch.base + 6, half, seed);
      const blue = {
        lit: p["face-lit"], litLow: p["face-lit-low"],
        shade: p["face-shade"], shadeLow: p["face-shade-low"],
      };
      const red = {
        lit: p["low-lit"], litLow: p["low-lit-base"],
        shade: p["low-shade"], shadeLow: p["low-shade-base"],
      };
      if (k.red > 0) {
        paintRock(ctx, m, red);
        if (k.red < 1) {
          // Blue floods up from the foot of the mountain
          const top = lerp(m.top, m.base, k.red);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(k.x - half * 2, ch.base + 10);
          for (let i = 0; i <= 24; i++)
            ctx.lineTo(
              k.x - half * 2 + (half * 4 * i) / 24,
              top + (i % 2 ? -1 : 1) * height * 0.03,
            );
          ctx.lineTo(k.x + half * 2, ch.base + 10);
          ctx.clip();
          paintRock(ctx, m, blue);
          ctx.restore();
        }
      } else paintRock(ctx, m, blue);
      if (k.snow > 0 && k.value > ch.lineAt)
        paintSnow(ctx, m, snowClip(m, lerp(m.top, lineY, k.snow), seed), {
          snowLit: p["snow-lit"],
          snowShade: p["snow-shade"],
        });
      k.topNow = y;
    }
    paintLine(0.35); // still readable where it crosses the rock

    // Mist at the foot
    const mist = ctx.createLinearGradient(0, ch.base - ch.mist, 0, ch.base);
    mist.addColorStop(0, alpha(p.bg, 0));
    mist.addColorStop(1, p.bg);
    ctx.fillStyle = mist;
    ctx.fillRect(0, ch.base - ch.mist, w, ch.mist);
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, ch.base - 0.5, w, h - ch.base + 1);

    ctx.textAlign = "center";
    for (const k of items) {
      if (!k.text) continue;
      ctx.globalAlpha = k.text;
      ctx.lineJoin = "round";
      ctx.font = `800 ${ch.font}px "Red Hat Display Variable"`;
      ctx.strokeStyle = p["sky-mid"];
      ctx.lineWidth = ch.font * 0.28;
      const cy = (k.topNow ?? k.y) - ch.font * 0.62;
      ctx.strokeText(k.caption, k.x, cy);
      ctx.fillStyle = p.fg;
      ctx.fillText(k.caption, k.x, cy);
      ctx.font = `700 ${ch.font * 0.82}px "Red Hat Display Variable"`;
      ctx.fillStyle = p["fg-2"];
      ctx.fillText(k.label, k.x, ch.base + ch.labelY);
    }
    ctx.globalAlpha = 1;
  } else {
    // Foothills in front, so whatever stands here has ground under it
    const near = o.near ?? 1;
    if (near)
      layer(0.6, 215 * near, 300, 11, {
        lit: p["face-lit-low"], litLow: mix(p["face-lit-low"], p.bg, 0.55),
        shade: p["face-shade-low"], shadeLow: mix(p["face-shade-low"], p.bg, 0.6),
      });
    const mist = ctx.createLinearGradient(0, horizon - 260 * s, 0, horizon);
    mist.addColorStop(0, alpha(p.bg, 0));
    mist.addColorStop(1, alpha(p.bg, o.mist ?? 0.9));
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizon - 260 * s, w, 260 * s);
    if (horizon < h) {
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, horizon - 0.5, w, h - horizon + 1);
    }
  }

  if (o.dim) {
    ctx.fillStyle = alpha(p.bg, o.dim);
    ctx.fillRect(0, 0, w, h);
  }

  // Snowfall
  if (o.flakes > 0) {
    ctx.fillStyle = "#fff";
    for (let i = 0; i < 170; i++) {
      const z = 0.35 + rand(i + 50) * 0.65;
      const x = rand(i + 9) * w * 1.2 - t * 46 * z - pan * z * 0.5 + Math.sin(t * 0.8 + i) * 18;
      const y = rand(i + 19) * h * 1.1 + t * 88 * z;
      ctx.globalAlpha = o.flakes * z * 0.7;
      ctx.beginPath();
      ctx.arc(((x % (w + 40)) + w + 40) % (w + 40) - 20, y % (h * 1.1) - 20, 1.1 + z * 2.3, 0, 7);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}
