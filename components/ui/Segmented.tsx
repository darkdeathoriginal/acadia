import React from "react";

type SegmentedProps = {
  /** Accessible name for the group, e.g. "Course type". */
  label: string;
  options: React.ReactNode[];
  value: number;
  onChange: (index: number) => void;
  className?: string;
};

/** A switch between a few views, with a thumb that slides to the current one. */
export default function Segmented({
  label,
  options,
  value,
  onChange,
  className = "",
}: SegmentedProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`relative flex rounded-full bg-well p-1 ${className}`}
    >
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-full bg-accent transition-transform duration-300 ease-out"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${value * 100}%)`,
        }}
      />
      {options.map((option, i) => (
        <button
          key={i}
          type="button"
          aria-pressed={i === value}
          onClick={() => onChange(i)}
          className={`relative flex h-10 flex-1 items-center justify-center gap-2 rounded-full font-display text-[0.9375rem] font-bold transition-colors ${
            i === value ? "text-on-accent" : "text-fg-2 hover:text-fg"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
