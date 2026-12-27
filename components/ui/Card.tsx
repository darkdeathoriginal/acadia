import React from "react";

export default function Card({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card bg-card shadow-card ${className}`}
      {...props}
    />
  );
}

const tones = {
  accent: "bg-accent/15 text-accent",
  sun: "bg-sun/15 text-sun",
  glow: "bg-glow/15 text-glow",
  quiet: "bg-well text-fg-2",
};

export type Tone = keyof typeof tones;

export function Chip({
  tone = "quiet",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 font-display text-[0.8125rem] font-bold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children, action = null }) {
  return (
    <div className="mb-3 mt-8 flex items-baseline justify-between px-1">
      <h2 className="font-display text-heading">{children}</h2>
      {action}
    </div>
  );
}
