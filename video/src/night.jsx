// Act one: one unbroken shot from the question to the answer.
import React from "react";
import { Minus, Plus, X } from "lucide-react";
import { acronym, advice, facultyName, floorPercent, marginFor, standing } from "../../lib/attendance";
import { mainNav } from "../../lib/nav";
import SubjectCard, { tones } from "../../components/SubjectCard";
import { IconButton } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Card";
import Ring from "../../components/ui/Ring";
import Segmented from "../../components/ui/Segmented";
import { subjects } from "./data.js";
import { back, clamp, cubicIn, cubicOut, expoOut, H, hit, inOut, lerp, mixObj, ramp, smooth, steps, W, window01 } from "./motion.js";
import { Block, Tap, Words, World } from "./parts.jsx";
import { yOf } from "./world.js";

export const CLASSES = [14, 14.5, 15, 15.5, 15.75, 16]; // OS classes attended
export const SKIPS = [20.6, 21.25, 21.75, 22.25]; // taps on "+"
const RISE = [8.25, 8.75, 9.25, 8.5, 8];
export const MOON = { x: 290, y: 175, r: 46 };
const DOT = { x: 1315, y: 640, r: 22 }; // where the question mark's dot sits

const FULL = { cx: 960, base: 1000, step: 330, plot: 640, mist: 190, font: 46, labelY: 44, lineWidth: 3.5 };
const PHONE = { cx: 195, base: 396, step: 72.4, plot: 230, mist: 70, font: 14, labelY: 24, lineWidth: 1.25 };
const FOCUS_ZOOM = 1.95;

export function phoneRect(t) {
  const push = ramp(t, 19.35, 20.5, inOut);
  const drift = (t - 18) * 4;
  return {
    x: lerp(1200, 1045, push),
    y: lerp(96, -652, push) - drift * (1 - push),
    s: lerp(1.3, 1.98, push),
  };
}

