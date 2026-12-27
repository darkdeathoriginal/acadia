"use client";
import useNow from "@/hooks/useNow";
import useSwipe from "@/hooks/useSwipe";
import useTimetable from "@/hooks/useTimetable";
import { duration, minutesInIndia, Slot } from "@/lib/day";
import { Coffee, FlaskConical, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import React, { CSSProperties, useEffect, useMemo, useState } from "react";
import PageHeader, { PageBody } from "../PageHeader";
import Card from "../ui/Card";
import { LoadError } from "../ui/Notice";
import CardSkeletons from "../ui/Skeleton";

const DownloadTimetable = dynamic(() => import("../DownloadTimetable"));

const HUES = ["accent", "mint", "heather", "rose", "teal", "sun"];
const MIN_BREAK = 15;

type Hues = Record<string, CSSProperties>;

export default function Timetable() {
  const { data, days, dayOrder, loading, failed } = useTimetable();
  const [day, setDay] = useState(0);
  const now = minutesInIndia(useNow());
  const today = dayOrder.value;

  useEffect(() => {
    if (today) setDay(today - 1);
  }, [today]);

  const swipe = useSwipe((d) => setDay((i) => Math.max(0, Math.min(4, i + d))));

  // Each course keeps one colour across the whole week.
  const hues = useMemo(() => {
    const codes = [...new Set((days ?? []).flat().map((s) => s.code))].sort();
    return Object.fromEntries(
      codes.map((code, i) => [
        code,
        {
          "--hue": `var(--${HUES[i % HUES.length]})`,
          "--tint": `var(--${HUES[i % HUES.length]}-tint)`,
        } as CSSProperties,
      ]),
    );
  }, [days]);

  const subtitle = {
    loading: "Checking today’s day order",
    none: "No day order today",
    unavailable: "Day order isn’t available",
    error: "Couldn’t check today’s day order",
    ready: `Today is day order ${today}`,
  }[dayOrder.state];

  return (
    <div {...swipe}>
      <PageHeader
        title="Timetable"
        subtitle={subtitle}
        orbAt={0.66}
        action={data && <DownloadTimetable timetable={data} />}
      />
      <PageBody className="-mt-16">
        <div
          role="group"
          aria-label="Day order"
          className="grid grid-cols-5 gap-2 lg:hidden"
        >
          {[1, 2, 3, 4, 5].map((n, i) => (
            <button
              key={n}
              type="button"
              aria-pressed={day === i}
              aria-label={`Day order ${n}${today === n ? ", today" : ""}`}
              onClick={() => setDay(i)}
              className={`flex h-[4.25rem] flex-col items-center justify-center rounded-[1.25rem] font-display shadow-card transition active:scale-95 ${
                day === i ? "bg-accent text-on-accent" : "bg-card text-fg"
              }`}
            >
              <span className="text-[1.375rem] font-extrabold leading-7">
                {n}
              </span>
              <span
                className={`text-[0.6875rem] font-bold leading-4 ${day === i ? "" : "text-fg-3"}`}
              >
                {today === n ? "Today" : "Day"}
              </span>
            </button>
          ))}
        </div>

        {days ? (
          <>
            <DayTimeline
              key={day}
              slots={days[day] ?? []}
              hues={hues}
              now={today === day + 1 ? now : null}
              order={day + 1}
            />
            <WeekGrid days={days} hues={hues} today={today} now={now} />
          </>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3">
            {loading ? (
              <CardSkeletons />
            ) : (
              failed && <LoadError what="timetable" />
            )}
          </div>
        )}
      </PageBody>
    </div>
  );
}

function DayTimeline({
  slots,
  hues,
  now,
  order,
}: {
  slots: Slot[];
  hues: Hues;
  now: number | null;
  order: number;
}) {
  if (slots.length === 0) {
    return (
      <Card className="mt-5 p-6 text-center lg:hidden">
        <p className="font-display text-heading">
          Nothing on day order {order}
        </p>
        <p className="mt-1 text-fg-2">Enjoy the day off.</p>
      </Card>
    );
  }
  return (
    <ol className="enter mt-6 flex flex-col gap-2 lg:hidden">
      {slots.map((slot, i) => {
        const gap = i > 0 ? slot.start - slots[i - 1].end : 0;
        const live = now !== null && now >= slot.start && now < slot.end;
        const past = now !== null && now >= slot.end;
        const [from, to] = slot.time.split(" - ");
        return (
          <li key={slot.time} style={hues[slot.code]}>
            {gap >= MIN_BREAK && (
              <p className="flex items-center gap-2 py-2.5 pl-[4.25rem] text-small text-fg-3">
                <Coffee size={16} aria-hidden />
                {duration(gap)} free
              </p>
            )}
            <div className="flex gap-3">
              <p className="w-14 shrink-0 pt-4 text-right font-display">
                <span className={`block font-bold ${past ? "text-fg-3" : ""}`}>
                  {from}
                </span>
                <span className="text-small text-fg-3">{to}</span>
              </p>
              <div
                aria-current={live ? "time" : undefined}
                className={`relative flex min-w-0 grow flex-col overflow-hidden rounded-[1.25rem] p-4 ${
                  live
                    ? "bg-[rgb(var(--hue))] text-on-accent shadow-float"
                    : past
                      ? "bg-card text-fg-2"
                      : "bg-[var(--tint)]"
                }`}
                // Longer classes are taller, until they are over
                style={{ minHeight: past ? 0 : (slot.end - slot.start) * 1.35 }}
              >
                <h2 className="font-display text-heading">{slot.title}</h2>
                <Place
                  slot={slot}
                  className={live ? "" : past ? "text-fg-3" : "text-fg-2"}
                />
                {live && (
                  <div className="mt-auto pt-4">
                    <p className="mb-1.5 flex justify-between font-display text-small font-bold">
                      <span>Now</span>
                      <span>{duration(slot.end - now)} left</span>
                    </p>
                    <div className="h-1.5 overflow-hidden rounded-full bg-on-accent/25">
                      <div
                        className="h-full rounded-full bg-on-accent"
                        style={{
                          width: `${((now - slot.start) / (slot.end - slot.start)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Place({
  slot,
  className = "",
}: {
  slot: Slot;
  className?: string;
}) {
  return (
    <p
      className={`mt-1.5 flex flex-wrap items-center gap-x-3 text-small font-medium ${className}`}
    >
      {slot.room && (
        <span className="flex items-center gap-1">
          <MapPin size={15} aria-hidden />
          {slot.room}
        </span>
      )}
      {slot.type === "Lab" && (
        <span className="flex items-center gap-1">
          <FlaskConical size={15} aria-hidden />
          Lab
        </span>
      )}
    </p>
  );
}

const HOUR = 88; // pixels per hour in the week grid

/** All five day orders at once, from lg up. */
function WeekGrid({
  days,
  hues,
  today,
  now,
}: {
  days: Slot[][];
  hues: Hues;
  today: number | null;
  now: number;
}) {
  const all = days.flat();
  if (all.length === 0) return null;
  const first = Math.floor(Math.min(...all.map((s) => s.start)) / 60);
  const last = Math.ceil(Math.max(...all.map((s) => s.end)) / 60);
  const y = (minutes: number) => ((minutes - first * 60) / 60) * HOUR;

  return (
    <Card className="hidden p-6 lg:block">
      <div className="grid grid-cols-[3rem_repeat(5,minmax(0,1fr))] gap-x-3">
        <span />
        {days.map((_, i) => (
          <h2
            key={i}
            className={`mb-4 rounded-full py-2 text-center font-display text-small font-bold ${
              today === i + 1 ? "bg-accent text-on-accent" : "bg-well text-fg-2"
            }`}
          >
            Day order {i + 1}
            {today === i + 1 && ", today"}
          </h2>
        ))}
        <div className="relative" style={{ height: (last - first) * HOUR }}>
          {Array.from({ length: last - first }).map((_, i) => (
            <span
              key={i}
              className="absolute right-1 -translate-y-1/2 font-display text-tiny text-fg-3"
              style={{ top: i * HOUR }}
            >
              {((first + i - 1) % 12) + 1}:00
            </span>
          ))}
        </div>
        {days.map((slots, i) => (
          <ol
            key={i}
            className="relative"
            style={{
              backgroundImage: `linear-gradient(rgb(var(--line) / 0.6) 1px, transparent 1px)`,
              backgroundSize: `100% ${HOUR}px`,
            }}
          >
            {slots.map((slot) => {
              const live =
                today === i + 1 && now >= slot.start && now < slot.end;
              return (
                <li
                  key={slot.time}
                  aria-current={live ? "time" : undefined}
                  title={`${slot.title}, ${slot.time}`}
                  className={`absolute inset-x-0 overflow-hidden rounded-control p-2 ${
                    live
                      ? "bg-[rgb(var(--hue))] text-on-accent shadow-float"
                      : "bg-[var(--tint)]"
                  }`}
                  style={{
                    ...hues[slot.code],
                    top: y(slot.start) + 1,
                    height: y(slot.end) - y(slot.start) - 2,
                  }}
                >
                  <p className="line-clamp-2 font-display text-[0.8125rem] font-bold leading-[1.05rem]">
                    {slot.title}
                  </p>
                  <p
                    className={`mt-0.5 truncate text-tiny ${live ? "" : "text-fg-2"}`}
                  >
                    {[slot.room, slot.type === "Lab" && "Lab"]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </li>
              );
            })}
          </ol>
        ))}
      </div>
    </Card>
  );
}
