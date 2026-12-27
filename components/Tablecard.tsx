import React from "react";

/** One class on the day's time rail. Longer classes get proportionally taller rows. */
export default function Tablecard({ time, title, type, room, isDay }) {
  const [start, end] = time.split(" - ");
  const now = isDay && isTimeInRange(time);
  const muted = now ? "text-on-marker" : "text-ink-3";

  return (
    <li
      aria-current={now ? "time" : undefined}
      className={`grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-5 border-b border-rule px-5 py-4 md:px-10 ${
        now ? "bg-marker text-on-marker" : ""
      }`}
      style={{ minHeight: `${(toMinutes(end) - toMinutes(start)) * 0.09}rem` }}
    >
      <p>
        <span className="block font-condensed text-heading">{start}</span>
        <span className={`text-small ${muted}`}>{end}</span>
      </p>
      <div>
        <h2 className="text-heading">{title}</h2>
        <p className={`mt-0.5 text-small ${now ? "" : "text-ink-2"}`}>
          {[type === "LAB" ? "Lab" : type, room].filter(Boolean).join(" · ")}
          {now && <strong className="font-semibold"> · Now</strong>}
        </p>
      </div>
    </li>
  );
}

/** Minutes since midnight. The timetable uses 12-hour times with no am/pm. */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours < 7 ? hours + 12 : hours) * 60 + minutes;
}

function isTimeInRange(rangeString) {
  const [start, end] = rangeString.split(" - ");
  let currentTime = Number(getIndianTime().replace(":", ""));
  const startNumber = Number(start.replace(":", ""));
  const endNumber = Number(end.replace(":", ""));

  if (startNumber > endNumber) {
    currentTime += 1200;
    return (
      currentTime >= startNumber &&
      currentTime <= endNumber + 1200 &&
      isBetween()
    );
  } else {
    return (
      currentTime >= startNumber && currentTime <= endNumber && isBetween()
    );
  }
}

function getIndianTime() {
  const now = new Date();

  const options: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
    timeZone: "Asia/Kolkata",
  };

  const indianTime = new Intl.DateTimeFormat("en-IN", options).format(now);
  return indianTime.split(" ")[0];
}
function isBetween() {
  const now = new Date();

  const options: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "numeric",
    hour12: false,
    timeZone: "Asia/Kolkata",
  };

  let indianTime = new Intl.DateTimeFormat("en-IN", options).format(now);
  const iTime = Number(indianTime.replace(":", ""));
  return iTime > 700 && iTime < 1900;
}
