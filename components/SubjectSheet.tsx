import {
  advice,
  facultyName,
  floorPercent,
  marginFor,
  REQUIRED,
  standing,
} from "@/lib/attendance";
import { Minus, Plus, Search } from "lucide-react";
import React, { useEffect, useState } from "react";
import { tones } from "./SubjectCard";
import { buttonClass, IconButton } from "./ui/Button";
import { Chip } from "./ui/Card";
import Ring from "./ui/Ring";
import Segmented from "./ui/Segmented";
import Sheet from "./ui/Sheet";

/** Subject details, plus a planner for "what if I miss the next few classes?" */
export default function SubjectSheet({ subject, onClose }) {
  const [plan, setPlan] = useState(0); // 0: miss, 1: attend
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    setPlan(subject?.margin < 0 ? 1 : 0);
  }, [subject]);

  const present = subject ? subject.conducted - subject.absent : 0;
  const conducted = subject ? subject.conducted + count : 1;
  const percent = ((present + (plan ? count : 0)) / conducted) * 100;
  const margin = count
    ? marginFor(present + (plan ? count : 0), conducted)
    : subject?.margin;
  const tone = conducted > 0 ? tones[standing(margin)] : "accent";

  return (
    <Sheet
      open={Boolean(subject)}
      onClose={onClose}
      title={subject?.title ?? ""}
      subtitle={subject && `${subject.code} · ${facultyName(subject.faculty)}`}
    >
      {subject && (
        <>
          <div className="flex items-center gap-5">
            <Ring
              value={percent}
              tone={tone}
              threshold={REQUIRED}
              size={132}
              stroke={13}
            >
              <span className="text-[1.75rem] leading-none tracking-tight">
                {floorPercent(percent)}
                {conducted > 0 && "%"}
              </span>
            </Ring>
            <div aria-live="polite">
              <Chip tone={conducted > 0 ? tone : "quiet"}>
                {conducted > 0 ? advice(margin) : "No classes yet"}
              </Chip>
              <p className="mt-2.5 text-small text-fg-2">
                {count
                  ? `If you ${plan ? "attend" : "miss"} the next ${
                      count === 1 ? "class" : `${count} classes`
                    }`
                  : `${present} attended, ${subject.absent} missed`}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-card bg-bg p-4">
            <Segmented
              label="Plan"
              options={["If I miss", "If I attend"]}
              value={plan}
              onChange={setPlan}
            />
            <div className="mt-4 flex items-center justify-between">
              <IconButton
                label="Fewer classes"
                disabled={count === 0}
                onClick={() => setCount(count - 1)}
              >
                <Minus size={20} />
              </IconButton>
              <p className="text-center">
                <span className="block font-display text-[2.25rem] font-extrabold leading-none">
                  {count}
                </span>
                <span className="text-small text-fg-2">
                  {count === 1 ? "class" : "classes"}
                </span>
              </p>
              <IconButton
                label="More classes"
                disabled={count === 60}
                onClick={() => setCount(count + 1)}
              >
                <Plus size={20} />
              </IconButton>
            </div>
          </div>

          {subject.faculty && (
            <a
              href={
                "https://www.srmist.edu.in/?s=" +
                subject.faculty.split(".").at(-1)
              }
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass("secondary")} mt-4 w-full`}
            >
              <Search size={18} aria-hidden />
              Look up {facultyName(subject.faculty)}
            </a>
          )}
        </>
      )}
    </Sheet>
  );
}
