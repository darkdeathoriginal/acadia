import {
  advice,
  facultyName,
  floorPercent,
  REQUIRED,
  standing,
} from "@/lib/attendance";
import React from "react";
import { Chip, Tone } from "./ui/Card";
import Ring from "./ui/Ring";

export const tones: Record<string, Exclude<Tone, "quiet">> = {
  safe: "accent",
  edge: "sun",
  short: "glow",
};

/** One subject's attendance. Opens the what-if sheet. */
export default function SubjectCard({
  data,
  onOpen,
  showType = false,
}: {
  data: any;
  onOpen: () => void;
  /** For lists that mix theory and practical entries of one course. */
  showType?: boolean;
}) {
  const started = data.conducted > 0;
  const tone = started ? tones[standing(data.margin)] : "accent";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-4 rounded-card bg-card p-5 text-left shadow-card transition hover:brightness-110 active:scale-[0.985]"
    >
      <span className="min-w-0 grow">
        <span className="block font-display text-heading">{data.title}</span>
        <span className="mt-1 block truncate text-small text-fg-3">
          {showType && (data.slot === "LAB" ? "Practical · " : "Theory · ")}
          {data.code} · {facultyName(data.faculty)}
        </span>
        <span className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <Chip tone={started ? tone : "quiet"}>
            {started ? advice(data.margin) : "No classes yet"}
          </Chip>
          {started && (
            <span className="text-small text-fg-2">
              {data.conducted - data.absent} of {data.conducted}
            </span>
          )}
        </span>
      </span>
      <Ring
        value={Number(data.percetage)}
        tone={tone}
        threshold={REQUIRED}
        size={76}
      >
        <span className="text-[1.0625rem]">
          {started ? floorPercent(Number(data.percetage)) : "–"}
        </span>
      </Ring>
    </button>
  );
}
