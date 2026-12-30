import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import Day, { sunAt } from "./day.jsx";
import Night, { MOON } from "./night.jsx";
import Outro, { DUSK, loadLogo } from "./outro.jsx";
import { DURATION, inOut, ramp } from "./motion.js";

const SUNRISE = 23.75;

/** Reveals the next act in a growing circle of light (or dark). */
function Reveal({ t, at, from, children }) {
  const p = ramp(t, at, at + 1.05, inOut);
  if (p <= 0) return null;
  return (
    <div
      className="absolute inset-0"
      style={{ clipPath: p < 1 ? `circle(${from.r + p * 2150}px at ${from.x}px ${from.y}px)` : undefined }}
    >
      {children}
    </div>
  );
}

function Film({ t }) {
  return (
    <div className="relative overflow-hidden" style={{ width: 1920, height: 1080 }}>
      {t < SUNRISE + 1.1 && <Night t={t} />}
      {t < DUSK + 1.1 && <Reveal t={t} at={SUNRISE} from={MOON}><Day t={t} /></Reveal>}
      <Reveal t={t} at={DUSK} from={sunAt(DUSK)}><Outro t={t} /></Reveal>
    </div>
  );
}

const root = createRoot(document.getElementById("film"));
window.seek = (t) => flushSync(() => root.render(<Film t={t} />));
window.ready = Promise.all([
  loadLogo(),
  ...[400, 500, 600, 700, 800].flatMap((w) => [
    document.fonts.load(`${w} 40px "Red Hat Display Variable"`),
    document.fonts.load(`${w} 40px "Red Hat Text Variable"`),
  ]),
]).then(() => window.seek(0));

// Opened by hand: plays in real time. render.mjs adds ?still and seeks itself.
if (!location.search.includes("still")) {
  const fit = () => (document.body.style.zoom = Math.min(innerWidth / 1920, innerHeight / 1080));
  fit();
  addEventListener("resize", fit);
  window.ready.then(() => {
    const start = performance.now();
    const tick = () => {
      window.seek(((performance.now() - start) / 1000) % DURATION);
      requestAnimationFrame(tick);
    };
    tick();
  });
}
