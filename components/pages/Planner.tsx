"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React, { useEffect, useState } from "react";
import PageHeader, { PageBody } from "../PageHeader";
import { IconButton } from "../ui/Button";
import Card, { Chip, SectionTitle } from "../ui/Card";
import { LoadError } from "../ui/Notice";
import CardSkeletons from "../ui/Skeleton";

const PLANNER = "Academic_Planner_2025_26_EVEN";
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

type Entry = { date: string; day: string; sp: string; dayo: string };

export default function Planner() {
  const { data, error } = useFetchWithCache(
    `/api/planner?code=${PLANNER}`,
    `cache_pl_${PLANNER}`,
    1000 * 60 * 60,
  );
  const months = data ? Object.keys(data) : [];
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const now = new Date();
  const thisMonth = `${MONTHS[now.getMonth()].slice(0, 3)} '${String(
    now.getFullYear(),
  ).slice(-2)}`;
  const today = String(now.getDate());

  useEffect(() => {
    if (!data) return;
    const current = Object.keys(data).indexOf(thisMonth);
    setIndex(Math.max(0, current));
    setPicked(current >= 0 ? today : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const month = months[index];
  const entries: Entry[] = (data?.[month] ?? []).filter((e) => e.date);
  const isToday = (e: Entry) => month === thisMonth && e.date === today;
  const selected = entries.find((e) => e.date === picked);
  const events = entries.filter((e) => e.sp.trim());
  const lead = entries.length ? weekday(entries[0]) : 0;

  const go = (step: number) => {
    setIndex(index + step);
    setPicked(null);
  };

  return (
    <>
      <PageHeader title="Planner" subtitle="Even semester, 2025–26" />
      <PageBody className="-mt-16">
        {!data &&
          (error ? <LoadError what="planner" /> : <CardSkeletons count={3} />)}

        {month && (
          <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-[1.25fr_1fr]">
            <Card className="p-4 md:p-6">
              <div className="mb-4 flex items-center justify-between">
                <IconButton
                  label="Previous month"
                  disabled={index === 0}
                  onClick={() => go(-1)}
                >
                  <ChevronLeft size={20} />
                </IconButton>
                <h2 aria-live="polite" className="font-display text-heading">
                  {fullName(month)}
                </h2>
                <IconButton
                  label="Next month"
                  disabled={index === months.length - 1}
                  onClick={() => go(1)}
                >
                  <ChevronRight size={20} />
                </IconButton>
              </div>

              <div
                aria-hidden
                className="mb-1 grid grid-cols-7 text-center text-small text-fg-3"
              >
                {WEEK.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <ol className="grid grid-cols-7 gap-1">
                {entries.map((e, i) => {
                  const order = Number(e.dayo);
                  const current = isToday(e);
                  return (
                    <li
                      key={e.date}
                      style={
                        i === 0 ? { gridColumnStart: lead + 1 } : undefined
                      }
                    >
                      <button
                        type="button"
                        aria-pressed={picked === e.date}
                        aria-current={current ? "date" : undefined}
                        aria-label={describe(e, month)}
                        onClick={() => setPicked(e.date)}
                        className={`relative flex h-14 w-full flex-col items-center justify-center rounded-control font-display transition active:scale-95 md:h-16 ${
                          current
                            ? "bg-accent text-on-accent"
                            : order
                              ? "bg-well/70 text-fg"
                              : "text-fg-3"
                        } ${
                          picked === e.date && !current
                            ? "shadow-[inset_0_0_0_2px_rgb(var(--accent))]"
                            : ""
                        }`}
                      >
                        <span className="text-[1.0625rem] font-bold leading-5">
                          {e.date}
                        </span>
                        <span
                          className={`text-[0.6875rem] font-semibold leading-4 ${
                            current ? "" : "text-fg-3"
                          }`}
                        >
                          {order ? `D${order}` : "\u00a0"}
                        </span>
                        {e.sp.trim() && (
                          <span
                            className={`absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full ${
                              current ? "bg-on-accent" : "bg-sun"
                            }`}
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-4 text-small text-fg-3">
                D1 to D5 are day orders. A dot marks an event or holiday, and
                days without a box have no classes.
              </p>
            </Card>

            <div>
              {selected && (
                <Card className="mt-3 p-5 lg:mt-0">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-heading">
                      {isToday(selected)
                        ? "Today"
                        : `${selected.day} ${selected.date}`}
                    </h2>
                    <Chip tone={Number(selected.dayo) ? "accent" : "quiet"}>
                      {Number(selected.dayo)
                        ? `Day order ${selected.dayo}`
                        : "No classes"}
                    </Chip>
                  </div>
                  <p className="mt-2 text-fg-2 [overflow-wrap:anywhere]">
                    {selected.sp.trim() || "Nothing on the academic calendar."}
                  </p>
                </Card>
              )}
              {events.length > 0 && (
                <>
                  <SectionTitle>
                    In {fullName(month).split(" ")[0]}
                  </SectionTitle>
                  <Card>
                    <ul className="divide-y divide-line/60 px-5">
                      {events.map((e) => (
                        <li
                          key={e.date}
                          className="flex items-center gap-4 py-3.5"
                        >
                          <span className="w-10 shrink-0 text-center font-display">
                            <span className="block text-heading">{e.date}</span>
                            <span className="block text-tiny text-fg-3">
                              {e.day}
                            </span>
                          </span>
                          <span className="min-w-0 [overflow-wrap:anywhere]">
                            {e.sp.trim()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </Card>
                </>
              )}
            </div>
          </div>
        )}
      </PageBody>
    </>
  );
}

function weekday(entry: Entry) {
  return Math.max(0, WEEK.indexOf(entry.day.trim().slice(0, 3)));
}

/** "Jan '26" -> "January 2026" */
function fullName(month: string) {
  const [short, year] = month.split(" '");
  const name = MONTHS.find((m) => m.startsWith(short));
  return name && year ? `${name} 20${year}` : month;
}

function describe(e: Entry, month: string) {
  return [
    `${e.day} ${e.date} ${fullName(month).split(" ")[0]}`,
    Number(e.dayo) ? `day order ${e.dayo}` : "no classes",
    e.sp.trim(),
  ]
    .filter(Boolean)
    .join(", ");
}
