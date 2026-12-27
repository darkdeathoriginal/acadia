import { acronym } from "./attendance";
import { toDays } from "./day";
import { peak, range, snowline, stars } from "./ridge";

const W = 1920;
const H = 1200;
const PAD = 64;
const TOP = 236; // where the panel starts
const TIMES = 104; // width of the time column

const night = {
  sky: ["#0A0F3A", "#22348C", "#5B8BE0"],
  orb: "#DFF3FF",
  stars: true,
  far: "#3D62BD",
  lit: "#58B4F2",
  shade: "#1D439C",
  snow: ["#F7FCFF", "#A9CDF5"],
  panel: "#0C1238",
  head: "#1D2559",
  rule: "#222C66",
  text: "#F4F8FF",
  muted: "#B9C5EA",
  tints: ["#143A78", "#0E4A4C", "#342A75", "#552353", "#0D4668", "#553F17"],
};

const morning: typeof night = {
  sky: ["#A9D5FB", "#CDE8FD", "#FDF1E2"],
  orb: "#FFF6D8",
  stars: false,
  far: "#B4D2F1",
  lit: "#5FB0EE",
  shade: "#2766C4",
  snow: ["#FFFFFF", "#C6DEF6"],
  panel: "#FFFFFF",
  head: "#E1EBF7",
  rule: "#DCE7F3",
  text: "#0B1138",
  muted: "#424C79",
  tints: ["#CFE4FF", "#C8F1E1", "#E4DAFF", "#FFD9EA", "#C9F0F6", "#FFE9AF"],
};

export const imageThemes = { night, morning };

/** The week as a shareable picture, in the same style as the app. */
export function drawTimetable(data, section: string, theme: typeof night) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const family =
    getComputedStyle(document.documentElement).getPropertyValue(
      "--font-display",
    ) || "sans-serif";
  const font = (weight: number, size: number) =>
    (ctx.font = `${weight} ${size}px ${family}`);

  const box = (x, y, w, h, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.45);
  theme.sky.forEach((c, i) => sky.addColorStop(i / 2, c));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  if (theme.stars) {
    ctx.fillStyle = "#FFFFFF";
    for (const s of stars(W, 220, 90)) {
      ctx.globalAlpha = s.o;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = theme.orb;
  ctx.beginPath();
  ctx.arc(W - 170, 96, 38, 0, Math.PI * 2);
  ctx.fill();

  // Mountains behind the panel
  const base = 420;
  ctx.fillStyle = theme.far;
  ctx.globalAlpha = 0.6;
  ctx.fill(new Path2D(range(W, base, 300, 240, 21)));
  ctx.globalAlpha = 1;
  [
    [820, 130, 230],
    [1130, 92, 270],
    [1450, 150, 220],
    [1740, 176, 200],
  ].forEach(([x, top, half], i) => {
    const p = peak(x, top, base, half, i * 13 + 5);
    ctx.fillStyle = theme.lit;
    ctx.fill(new Path2D(p.lit));
    ctx.fillStyle = theme.shade;
    ctx.fill(new Path2D(p.shade));
    ctx.save();
    ctx.clip(new Path2D(snowline(x, top, top + 62, half, i + 3)));
    ctx.fillStyle = theme.snow[0];
    ctx.fill(new Path2D(p.lit));
    ctx.fillStyle = theme.snow[1];
    ctx.fill(new Path2D(p.shade));
    ctx.restore();
  });

  // Heading
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = theme.text;
  font(800, 84);
  ctx.fillText("Timetable", PAD, 138);
  if (section) {
    font(600, 34);
    ctx.fillText(`Section ${section}`, PAD + 4, 190);
  }

  // Panel
  box(0, TOP, W, H, 56, theme.panel);
  const days = toDays(data);
  const all = days.flat();
  if (all.length === 0) return canvas;

  const codes = [...new Set(all.map((s) => s.code))].sort();
  const first = Math.floor(Math.min(...all.map((s) => s.start)) / 60);
  const last = Math.ceil(Math.max(...all.map((s) => s.end)) / 60);
  const gridTop = TOP + 112;
  const hour = (H - 40 - gridTop) / (last - first);
  const y = (minutes: number) => gridTop + (minutes / 60 - first) * hour;
  const colW = (W - PAD * 2 - TIMES) / 5;
  const colX = (i: number) => PAD + TIMES + i * colW;

  ctx.textBaseline = "middle";
  for (let h = first; h < last; h++) {
    ctx.fillStyle = theme.rule;
    ctx.fillRect(PAD + TIMES, y(h * 60), W - PAD * 2 - TIMES, 2);
    ctx.fillStyle = theme.muted;
    ctx.textAlign = "right";
    font(600, 24);
    ctx.fillText(`${((h - 1) % 12) + 1}:00`, PAD + TIMES - 22, y(h * 60) + 1);
  }

  days.slice(0, 5).forEach((slots, i) => {
    box(colX(i) + 6, TOP + 28, colW - 12, 56, 28, theme.head);
    ctx.fillStyle = theme.text;
    ctx.textAlign = "center";
    font(700, 26);
    ctx.fillText(`Day order ${i + 1}`, colX(i) + colW / 2, TOP + 57);

    ctx.textAlign = "left";
    for (const slot of slots) {
      const top = y(slot.start) + 3;
      const height = y(slot.end) - y(slot.start) - 6;
      const x = colX(i) + 6;
      const tint = theme.tints[codes.indexOf(slot.code) % theme.tints.length];
      box(x, top, colW - 12, height, 18, tint);

      // Full title if it fits on one line, otherwise its initials
      ctx.fillStyle = theme.text;
      font(700, 27);
      const room = colW - 12 - 40;
      const title =
        ctx.measureText(slot.title).width <= room
          ? slot.title
          : acronym(slot.title);
      const middle = top + height / 2;
      const note = [slot.room, slot.type === "Lab" && "Lab"]
        .filter(Boolean)
        .join(" · ");
      ctx.fillText(title, x + 20, note ? middle - 15 : middle);
      ctx.fillStyle = theme.muted;
      font(600, 22);
      ctx.fillText(note, x + 20, middle + 17);
    }
  });
  return canvas;
}
