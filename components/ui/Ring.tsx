import React from "react";

const colors = {
  accent: "rgb(var(--accent))",
  sun: "rgb(var(--sun))",
  glow: "rgb(var(--glow))",
};

type RingProps = {
  /** 0–100 */
  value: number;
  size?: number;
  stroke?: number;
  tone?: keyof typeof colors;
  /** Cuts a notch in the ring at this percentage. */
  threshold?: number;
  children?: React.ReactNode;
};

export default function Ring({
  value,
  size = 72,
  stroke = 8,
  tone = "accent",
  threshold,
  children,
}: RingProps) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = (Math.max(0, Math.min(100, value || 0)) / 100) * c;
  const angle = ((threshold ?? 0) / 100) * 2 * Math.PI - Math.PI / 2;
  const point = (radius: number) => ({
    x: size / 2 + radius * Math.cos(angle),
    y: size / 2 + radius * Math.sin(angle),
  });
  const inner = point(r - stroke / 2 - 1);
  const outer = point(r + stroke / 2 + 1);

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        className="absolute inset-0"
        fill="none"
        strokeWidth={stroke}
      >
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(var(--well))" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors[tone]}
          strokeLinecap={filled ? "round" : "butt"}
          strokeDasharray={`${filled} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="transition-[stroke-dasharray,stroke] duration-500 ease-out"
        />
        {threshold !== undefined && (
          <line
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke="rgb(var(--card))"
            strokeWidth="3"
          />
        )}
      </svg>
      <span className="relative text-center font-display font-extrabold">
        {children}
      </span>
    </span>
  );
}
