"use client";
import { peak, range, snowline, stars } from "@/lib/ridge";
import React, { useEffect, useId, useMemo, useRef, useState } from "react";

export type Peak = {
  label: string;
  /** Printed above the summit. */
  caption: string;
  /** 0–100. Decides how tall the peak is. */
  value: number;
};

type SceneProps = {
  /** Leave out to fill the parent, e.g. behind the sign-in form. */
  height?: number;
  peaks?: Peak[];
  /** Snow settles above this value, and peaks that miss it turn red. */
  snowlineAt?: number;
  /** Describes the chart to screen readers. Leave out when it is decoration. */
  label?: string;
  onSelect?: (index: number) => void;
  className?: string;
  /** Moon or sun position, 0–1 across. Defaults to the top right corner. */
  orbAt?: number;
  /** The surface the mountains fade into. */
  fadeTo?: "bg" | "card";
};

// Peaks used when the scene is only a backdrop.
const BACKDROP: Peak[] = [62, 90, 74, 98, 68].map((value) => ({
  label: "",
  caption: "",
  value,
}));

const FLOOR = 40; // values below this all draw as foothills

export default function Scene({
  height: fixedHeight,
  peaks,
  snowlineAt,
  label,
  onSelect,
  className = "",
  orbAt,
  fadeTo = "bg",
}: SceneProps) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ width: 390, height: 600 });
  const width = box.width;
  const height = fixedHeight ?? box.height;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setBox({
        width: Math.max(280, entry.contentRect.width),
        height: Math.max(200, entry.contentRect.height),
      }),
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const isChart = Boolean(peaks);
  const items = peaks ?? BACKDROP;
  const snowAt = snowlineAt ?? 72;

  const base = height;
  const plot = fixedHeight ? Math.min(height * 0.58, 230) : height * 0.5;
  const mist = Math.min(70, height * 0.32);
  const orb = {
    x: orbAt ? width * orbAt : width - Math.max(56, width * 0.12),
    y: Math.max(48, height * 0.17),
    r: Math.min(24, Math.max(13, height * 0.05)),
  };
  const yOf = (value: number) =>
    base -
    (isChart ? 34 : 0) -
    plot *
      (0.16 +
        0.84 *
          ((Math.max(FLOOR, Math.min(100, value)) - FLOOR) / (100 - FLOOR)));

  const drawn = useMemo(() => {
    const inset = isChart ? Math.max(14, width * 0.03) : -width * 0.06;
    const step = (width - inset * 2) / items.length;
    return items.map((item, i) => {
      const x = inset + step * (i + 0.5);
      const top = yOf(item.value);
      // Overlapping bases read as one range; steep sides keep summits apart.
      const half = Math.min(
        Math.max(step * 0.82, (base - top) * 0.42),
        (base - top) * 0.95,
      );
      const seed = i * 13 + item.label.length + 3;
      const low =
        isChart && snowlineAt !== undefined && item.value < snowlineAt;
      return {
        ...item,
        ...peak(x, top, base + 4, half, seed),
        x,
        top,
        step,
        low,
        snow:
          item.value > snowAt
            ? snowline(x, top, yOf(snowAt), half, seed)
            : null,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, width, height, snowlineAt]);

  // Paint tall peaks first so short ones are never hidden behind them.
  const order = drawn
    .map((_, i) => i)
    .sort((a, b) => drawn[a].top - drawn[b].top);
  const lineY = yOf(snowAt);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{ height: fixedHeight ?? "100%" }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className="absolute left-0 top-0"
      >
        <defs>
          <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" />
            <stop offset="0.55" stopColor="var(--sky-mid)" />
            <stop offset="1" stopColor="var(--sky-low)" />
          </linearGradient>
          <radialGradient id={`${id}halo`}>
            <stop offset="0" stopColor="var(--orb)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--orb)" stopOpacity="0" />
          </radialGradient>
          {["lit", "shade", "lowlit", "lowshade"].map((k) => {
            const v = {
              lit: ["--face-lit", "--face-lit-low"],
              shade: ["--face-shade", "--face-shade-low"],
              lowlit: ["--low-lit", "--low-lit-base"],
              lowshade: ["--low-shade", "--low-shade-base"],
            }[k];
            return (
              <linearGradient key={k} id={id + k} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`var(${v[0]})`} />
                <stop offset="1" stopColor={`var(${v[1]})`} />
              </linearGradient>
            );
          })}
          <linearGradient id={`${id}mist`} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0"
              stopColor={`rgb(var(--${fadeTo}))`}
              stopOpacity="0"
            />
            <stop offset="1" stopColor={`rgb(var(--${fadeTo}))`} />
          </linearGradient>
        </defs>

        <rect width={width} height={height} fill={`url(#${id}sky)`} />
        {stars(width, height * 0.55, Math.round(width / 11)).map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="var(--star)"
            opacity={s.o}
          />
        ))}
        <circle cx={orb.x} cy={orb.y} r={orb.r * 5} fill={`url(#${id}halo)`} />
        <circle cx={orb.x} cy={orb.y} r={orb.r} fill="var(--orb)" />

        <path
          d={range(width, base, plot * 0.92, 130, 21)}
          fill="var(--range-far)"
          opacity="0.55"
        />
        <path
          d={range(width, base, plot * 0.6, 90, 8)}
          fill="var(--range-mid)"
          opacity="0.8"
        />

        {isChart && snowlineAt !== undefined && (
          <g opacity="0.75">
            <line
              x1="0"
              x2={width}
              y1={lineY}
              y2={lineY}
              stroke="rgb(var(--fg))"
              strokeWidth="1.25"
              strokeDasharray="2 5"
              strokeLinecap="round"
            />
            <text
              x="8"
              y={lineY - 6}
              fontSize="10"
              fontWeight="700"
              fill="rgb(var(--fg))"
              className="font-display"
            >
              {snowlineAt}%
            </text>
          </g>
        )}

        {order.map((i, n) => {
          const p = drawn[i];
          return (
            <g
              key={i}
              className="rise"
              style={{ animationDelay: `${n * 60}ms` }}
              onClick={onSelect && (() => onSelect(i))}
              cursor={onSelect ? "pointer" : undefined}
            >
              <path d={p.lit} fill={`url(#${id}${p.low ? "lowlit" : "lit"})`} />
              <path
                d={p.shade}
                fill={`url(#${id}${p.low ? "lowshade" : "shade"})`}
              />
              {p.shadeFacets.map((d, k) => (
                <path
                  key={k}
                  d={d}
                  fill={`var(${p.low ? "--low-shade" : "--face-shade"})`}
                  opacity="0.35"
                />
              ))}
              {p.litFacets.map((d, k) => (
                <path
                  key={k}
                  d={d}
                  fill={`var(${p.low ? "--low-lit" : "--face-lit"})`}
                  opacity="0.28"
                />
              ))}
              {p.snow && (
                <>
                  <clipPath id={`${id}snow${i}`}>
                    <path d={p.snow} />
                  </clipPath>
                  <g clipPath={`url(#${id}snow${i})`}>
                    <path d={p.lit} fill="var(--snow-lit)" />
                    <path d={p.shade} fill="var(--snow-shade)" />
                  </g>
                </>
              )}
            </g>
          );
        })}

        <rect
          y={height - mist}
          width={width}
          height={mist + 1}
          fill={`url(#${id}mist)`}
        />

        {isChart &&
          drawn.map((p, i) => (
            <g
              key={i}
              textAnchor="middle"
              className="font-display"
              pointerEvents="none"
            >
              <text
                x={p.x}
                y={p.top - 9}
                fontSize={p.step < 48 ? 12 : 14}
                fontWeight="800"
                fill="rgb(var(--fg))"
                stroke="var(--sky-mid)"
                strokeWidth="4"
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {p.caption}
              </text>
              <text
                x={p.x}
                y={height - 10}
                fontSize={p.step < 48 ? 10 : 12}
                fontWeight="700"
                fill="rgb(var(--fg-2))"
              >
                {p.label}
              </text>
            </g>
          ))}
      </svg>
    </div>
  );
}
