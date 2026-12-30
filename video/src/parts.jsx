import React, { useLayoutEffect, useRef } from "react";
import { drawWorld } from "./world.js";
import { cubicIn, expoIn, expoOut, H, ramp, W } from "./motion.js";

const palettes = {};
/** Reads the app's own tokens, so the film follows app/globals.css. */
export function palette(theme) {
  if (palettes[theme]) return palettes[theme];
  const el = document.createElement("i");
  el.className = theme;
  document.body.append(el);
  const style = getComputedStyle(el);
  const get = (n) => style.getPropertyValue(`--${n}`).trim();
  const out = {};
  for (const n of ["bg", "card", "well", "fg", "fg-2", "accent", "sun", "glow"])
    out[n] = `rgb(${get(n).split(/\s+/).join(",")})`;
  for (const n of [
    "sky-top", "sky-mid", "sky-low", "orb", "star", "range-far", "range-mid",
    "face-lit", "face-lit-low", "face-shade", "face-shade-low", "snow-lit",
    "snow-shade", "low-lit", "low-lit-base", "low-shade", "low-shade-base",
  ])
    out[n] = get(n);
  el.remove();
  return (palettes[theme] = out);
}

export function World({ w = W, h = H, theme, style, res = 1, ...opts }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = ref.current.getContext("2d");
    drawWorld(ctx, ref.current.width, ref.current.height, {
      pal: palette(theme),
      ...opts,
    });
  });
  return (
    <canvas
      ref={ref}
      width={Math.max(1, Math.round(w * res))}
      height={Math.max(1, Math.round(h * res))}
      style={{ position: "absolute", left: 0, top: 0, width: w, height: h, ...style }}
    />
  );
}

/** A line of display type. Words rise out of a mask, then leave the same way. */
export function Words({
  t, at, out = 1e6, x, y, size, children, color, gap = 0.06, weight = 800,
  align = "left", tracking = -0.035,
}) {
  if (t < at - 0.02 || t > out + 0.05) return null;
  const words = String(children).split(" ");
  return (
    <div
      className="absolute whitespace-nowrap font-display"
      style={{
        left: x, top: y, fontSize: size, lineHeight: 1.12, fontWeight: weight,
        letterSpacing: `${tracking}em`, color,
        transform: align === "center" ? "translateX(-50%)" : undefined,
      }}
    >
      {words.map((word, i) => {
        const inn = ramp(t, at + i * gap, at + i * gap + 0.75, expoOut);
        const off = ramp(t, out - 0.38 + i * 0.02, out - 0.04, expoIn);
        return (
          <span
            key={i}
            className="inline-block overflow-hidden align-top"
            style={{ padding: "0 0.06em 0.14em", margin: "0 -0.06em -0.14em", marginRight: i < words.length - 1 ? "0.19em" : "-0.06em" }}
          >
            <span
              className="inline-block"
              style={{ transform: `translateY(${(1 - inn) * 118 - off * 118}%)` }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
}

/** Slides and fades one block; used for UI pieces rather than type. */
export function Block({ t, at, out = 1e6, x = 0, y = 0, from = 60, scale = 1, origin = "0 0", children, style }) {
  if (t < at || t > out) return null;
  const p = ramp(t, at, at + 0.7, expoOut);
  const q = ramp(t, out - 0.3, out, cubicIn);
  return (
    <div
      className="absolute"
      style={{
        left: x, top: y, opacity: Math.min(1, p * 1.4) * (1 - q),
        transform: `translateY(${(1 - p) * from - q * 40}px) scale(${scale})`,
        transformOrigin: origin, ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Whole scene sliding past, as if the camera had moved on. */
export function Pass({ t, from, to, children, depth = 1 }) {
  if (t < from - 0.12 || t > to + 0.05) return null;
  const inn = ramp(t, from - 0.12, from + 0.83, expoOut);
  const off = ramp(t, to - 0.42, to, expoIn);
  return (
    <div
      className="absolute inset-0"
      style={{ transform: `translateX(${((1 - inn) * W - off * W) * depth}px)` }}
    >
      {children}
    </div>
  );
}

export function Tap({ t, at, x, y, size = 90 }) {
  const p = ramp(t, at - 0.22, at, cubicIn);
  const q = ramp(t, at, at + 0.45);
  if (t < at - 0.22 || q >= 1) return null;
  return (
    <span
      className="absolute rounded-full"
      style={{
        left: x - size / 2, top: y - size / 2, width: size, height: size,
        background: "rgb(var(--fg) / 0.28)", border: "3px solid rgb(var(--fg) / 0.7)",
        opacity: p * (1 - q), transform: `scale(${1.5 - 0.6 * p + q * 0.9})`,
      }}
    />
  );
}
