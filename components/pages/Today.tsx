"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import useNow from "@/hooks/useNow";
import useTimetable from "@/hooks/useTimetable";
import { duration, minutesInIndia, Slot } from "@/lib/day";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React, { useState } from "react";
import { PageBody } from "../PageHeader";
import Scene from "../Scene";
import SubjectCard from "../SubjectCard";
import SubjectSheet from "../SubjectSheet";
import Card, { Chip, SectionTitle } from "../ui/Card";
import { LoadError } from "../ui/Notice";
import CardSkeletons from "../ui/Skeleton";
import { Place } from "./Timetable";

export default function Today() {
  const date = useNow();
  const now = minutesInIndia(date);
  const { days, dayOrder, loading, failed } = useTimetable();
  const attendance = useFetchWithCache("/api/attendance", "cache_at");
  const [selected, setSelected] = useState(null);

  const slots = (dayOrder.value && days?.[dayOrder.value - 1]) || [];
  const upcoming = slots.filter((s) => s.end > now);
  const waiting = !days ? loading : dayOrder.state === "loading";

  const watch = attendance.data
    ?.filter((e) => e.conducted > 0 && e.margin <= 0)
    .sort((a, b) => a.margin - b.margin);

  const greeting =
    now < 12 * 60
      ? "Good morning"
      : now < 17 * 60
        ? "Good afternoon"
        : "Good evening";

  return (
    <>
      <header className="relative">
        <Scene height={330} />
        <div className="absolute inset-x-0 top-0 mx-auto max-w-6xl px-5 pt-7 md:px-10 md:pt-10">
          <p className="font-medium">
            {date.toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              timeZone: "Asia/Kolkata",
            })}
          </p>
          <h1 className="mt-1 font-display text-[2.125rem] font-extrabold leading-10 tracking-tight">
            {greeting}
          </h1>
        </div>
      </header>

      <PageBody className="-mt-24 lg:-mt-6">
        <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-[1.15fr_1fr]">
          <section>
            {waiting ? (
              <CardSkeletons count={1} />
            ) : !days && failed ? (
              <LoadError what="timetable" />
            ) : (
              <Focus
                slot={upcoming[0]}
                now={now}
                order={dayOrder.value}
                finished={slots.length > 0}
              />
            )}
            {upcoming.length > 1 && (
              <>
                <SectionTitle action={<More href="/timetable">Timetable</More>}>
                  Later today
                </SectionTitle>
                <Card>
                  <ol className="divide-y divide-line/60 px-5">
                    {upcoming.slice(1).map((slot) => (
                      <li key={slot.time} className="flex gap-4 py-4">
                        <span className="w-12 shrink-0 font-display font-bold">
                          {slot.time.split(" - ")[0]}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display font-bold">
                            {slot.title}
                          </span>
                          <Place slot={slot} className="text-fg-2" />
                        </span>
                      </li>
                    ))}
                  </ol>
                </Card>
              </>
            )}
          </section>

          <section className="lg:[&>:first-child]:mt-0">
            <SectionTitle action={<More href="/attendance">Attendance</More>}>
              Subjects to watch
            </SectionTitle>
            <div className="enter flex flex-col gap-3">
              {watch?.map((e, i) => (
                <SubjectCard
                  key={i}
                  data={e}
                  showType
                  onOpen={() => setSelected(e)}
                />
              ))}
              {watch?.length === 0 && (
                <Card className="p-5">
                  <p className="font-display text-heading">All clear</p>
                  <p className="mt-1 text-fg-2">
                    No subject is under 75% or at its limit.
                  </p>
                </Card>
              )}
              {!attendance.data &&
                (attendance.loading ? (
                  <CardSkeletons count={2} />
                ) : (
                  attendance.error && <LoadError what="attendance" />
                ))}
            </div>
          </section>
        </div>
      </PageBody>
      <SubjectSheet subject={selected} onClose={() => setSelected(null)} />
    </>
  );
}

function More({ href, children }) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="flex items-center gap-1 text-small font-semibold text-accent hover:underline"
    >
      {children}
      <ArrowRight size={16} aria-hidden />
    </Link>
  );
}

/** The one thing that matters right now: this class, the next one, or neither. */
function Focus({
  slot,
  now,
  order,
  finished,
}: {
  slot?: Slot;
  now: number;
  order: number | null;
  finished: boolean;
}) {
  if (!slot) {
    return (
      <Card className="p-6">
        <h2 className="font-display text-title">
          {finished ? "You’re done for today" : "No classes today"}
        </h2>
        <p className="mt-2 text-fg-2">
          {order
            ? `That was day order ${order}.`
            : "There’s no day order set for today."}
        </p>
      </Card>
    );
  }
  const live = now >= slot.start;
  const total = slot.end - slot.start;
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <Chip tone="accent">{live ? "Happening now" : "Up next"}</Chip>
        <span className="text-small font-medium text-fg-2">
          Day order {order}
        </span>
      </div>
      <h2 className="mt-4 font-display text-title">{slot.title}</h2>
      <Place slot={slot} className="text-body text-fg-2" />
      <div className="mt-6 flex items-end justify-between">
        <p className="font-display text-[2.5rem] font-extrabold leading-none tracking-tight">
          {duration(live ? slot.end - now : slot.start - now)}
        </p>
        <p className="font-medium text-fg-2">
          {live
            ? `left, ends ${slot.time.split(" - ")[1]}`
            : `until ${slot.time.split(" - ")[0]}`}
        </p>
      </div>
      {live && (
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-well">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-700"
            style={{ width: `${((now - slot.start) / total) * 100}%` }}
          />
        </div>
      )}
    </Card>
  );
}
