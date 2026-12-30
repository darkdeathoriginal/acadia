// Act three: night again, and the mountain turns into the A it came from.
import React from "react";
import icon from "../../public/icon-512x512.png";
import { DUSK, sunAt } from "./day.jsx";
import { back, cubicOut, expoOut, lerp, ramp, smooth } from "./motion.js";
import { Block, Words, World } from "./parts.jsx";

let art = null;
/** Lifts the A off its navy square so it can stand in the sky. */
export async function loadLogo() {
  const img = new Image();
  img.src = icon;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, 512, 512);
  const [r0, g0, b0] = d.data;
  for (let i = 0; i < d.data.length; i += 4) {
    const dist = Math.hypot(d.data[i] - r0, d.data[i + 1] - g0, d.data[i + 2] - b0);
    const a = Math.max(0, Math.min(1, (dist - 16) / 42));
    if (a > 0 && a < 1) {
      d.data[i] = Math.max(0, (d.data[i] - r0 * (1 - a)) / a);
      d.data[i + 1] = Math.max(0, (d.data[i + 1] - g0 * (1 - a)) / a);
      d.data[i + 2] = Math.min(255, (d.data[i + 2] - b0 * (1 - a)) / a);
    }
    d.data[i + 3] = a * 255;
  }
  ctx.putImageData(d, 0, 0);
  art = c.toDataURL();
}

// The logo is cut by diagonal strokes of wind; it assembles along them.
const TILT = -0.36;
const SLICES = [[-200, 176], [176, 268], [268, 352], [352, 460], [460, 800]];

/** The peaks come back, leaving a valley for the name to stand in. */
const valley = (t) => ({
  cx: 960, base: 1080, step: 320, plot: 640, mist: 300, line: 0, lineAt: 75,
  peaks: [97, 84, 55, 40, 52, 86, 99].map((value, i) => {
    const at = 44.9 + (3 - Math.abs(i - 3)) * 0.12;
    return { value, seed: 60 + i * 9, red: 0, text: 0, grow: ramp(t, at, at + 1.1, back), snow: ramp(t, at + 0.7, at + 1.8, smooth) };
  }),
});

export default function Outro({ t }) {
  const size = 560;
  return (
    <div className="night absolute inset-0 overflow-hidden bg-bg text-fg">
      <World
        theme="night" t={t} horizon={lerp(1100, 1190, ramp(t, 43.6, 46, cubicOut))} pan={5600 + t * 14} orb={{ ...sunAt(t), r: 46 }}
        flakes={ramp(t, 43.8, 45.5)} lift={0.8} chart={valley(t)}
      />
      <div className="absolute" style={{ left: 960 - size / 2, top: 62, width: size, height: size }}>
        {SLICES.map(([a, b], i) => {
          const p = ramp(t, 44.1 + i * 0.1, 45.1 + i * 0.1, expoOut);
          if (p <= 0) return null;
          const side = i % 2 ? 1 : -1;
          const y = (v, x) => v + (x - 256) * TILT;
          const s = size / 512;
          const pts = [[-200, y(a, -200)], [712, y(a, 712)], [712, y(b, 712) + 0.8], [-200, y(b, -200) + 0.8]]
            .map(([px, py]) => `${px * s}px ${py * s}px`).join(",");
          const d = (1 - p) * 760 * side;
          return (
            <img key={i} src={art} alt="" className="absolute left-0 top-0" style={{ width: size, height: size, maxWidth: "none", clipPath: `polygon(${pts})`, opacity: Math.min(1, p * 1.3), transform: `translate(${d}px, ${d * TILT}px)` }} />
          );
        })}
      </div>
      <Words t={t} at={45} x={960} y={578} size={190} align="center">Acadia</Words>
      <Words t={t} at={46} x={960} y={792} size={62} weight={600} tracking={-0.015} align="center">Know where you stand.</Words>
      {t > 46.8 && (
        <Block t={t} at={46.9} x={0} y={896} from={30} style={{ width: 1920, textAlign: "center" }}>
          <p className="font-display font-bold text-accent" style={{ fontSize: 46, lineHeight: 1.2, letterSpacing: "-0.01em" }}>acadia.works</p>
          <p className="text-fg-2" style={{ fontSize: 27, lineHeight: 1.3, marginTop: 10 }}>An open source student project. Not affiliated with SRMIST.</p>
        </Block>
      )}
    </div>
  );
}
export { DUSK };