export default function Night({ t }) {
  const tilt = 1 - ramp(t, 3.5, 5.3, inOut);
  const focus = ramp(t, 11.9, 13.2, inOut) * (1 - ramp(t, 16.9, 18.1, inOut));
  const morph = ramp(t, 17.1, 18.5, inOut);
  const phone = phoneRect(t);

  // Operating Systems, class by class
  const attended = CLASSES.filter((c) => t >= c).length;
  const osShown = steps(t, [[0, pct(27, 38)], ...CLASSES.map((c, i) => [c, pct(28 + i, 39 + i)])], 0.4, back);
  const os = { present: 27 + attended, conducted: 38 + attended };
  const osMargin = marginFor(os.present, os.conducted);
  const healed = ramp(t, 16, 16.9, smooth);

  const values = subjects.map((e, i) => (i === 2 ? osShown : pct(e.present, e.conducted)));
  const peaks = subjects.map((e, i) => {
    const up = ramp(t, RISE[i], RISE[i] + 0.95, back);
    const aside = i === 2 ? 0 : ramp(t, 11.9 + Math.abs(i - 2) * 0.05, 12.8, inOut) * (1 - ramp(t, 16.9, 18, inOut));
    const count = ramp(t, RISE[i], RISE[i] + 0.8, cubicOut);
    return {
      value: values[i],
      grow: up * (1 - aside),
      snow: ramp(t, 9.8 + i * 0.12, 11.1 + i * 0.12, smooth),
      red: i === 2 ? 1 - healed : 0,
      seed: e.seed,
      label: acronym(e.title),
      caption: String(Math.floor(values[i] * count + 1e-6)),
      text: ramp(t, RISE[i] + 0.1, RISE[i] + 0.4) * (1 - ramp(t, 11.8, 12.1)) + ramp(t, 18, 18.4),
    };
  });

  // Chart in full frame, with the camera applied
  const z = lerp(1, FOCUS_ZOOM, focus);
  const drift = (t - 8) * 0.0025 * clamp(t - 8);
  const zz = z * (1 + clamp(drift, 0, 0.03));
  const eye = { x: 960, y: lerp(560, 640, focus) };
  const to = { x: lerp(960, 1370, focus), y: lerp(560, 295, focus) };
  const full = {
    ...FULL,
    cx: (FULL.cx - eye.x) * zz + to.x,
    base: (FULL.base - eye.y) * zz + to.y + tilt * 900,
    step: FULL.step * zz,
    plot: FULL.plot * zz,
    mist: FULL.mist * zz,
  };
  const small = Object.fromEntries(Object.entries(PHONE).map(([k, v]) => [k, v * phone.s]));
  const frame = {
    x: lerp(0, phone.x, morph), y: lerp(0, phone.y, morph),
    w: lerp(W, 390 * phone.s, morph), h: lerp(H, 430 * phone.s, morph),
    r: lerp(0, 54 * phone.s, Math.min(1, morph * 2)),
    b: 54 * phone.s * Math.sin(morph * Math.PI),
  };
  const line = ramp(t, 4.7, 6.4, inOut);
  const chart = {
    ...mixObj(full, small, morph),
    peaks, lineAt: 75, line,
  };
  const lineY = yOf(chart, 75);

  const toSky = ramp(t, 3.4, 5.2, inOut);
  const orbNight = mixObj(DOT, { x: 1650, y: 170, r: 46 }, toSky);
  const orb = mixObj(
    { ...orbNight, x: orbNight.x + focus * 130, y: orbNight.y - focus * 72 },
    { x: phone.s * 334, y: phone.s * 73, r: phone.s * 21 },
    morph,
  );
  const orbIn = ramp(t, 0.95, 1.6, back);

  const ranges = {
    horizon: lerp(1010 + tilt * 330 + focus * 210, 396 * phone.s, morph),
    scale: lerp(1, 0.42 * phone.s, morph),
    pan: -3000 + t * 9 + focus * 260,
    zoom: lerp(1, 1.5, focus),
    lift: 1,
  };

  return (
    <div className="night absolute inset-0 isolate overflow-hidden bg-bg text-fg">
      {/* Behind the phone */}
      {t > 17 && (
        <World
          theme="night" t={t} horizon={1190} pan={1420 + t * 9} dim={0.3} near={1}
          orb={{ ...MOON, glow: ramp(t, 17.6, 18.6) }}
        />
      )}

      {t > 17.1 && <PhoneBody t={t} rect={phone} show={ramp(t, 18, 18.4)} />}

      <div
        className="absolute overflow-hidden"
        style={{
          left: frame.x, top: frame.y, width: frame.w, height: frame.h,
          borderRadius: `${frame.r}px ${frame.r}px ${frame.b}px ${frame.b}px`,
        }}
      >
        <World
          w={frame.w} h={frame.h} theme="night" t={t} chart={chart}
          {...ranges} skyShift={tilt * 60}
          orb={{ ...orb, r: Math.max(0.01, orb.r * orbIn), glow: orbIn }}
          flakes={window01(t, 9.6, 18, 1, 1) * (1 - focus * 0.5)}
        />
      </div>

      {/* 1. The question every student asks */}
      <Words t={t} at={0.12} out={3.75} x={132} y={196} size={252}>Can I skip</Words>
      <div style={{ clipPath: `inset(0 0 ${lerp(H - 613, 0, ramp(t, 3.3, 3.4))}px 0)` }} className="absolute inset-0">
        <Words t={t} at={0.55} out={3.8} x={132} y={428} size={252}>{"tomorrow?"}</Words>
      </div>
      <div style={{ clipPath: `polygon(0 0, 1256px 0, 1256px ${H}px, 0 ${H}px)` }} className="absolute inset-0">
        <Words t={t} at={0.55} out={3.8} x={132} y={428} size={252}>{"tomorrow?"}</Words>
      </div>

      {/* 2. The line */}
      <Words t={t} at={3.95} out={7.95} x={136} y={128} size={92} color="rgb(var(--fg-2))">It comes down to</Words>
      <Words t={t} at={4.25} out={7.95} x={130} y={222} size={216}>one line.</Words>
      {t > 4.7 && t < 8.1 && (
        <div
          className="absolute text-right font-display font-extrabold"
          style={{
            right: W - lerp(80, 1790, line), top: lineY - 214, fontSize: 190, lineHeight: 1,
            letterSpacing: "-0.04em", opacity: clamp((line - 0.64) * 12) * (1 - ramp(t, 7.6, 7.95)),
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.floor(75 * line + 1e-6)}
          <span style={{ fontSize: 100, letterSpacing: 0 }}>%</span>
          <div className="absolute right-0 font-medium" style={{ top: 238, fontSize: 48, letterSpacing: 0, color: "rgb(var(--fg-2))" }}>
            attendance
          </div>
        </div>
      )}
      {t > 7.9 && t < 18 && (
        <div
          className="absolute font-display font-extrabold"
          style={{ left: 28, top: lineY - 50, fontSize: 34, opacity: ramp(t, 7.95, 8.3) * (1 - focus) * (1 - ramp(t, 17, 17.4)) }}
        >
          75%
        </div>
      )}

      {/* 3. The peaks */}
      <Words t={t} at={8.15} out={10.05} x={134} y={104} size={124}>Every subject is a peak.</Words>
      <Words t={t} at={10.05} out={12} x={134} y={104} size={124}>Snow settles above 75%.</Words>

      {/* 4. Climbing back */}
      {t > 12.3 && t < 17.3 && (
        <div className="absolute" style={{ left: 134, top: 0, opacity: 1 - ramp(t, 16.95, 17.25), transform: `translateX(${-ramp(t, 16.95, 17.3, cubicIn) * 120}px)` }}>
          <Words t={t} at={12.5} x={6} y={262} size={56} weight={700} tracking={-0.015} color="rgb(var(--fg-2))">Operating Systems</Words>
          <Block t={t} at={12.6} y={326} from={90}>
            <div
              className="whitespace-nowrap font-display font-extrabold"
              style={{
                fontSize: 292, lineHeight: 1, letterSpacing: "-0.045em", fontVariantNumeric: "tabular-nums",
                color: attended === 6 ? "rgb(var(--fg))" : "rgb(var(--glow))",
                transform: `scale(${1 + 0.05 * hit(t, 16, 0.6)})`, transformOrigin: "0 80%",
              }}
            >
              {(Math.floor(pct(os.present, os.conducted) * 10 + 1e-6) / 10).toFixed(1)}
              <span style={{ fontSize: 130, letterSpacing: 0 }}>%</span>
            </div>
          </Block>
          <Block t={t} at={13.15} x={6} y={664} scale={2.7}>
            <Chip tone={tones[standing(osMargin)]}>{advice(osMargin)}</Chip>
          </Block>
          <div className="absolute flex" style={{ left: 8, top: 800, gap: 18 }}>
            {CLASSES.map((c, i) => {
              const seen = ramp(t, 13.4 + i * 0.05, 13.8 + i * 0.05, back);
              const on = ramp(t, c, c + 0.35, back);
              return (
                <span key={i} className="relative block rounded-full" style={{ width: 66, height: 66, transform: `scale(${seen * (1 + 0.25 * hit(t, c, 0.3))})`, boxShadow: "inset 0 0 0 4px rgb(var(--fg) / 0.4)" }}>
                  <span className="absolute inset-0 rounded-full bg-accent" style={{ transform: `scale(${t < c ? 0 : on})` }} />
                  <svg viewBox="0 0 24 24" className="absolute inset-0" style={{ opacity: t < c ? 0 : 1 }} fill="none" stroke="rgb(var(--on-accent))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 12.5l3.4 3.4L17 9" strokeDasharray="16" strokeDashoffset={16 * (1 - ramp(t, c + 0.05, c + 0.3))} />
                  </svg>
                </span>
              );
            })}
          </div>
        </div>
      )}
      {/* The summit touching the line */}
      {[0, 0.16].map((d) => {
        const p = ramp(t, 16 + d, 17.1 + d, expoOut);
        return p > 0 && p < 0.995 ? (
          <span key={d} className="absolute rounded-full" style={{ left: chart.cx - 420 * p, top: lineY - 420 * p, width: 840 * p, height: 840 * p, border: `${6 * (1 - p) + 1}px solid rgb(var(--accent))`, opacity: (1 - p) * 0.9 }} />
        ) : null;
      })}

      {/* 5. The answer */}
      <Words t={t} at={18.35} x={136} y={330} size={112} color="rgb(var(--fg-2))">So, can I skip</Words>
      <Words t={t} at={18.5} x={136} y={446} size={112} color="rgb(var(--fg-2))">tomorrow?</Words>
      <Words t={t} at={20.65} out={22.3} x={128} y={600} size={224}>Yes.</Words>
      <Words t={t} at={22.28} x={128} y={600} size={168} color="rgb(var(--accent))">Four times.</Words>
    </div>
  );
}

const pct = (present, conducted) => (present / conducted) * 100;

function PhoneBody({ t, rect, show }) {
  const open = ramp(t, 19.6, 20.35, expoOut);
  const all = subjects.map((e, i) => (i === 2 ? { ...e, present: 33, conducted: 44 } : e));
  const present = all.reduce((n, e) => n + e.present, 0);
  const conducted = all.reduce((n, e) => n + e.conducted, 0);
  const card = (e) => ({
    ...e, absent: e.conducted - e.present, slot: "A",
    percetage: pct(e.present, e.conducted), margin: marginFor(e.present, e.conducted),
  });
  return (
    <>
      <div
        className="absolute left-0 top-0"
        style={{ transform: `translate(${rect.x}px, ${rect.y}px) scale(${rect.s})`, transformOrigin: "0 0", opacity: show }}
      >
        <div className="absolute rounded-[62px]" style={{ inset: "-9px", width: 408, height: 862, background: "#02030f", boxShadow: "0 0 0 1.5px rgb(255 255 255 / 0.22), 0 50px 90px -20px rgb(0 0 0 / 0.8)" }} />
        <div className="relative overflow-hidden rounded-[54px] bg-bg" style={{ width: 390, height: 844 }} />
      </div>
      {/* Drawn over the mountains */}
      <div
        className="absolute left-0 top-0 z-10 overflow-hidden rounded-[54px] text-body"
        style={{ width: 390, height: 844, transform: `translate(${rect.x}px, ${rect.y}px) scale(${rect.s})`, transformOrigin: "0 0", opacity: show }}
      >
        <div className="absolute px-6 pt-10">
          <p className="font-display text-heading">Attendance</p>
          <p className="mt-2 font-display text-hero">
            {Math.floor(pct(present, conducted))}
            <span className="text-[2rem] tracking-normal">%</span>
          </p>
          <p className="mt-1 text-small font-medium">No subject is under 75%</p>
        </div>
        <div className="absolute inset-x-0 px-4" style={{ top: 430 }}>
          <Segmented label="" options={["Theory", "Practical"]} value={0} onChange={() => {}} className="mb-5 mt-3" />
          <div className="flex flex-col gap-3">
            {all.slice(1, 4).map((e) => <SubjectCard key={e.code} data={card(e)} onOpen={() => {}} />)}
          </div>
        </div>
        <Dock active={1} className="absolute inset-x-3 bottom-4" />
        <Tap t={t} at={19.55} x={122.6} y={214} size={52} />
        {open > 0 && (
          <>
            <div className="absolute inset-0" style={{ background: `rgb(3 5 24 / ${0.6 * open})` }} />
            <Sheet t={t} e={card(all[1])} open={open} />
          </>
        )}
      </div>
    </>
  );
}

/** components/SubjectSheet.tsx, driven by the film's clock instead of taps. */
function Sheet({ t, e, open }) {
  const count = SKIPS.filter((s) => t >= s).length;
  const shown = steps(t, [[0, pct(33, 40)], ...SKIPS.map((s, i) => [s, pct(33, 41 + i)])], 0.45);
  const margin = marginFor(33, 40 + count);
  const tone = tones[standing(margin)];
  const press = SKIPS.reduce((m, s) => Math.max(m, hit(t, s, 0.25)), 0);
  return (
    <div className="absolute inset-x-0 bottom-0 rounded-t-sheet bg-card p-6 pb-9 shadow-float" style={{ transform: `translateY(${(1 - open) * 105}%)` }}>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[1.375rem] font-extrabold leading-7 tracking-tight">{e.title}</h2>
          <p className="mt-1 text-small text-fg-2">{e.code} · {facultyName(e.faculty)}</p>
        </div>
        <IconButton label="Close" className="-mr-1 -mt-1"><X size={20} /></IconButton>
      </div>
      <div className="flex items-center gap-5">
        <Ring value={shown} tone={tone} threshold={75} size={132} stroke={13}>
          <span className="text-[1.75rem] leading-none tracking-tight">{floorPercent(pct(33, 40 + count))}%</span>
        </Ring>
        <div>
          <Chip tone={tone}>{advice(margin)}</Chip>
          <p className="mt-2.5 text-small text-fg-2">
            {count ? `If you miss the next ${count === 1 ? "class" : `${count} classes`}` : "33 attended, 7 missed"}
          </p>
        </div>
      </div>
      <div className="mt-6 rounded-card bg-bg p-4">
        <Segmented label="" options={["If I miss", "If I attend"]} value={0} onChange={() => {}} />
        <div className="mt-4 flex items-center justify-between">
          <IconButton label="Fewer"><Minus size={20} /></IconButton>
          <p className="text-center">
            <span className="block font-display text-[2.25rem] font-extrabold leading-none" style={{ transform: `scale(${1 + press * 0.18})` }}>{count}</span>
            <span className="text-small text-fg-2">{count === 1 ? "class" : "classes"}</span>
          </p>
          <span className="relative" style={{ transform: `scale(${1 - press * 0.12})` }}>
            <IconButton label="More"><Plus size={20} /></IconButton>
            {SKIPS.map((s) => <Tap key={s} t={t} at={s} x={22} y={22} size={52} />)}
          </span>
        </div>
      </div>
    </div>
  );
}

/** The app's dock. `active` may be fractional while the pill is moving. */
export function Dock({ active, className = "", style }) {
  const n = mainNav.length;
  return (
    <nav className={`flex rounded-[1.75rem] bg-card p-1.5 shadow-float ${className}`} style={style}>
      <span className="absolute inset-y-1.5 left-1.5 rounded-[1.375rem] bg-accent" style={{ width: `calc((100% - 0.75rem) / ${n})`, transform: `translateX(${active * 100}%)` }} />
      {mainNav.map(({ title, icon: Icon }, i) => (
        <span key={title} className={`relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 font-display text-[0.6875rem] font-bold leading-4 ${Math.abs(i - active) < 0.5 ? "text-on-accent" : "text-fg-2"}`}>
          <Icon size={22} strokeWidth={2.2} />
          {title}
        </span>
      ))}
    </nav>
  );
}
