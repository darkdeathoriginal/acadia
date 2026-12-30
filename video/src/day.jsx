// Act two: the next day. The sun crosses the sky while the camera walks on.
import React from "react";
import { ChevronDown, ChevronLeft, ChevronRight, MapPin, FlaskConical } from "lucide-react";
import { duration } from "../../lib/day";
import Card, { Chip } from "../../components/ui/Card";
import { IconButton } from "../../components/ui/Button";
import Ring from "../../components/ui/Ring";
import { events, grades, marks, today, week } from "./data.js";
import { back, clamp, cubicOut, expoOut, hit, inOut, lerp, linear, ramp, smooth, steps } from "./motion.js";
import { MOON, Dock } from "./night.jsx";
import { Block, Pass, Tap, Words, World } from "./parts.jsx";

export const CUTS = [28, 32, 36, 40];
export const DUSK = 43.6;
export const sunAt = (t) => {
  const p = clamp((t - 24.2) / (DUSK - 24.2));
  return { x: lerp(MOON.x, 1730, p), y: lerp(175, 84, p) - Math.sin(p * Math.PI) * 150, r: lerp(46, 58, Math.sin(p * Math.PI)) };
};

export default function Day({ t }) {
  const pan = 900 + (t - 24) * 55 + CUTS.reduce((n, c) => n + 950 * ramp(t, c - 0.5, c + 0.7, inOut), 0);
  const nav = steps(t, [[0, 0], [27.75, 2], [31.75, 3], [35.75, 4]], 0.55, back);
  const dock = ramp(t, 24.5, 25.3, expoOut);
  return (
    <div className="day absolute inset-0 overflow-hidden bg-bg text-fg">
      <World theme="day" t={t} pan={pan} horizon={1100} orb={sunAt(t)} mist={0.95} />
      <Pass t={t} from={23} to={28}><Today t={t} /></Pass>
      <Pass t={t} from={28} to={32}><Marks t={t} /></Pass>
      <Pass t={t} from={32} to={36}><Week t={t} /></Pass>
      <Pass t={t} from={36} to={40}><Cgpa t={t} /></Pass>
      <Pass t={t} from={40} to={60}><Planner t={t} /></Pass>
      <div className="absolute left-0 top-0" style={{ width: 448, transform: `translate(${960 - 224 * 1.4}px, ${955 + (1 - dock) * 200}px) scale(1.4)`, transformOrigin: "0 0" }}>
        <Dock active={nav} className="relative" />
      </div>
    </div>
  );
}

