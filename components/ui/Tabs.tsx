import React from "react";

type TabsProps = {
  /** Accessible name for the group, e.g. "Course type". */
  label: string;
  tabs: { label: React.ReactNode; name?: string }[];
  position: number;
  onChange: (index: number) => void;
  /** 0–100 scroll progress from HorizontalScroll, so the underline tracks the swipe. */
  percentage?: number;
  /** Width cap from md up, where full-bleed tabs would be too wide. */
  className?: string;
};

export default function Tabs({
  label,
  tabs,
  position,
  onChange,
  percentage,
  className = "",
}: TabsProps) {
  const last = tabs.length - 1;
  const offset =
    percentage === undefined ? position : (percentage / 100) * last;
  const current = Math.round(offset);

  return (
    <div className="shrink-0 border-b border-rule md:px-10">
      <div
        role="group"
        aria-label={label}
        className={`relative flex ${className}`}
      >
        {tabs.map((tab, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={i === current}
            aria-label={tab.name}
            onClick={() => onChange(i)}
            className={`flex h-12 flex-1 items-center justify-center font-semibold transition-colors ${
              i === current ? "text-ink" : "text-ink-3 hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
        <span
          aria-hidden
          className="absolute -bottom-px left-0 h-[3px] bg-pen"
          style={{
            width: `${100 / tabs.length}%`,
            transform: `translateX(${offset * 100}%)`,
          }}
        />
      </div>
    </div>
  );
}
