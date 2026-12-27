"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import useSwipe from "@/hooks/useSwipe";
import { acronym } from "@/lib/attendance";
import React, { useMemo, useState } from "react";
import MarkCard from "../MarkCard";
import { PageBody } from "../PageHeader";
import Scene from "../Scene";
import { LoadError } from "../ui/Notice";
import Segmented from "../ui/Segmented";
import CardSkeletons from "../ui/Skeleton";

export default function Mark() {
  const { data, loading, error } = useFetchWithCache("/api/mark", "cache_mk");
  const [tab, setTab] = useState(0);
  const swipe = useSwipe((d) => setTab((t) => Math.max(0, Math.min(1, t + d))));

  const courses = useMemo(
    () => data?.filter((e) => (e.type === "Practical") === (tab === 1)),
    [data, tab],
  );
  const graded = useMemo(
    () =>
      (courses ?? [])
        .filter((e) => e.total)
        .map((e) => {
          const [obtained, outOf] = e.total.split("/").map(Number);
          return { title: e.name, obtained, outOf };
        })
        .filter((e) => e.outOf > 0),
    [courses],
  );
  const peaks = useMemo(
    () =>
      graded.map((e) => {
        const value = (e.obtained / e.outOf) * 100;
        return {
          label: acronym(e.title),
          caption: String(Math.round(value)),
          value,
        };
      }),
    [graded],
  );
  const obtained = graded.reduce((t, e) => t + e.obtained, 0);
  const outOf = graded.reduce((t, e) => t + e.outOf, 0);

  return (
    <div {...swipe}>
      <header className="relative">
        <Scene
          key={tab}
          height={430}
          peaks={peaks.length ? peaks : undefined}
          label={
            peaks.length
              ? `Marks by course: ${graded
                  .map((e) => `${e.title} ${e.obtained} of ${e.outOf}`)
                  .join(", ")}.`
              : undefined
          }
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-6xl px-5 pt-7 md:px-10 md:pt-10">
          <h1 className="font-display text-heading">Marks</h1>
          {outOf > 0 && (
            <>
              <p className="mt-3 font-display text-hero">
                {Math.round((obtained / outOf) * 100)}
                <span className="text-[2rem] tracking-normal">%</span>
              </p>
              <p className="mt-1 font-medium">
                {Number(obtained.toFixed(2))} of {outOf} marks so far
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
          className="enter grid grid-cols-1 items-start gap-3 lg:grid-cols-2 lg:gap-4"
        >
          {courses?.map((e, i) => (
            <MarkCard data={e} key={i} />
          ))}
          {!data && loading && <CardSkeletons />}
          {!data && !loading && error && <LoadError what="marks" />}
          {courses?.length === 0 && (
            <p className="px-1 text-fg-2">
              No {tab ? "practical" : "theory"} marks yet.
            </p>
          )}
        </div>
      </PageBody>
    </div>
  );
}
