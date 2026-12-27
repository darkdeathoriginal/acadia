"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import useSwipe from "@/hooks/useSwipe";
import { acronym, REQUIRED } from "@/lib/attendance";
import React, { useMemo, useState } from "react";
import SubjectCard from "../SubjectCard";
import SubjectSheet from "../SubjectSheet";
import { PageBody } from "../PageHeader";
import Scene from "../Scene";
import { LoadError } from "../ui/Notice";
import Segmented from "../ui/Segmented";
import CardSkeletons from "../ui/Skeleton";

export default function Attendance() {
  const { data, loading, error } = useFetchWithCache(
    "/api/attendance",
    "cache_at",
  );
  const [tab, setTab] = useState(0);
  const [selected, setSelected] = useState(null);
  const swipe = useSwipe((d) => setTab((t) => Math.max(0, Math.min(1, t + d))));

  const subjects = useMemo(
    () => data?.filter((e) => (e.slot === "LAB") === (tab === 1)),
    [data, tab],
  );
  const peaks = useMemo(
    () =>
      subjects?.map((e) => ({
        label: acronym(e.title),
        // Before the first class a subject sits on the line, neither safe nor short
        caption: e.conducted ? String(Math.floor(Number(e.percetage))) : "–",
        value: e.conducted ? Number(e.percetage) : REQUIRED,
      })),
    [subjects],
  );

  const sum = (key: string) =>
    (subjects ?? []).reduce((total, e) => total + Number(e[key]), 0);
  const conducted = sum("conducted");
  const overall = conducted
    ? Math.floor(((conducted - sum("absent")) / conducted) * 100)
    : null;
  const short = subjects?.filter((e) => e.margin < 0).length;

  return (
    <div {...swipe}>
      <header className="relative">
        <Scene
          key={tab}
          height={430}
          peaks={peaks?.length ? peaks : undefined}
          snowlineAt={peaks?.length ? REQUIRED : undefined}
          onSelect={(i) => setSelected(subjects[i])}
          label={
            peaks?.length
              ? `Attendance by subject: ${subjects
                  .map((e) => `${e.title} ${e.percetage}%`)
                  .join(", ")}. The snow line is ${REQUIRED}%.`
              : undefined
          }
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-6xl px-5 pt-7 md:px-10 md:pt-10">
          <h1 className="font-display text-heading">Attendance</h1>
          {overall !== null && (
            <>
              <p className="mt-3 font-display text-hero">
                {overall}
                <span className="text-[2rem] tracking-normal">%</span>
              </p>
              <p className="mt-1 font-medium">
                {short
                  ? `${short} ${short === 1 ? "subject is" : "subjects are"} under ${REQUIRED}%`
                  : `No subject is under ${REQUIRED}%`}
              </p>
            </>
          )}
        </div>
      </header>

      <PageBody>
        <Segmented
          label="Course type"
          options={["Theory", "Practical"]}
          value={tab}
          onChange={setTab}
          className="mb-5 mt-3 md:max-w-sm"
        />
        <div
          key={tab}
          className="enter grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4 2xl:grid-cols-3"
        >
          {subjects?.map((e, i) => (
            <SubjectCard
              key={i + e.code + e.slot}
              data={e}
              onOpen={() => setSelected(e)}
            />
          ))}
          {!data && loading && <CardSkeletons />}
          {!data && !loading && error && <LoadError what="attendance" />}
          {subjects?.length === 0 && (
            <p className="px-1 text-fg-2">
              No {tab ? "practical" : "theory"} courses yet.
            </p>
          )}
        </div>
      </PageBody>

      <SubjectSheet subject={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
