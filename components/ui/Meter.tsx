import React from "react";

type MeterProps = {
  value: number;
  /** Draws a tick at this percentage; below it the bar turns red. */
  threshold?: number;
  label: string;
  className?: string;
};

export default function Meter({
  value,
  threshold,
  label,
  className = "h-2",
}: MeterProps) {
  const clamped = Math.max(0, Math.min(100, value || 0));
  const short = threshold !== undefined && clamped < threshold;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={`relative w-full bg-sunken ${className}`}
    >
      <div
        className={`h-full ${short ? "bg-redpen" : "bg-pen"}`}
        style={{ width: `${clamped}%` }}
      />
      {threshold !== undefined && (
        <span
          className="absolute -inset-y-1 w-0.5 bg-ink"
          style={{ left: `${threshold}%` }}
        />
      )}
    </div>
  );
}