function Today({ t }) {
  // Two classes go by, minute by minute
  const now = Math.floor(steps(t, [[0, 500]], 1) + ramp(t, 24.9, 26.1, smooth) * 80 + ramp(t, 26.1, 26.5, linear) * 5 + ramp(t, 26.5, 28.2, linear) * 26);
  const flip = ramp(t, 26.05, 26.6, inOut);
  return (
    <>
      <Words t={t} at={24.35} x={132} y={330} size={190}>Good</Words>
      <Words t={t} at={24.5} x={132} y={512} size={190}>morning</Words>
      <Block t={t} at={24.8} x={142} y={738}>
        <p className="whitespace-nowrap font-medium text-fg-2" style={{ fontSize: 46 }}>Day order 3. Four classes.</p>
      </Block>
      <Block t={t} at={24.45} x={1020} y={120} from={140}>
        <div className="relative" style={{ width: 385, height: 390, transform: "scale(2)", transformOrigin: "0 0" }}>
          <div className="absolute inset-x-0" style={{ opacity: 1 - ramp(t, 26.1, 26.32), transform: `translateX(${-flip * 130}px)` }}>
            <Focus slot={today[0]} now={Math.min(now, 580)} />
          </div>
          <div className="absolute inset-x-0" style={{ opacity: ramp(t, 26.22, 26.45), transform: `translateX(${(1 - flip) * 260}px)` }}>
            <Focus slot={today[1]} now={Math.max(585, now)} />
          </div>
          <div className="absolute inset-x-0" style={{ top: 250 }}>
            <Card>
              <ol className="divide-y divide-line/60 px-5">
                {[flip < 0.5 ? today[1] : today[2], flip < 0.5 ? today[2] : today[3]].map((slot, i) => (
                  <li key={i} className="flex gap-4 py-3.5" style={{ opacity: Math.abs(flip - 0.5) * 2 }}>
                    <span className="w-12 shrink-0 font-display font-bold">{slot.time.split(" - ")[0]}</span>
                    <span>
                      <span className="block font-display font-bold">{slot.title}</span>
                      <Place slot={slot} />
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </Block>
    </>
  );
}

const Place = ({ slot }) => (
  <span className="mt-1 flex items-center gap-1 text-small font-medium text-fg-2">
    <MapPin size={15} /> {slot.room}
    {slot.type === "Lab" && <><FlaskConical size={15} className="ml-2" /> Lab</>}
  </span>
);

function Focus({ slot, now }) {
  const p = clamp((now - slot.start) / (slot.end - slot.start));
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <Chip tone="accent">Happening now</Chip>
        <span className="text-small font-medium text-fg-2">Day order 3</span>
      </div>
      <h2 className="mt-3 font-display text-title">{slot.title}</h2>
      <Place slot={slot} />
      <div className="mt-4 flex items-end justify-between">
        <p className="font-display text-[2.5rem] font-extrabold leading-none tracking-tight">{duration(slot.end - now)}</p>
        <p className="font-medium text-fg-2">left, ends {slot.time.split(" - ")[1]}</p>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-well">
        <div className="h-full rounded-full bg-accent" style={{ width: `${p * 100}%` }} />
      </div>
    </Card>
  );
}

function Marks({ t }) {
  const widen = ramp(t, 28.75, 29.6, inOut);
  const total = marks.tests.reduce((n, e) => n + e.total, 0);
  const fill = (i) => ramp(t, 29.5 + i * 0.25, 30.2 + i * 0.25, cubicOut);
  const got = marks.tests.reduce((n, e, i) => n + e.mark * fill(i), 0);
  return (
    <>
      <Words t={t} at={27.9} x={134} y={96} size={132}>Marks, drawn to scale.</Words>
      <Block t={t} at={27.6} x={140} y={290} from={0}>
        <Card className="relative" style={{ width: 1640, height: 600, borderRadius: 52, padding: 64 }}>
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display font-extrabold" style={{ fontSize: 54, letterSpacing: "-0.02em", lineHeight: 1.2 }}>{marks.title}</h2>
              <p className="text-fg-3" style={{ fontSize: 34, marginTop: 10, lineHeight: 1.3 }}>{marks.code} · {marks.credit} credits</p>
            </div>
            <p className="whitespace-nowrap font-display font-extrabold" style={{ fontSize: 150, lineHeight: 0.95, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
              {got.toFixed(1)}
              <span className="font-bold text-fg-3" style={{ fontSize: 60, letterSpacing: 0 }}> / {total}</span>
            </p>
          </div>
          <div className="absolute flex" style={{ left: 64, right: 64, bottom: 64, gap: 20 }}>
            {marks.tests.map((e, i) => (
              <div key={e.name} style={{ flexGrow: lerp(11.25, e.total, widen), flexBasis: 0, minWidth: 0 }}>
                <div className="overflow-hidden rounded-full bg-well" style={{ height: 116 }}>
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(e.mark / e.total) * 100 * fill(i)}%` }} />
                </div>
                <p className="text-fg-3" style={{ fontSize: 34, marginTop: 20, lineHeight: 1.3 }}>{e.name}</p>
                <p className="whitespace-nowrap font-display font-extrabold" style={{ fontSize: 54, lineHeight: 1.15, letterSpacing: "-0.02em" }}>
                  {Number((e.mark * fill(i)).toFixed(1))}
                  <span className="font-bold text-fg-3" style={{ fontSize: 32 }}> / {e.total}</span>
                </p>
              </div>
            ))}
          </div>
        </Card>
      </Block>
    </>
  );
}

const HOUR = 78;
function Week({ t }) {
  const y = (m) => ((m - 480) / 60) * HOUR;
  const live = ramp(t, 34.25, 34.6, back);
  return (
    <>
      <Words t={t} at={31.9} x={134} y={70} size={120}>Your week, by day order.</Words>
      <div className="absolute grid grid-cols-5" style={{ left: 140, width: 1640, top: 242, gap: 20 }}>
        {week.map((slots, d) => {
          const p = ramp(t, 31.85 + d * 0.08, 32.5 + d * 0.08, expoOut);
          const isToday = d === 2;
          return (
            <div key={d}>
              <div
                className="relative overflow-hidden rounded-full bg-card text-center font-display font-bold shadow-card"
                style={{ fontSize: 28, padding: "13px 0", opacity: p, transform: `translateY(${(1 - p) * -60}px)` }}
              >
                {isToday && <span className="absolute inset-0 rounded-full bg-accent" style={{ opacity: clamp(live) }} />}
                <span className={`relative ${isToday && live > 0.5 ? "text-on-accent" : "text-fg-2"}`}>
                  Day order {d + 1}{isToday && live > 0.5 && ", today"}
                </span>
              </div>
              <div className="relative" style={{ height: HOUR * 7.3, marginTop: 20 }}>
                {slots.map((s, i) => {
                  const at = 32.5 + d * 0.125 + i * 0.25;
                  const q = ramp(t, at, at + 0.55, back);
                  if (t < at) return null;
                  const now = isToday && i === 1 ? clamp(live) : 0;
                  const fade = isToday ? 1 : 1 - 0.3 * clamp(live);
                  return (
                    <div
                      key={i}
                      className={`absolute inset-x-0 overflow-hidden ${now > 0.5 ? "text-on-accent shadow-float" : ""}`}
                      style={{
                        top: y(s.start), height: y(s.end) - y(s.start) - 6, borderRadius: 22, padding: "12px 20px",
                        background: now > 0.5 ? `rgb(var(--${s.hue}))` : `var(--${s.hue}-tint)`,
                        opacity: clamp(q * 2) * fade,
                        transform: `translateY(${(1 - q) * -90}px) scale(${1 + now * 0.05 * live})`,
                      }}
                    >
                      <p className="truncate font-display font-bold" style={{ fontSize: 27, lineHeight: 1.25 }}>{s.title}</p>
                      {s.end - s.start > 60 && <p className="font-medium text-fg-2" style={{ fontSize: 24, marginTop: 4 }}>{s.room}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export const RETRY = [38, 38.25, 38.5]; // B+ to A, A+, O
function Cgpa({ t }) {
  const LADDER = [["B+", 7], ["A", 8], ["A+", 9], ["O", 10]];
  const tries = RETRY.filter((s) => t >= s).length;
  const rows = grades.map((g, i) => (i === 2 ? [...LADDER[tries], g[2]] : g));
  const at = (i) => 36.45 + i * 0.25;
  // The ring follows the same sum the calculator does, eased between steps
  const score = (list) => {
    const credits = list.reduce((n, r) => n + r[2], 0);
    return credits ? list.reduce((n, r) => n + r[1] * r[2], 0) / credits : 0;
  };
  const base = grades.map((g) => g);
  const keys = [[0, 0]];
  base.forEach((_, i) => keys.push([at(i) + 0.05, score(base.slice(0, i + 1))]));
  RETRY.forEach((s, i) => keys.push([s, score(base.map((g, k) => (k === 2 ? [...LADDER[i + 1], g[2]] : g)))]));
  const value = steps(t, keys, 0.45);
  const counted = base.filter((_, i) => t >= at(i)).length;
  const credits = base.slice(0, counted).reduce((n, r) => n + r[2], 0);
  return (
    <>
      <Words t={t} at={35.9} x={134} y={96} size={132}>Try a grade. Watch it move.</Words>
      <Block t={t} at={35.6} x={140} y={290} from={0}>
        <Card className="flex flex-col items-center justify-center" style={{ width: 660, height: 610, borderRadius: 52 }}>
          <Ring value={value * 10} size={430} stroke={44}>
            <span style={{ fontSize: 124, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{value ? value.toFixed(2) : "–"}</span>
          </Ring>
          <p className="font-medium text-fg-2" style={{ fontSize: 36, marginTop: 26 }}>{counted} courses, {credits} credits</p>
        </Card>
      </Block>
      <div className="absolute" style={{ left: 832, top: 290, width: 948 }}>
        {rows.map((r, i) => {
          const p = ramp(t, 35.75 + i * 0.07, 36.45 + i * 0.07, expoOut);
          const set = t >= at(i);
          const bump = Math.max(hit(t, at(i), 0.3), ...(i === 2 ? RETRY.map((s) => hit(t, s, 0.3)) : [0]));
          const focus = i === 2 ? ramp(t, 37.7, 37.95) : 0;
          return (
            <div key={i} style={{ opacity: p, transform: `translateX(${(1 - p) * 160}px)`, marginBottom: 15 }}>
              <Card className="relative flex items-center" style={{ height: 110, borderRadius: 36, padding: "0 18px 0 40px", gap: 22, boxShadow: focus ? `inset 0 0 0 ${5 * focus}px rgb(var(--accent)), var(--shadow-card)` : undefined }}>
                <span className="font-display font-bold text-fg-3" style={{ fontSize: 36, width: 44 }}>{i + 1}</span>
                <Box set={set} bump={bump}>{set ? r[0] : "Grade"}</Box>
                <Box set={set} bump={0}>{set ? `${r[2]} credits` : "Credits"}</Box>
              </Card>
              {i === 2 && RETRY.map((s) => <Tap key={s} t={t} at={s} x={300} y={55 + 0} size={100} />)}
            </div>
          );
        })}
      </div>
    </>
  );
}
const Box = ({ children, set, bump }) => (
  <span className={`flex grow basis-0 items-center justify-between bg-well font-display font-bold ${set ? "text-fg" : "text-fg-3"}`} style={{ height: 76, borderRadius: 24, padding: "0 26px", fontSize: 38 }}>
    <span style={{ display: "inline-block", transform: `scale(${1 + bump * 0.35})`, transformOrigin: "0 50%" }}>{children}</span>
    <ChevronDown size={32} className="text-fg-3" />
  </span>
);

export const PICKS = [[41.1, 15], [41.75, 16], [42.4, 26]];
function Planner({ t }) {
  const lead = 3; // 1 January 2026 is a Thursday
  let order = 0;
  const days = Array.from({ length: 31 }, (_, i) => {
    const weekend = (i + lead) % 7 > 4;
    const off = weekend || events[i + 1];
    if (!off) order = (order % 5) + 1;
    return { n: i + 1, order: off ? 0 : order, event: events[i + 1], col: (i + lead) % 7, row: Math.floor((i + lead) / 7) };
  });
  const cell = 104;
  const pick = PICKS.filter(([s]) => t >= s).length;
  const picked = PICKS[Math.max(0, pick - 1)][1];
  const pos = (n) => days[n - 1];
  const px = steps(t, [[0, pos(15).col], ...PICKS.map(([s, n]) => [s, pos(n).col])], 0.4, expoOut);
  const py = steps(t, [[0, pos(15).row], ...PICKS.map(([s, n]) => [s, pos(n).row])], 0.4, expoOut);
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <>
      <Block t={t} at={39.6} x={140} y={112} from={0}>
        <Card style={{ width: 836, height: 772, borderRadius: 52, padding: "38px 54px" }}>
          <div className="flex items-center justify-between" style={{ height: 76 }}>
            <span style={{ transform: "scale(1.6)" }}><IconButton label="Previous"><ChevronLeft size={20} /></IconButton></span>
            <h2 className="font-display font-extrabold" style={{ fontSize: 44, letterSpacing: "-0.02em" }}>January 2026</h2>
            <span style={{ transform: "scale(1.6)" }}><IconButton label="Next"><ChevronRight size={20} /></IconButton></span>
          </div>
          <div className="grid grid-cols-7 text-center text-fg-3" style={{ fontSize: 27, margin: "26px 0 10px" }}>
            {names.map((d) => <span key={d}>{d}</span>)}
          </div>
          <div className="relative">
            {days.map((d) => {
              const at = 40.15 + (d.col + d.row) * 0.055;
              const p = ramp(t, at, at + 0.5, back);
              return (
                <div
                  key={d.n}
                  className={`absolute flex flex-col items-center justify-center font-display ${d.order ? "bg-well/70 text-fg" : "text-fg-3"}`}
                  style={{ left: d.col * cell, top: d.row * 109, width: cell - 8, height: 101, borderRadius: 26, opacity: clamp(p * 2), transform: `scale(${0.4 + 0.6 * p})` }}
                >
                  <span className="font-bold" style={{ fontSize: 33, lineHeight: 1.15 }}>{d.n}</span>
                  <span className="font-semibold text-fg-3" style={{ fontSize: 22, lineHeight: 1.2 }}>{d.order ? `D${d.order}` : "\u00a0"}</span>
                  {d.event && <span className="absolute rounded-full bg-sun" style={{ right: 12, top: 12, width: 14, height: 14, transform: `scale(${ramp(t, at + 0.4, at + 0.7, back)})` }} />}
                </div>
              );
            })}
            {pick > 0 && (
              <span className="absolute" style={{ left: px * cell, top: py * 109, width: cell - 8, height: 101, borderRadius: 26, boxShadow: "inset 0 0 0 5px rgb(var(--accent))", opacity: ramp(t, 41.1, 41.25) }} />
            )}
          </div>
        </Card>
      </Block>
      <Words t={t} at={39.95} x={1056} y={148} size={100}>Every holiday,</Words>
      <Words t={t} at={40.1} x={1056} y={256} size={100}>already marked.</Words>
      <div className="absolute" style={{ left: 1060, top: 446, width: 720 }}>
        {PICKS.map(([s, n], i) => {
          const p = ramp(t, s, s + 0.55, expoOut);
          if (t < s) return null;
          return (
            <Card key={n} className="flex items-center" style={{ height: 128, borderRadius: 40, marginBottom: 18, padding: "0 40px", gap: 34, opacity: p, transform: `translateX(${(1 - p) * 120}px)` }}>
              <span className="text-center font-display" style={{ width: 62 }}>
                <span className="block font-extrabold" style={{ fontSize: 46, lineHeight: 1.05 }}>{n}</span>
                <span className="block font-semibold text-fg-3" style={{ fontSize: 24 }}>{names[pos(n).col]}</span>
              </span>
              <span className="font-display font-bold" style={{ fontSize: 42 }}>{events[n]}</span>
            </Card>
          );
        })}
      </div>
    </>
  );
}
