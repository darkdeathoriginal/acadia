import React, { useState } from "react";
import Header from "./Header";
import HorizontalScroll from "./HorizontalScroll";
import { LoadError } from "./ui/Notice";
import { RegisterSkeleton } from "./ui/Skeleton";
import Tabs from "./ui/Tabs";

/** Fills the viewport above the bottom bar, so each panel scrolls on its own. */
export const screenClass =
  "flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] flex-col overflow-hidden md:h-[100dvh]";

/** The Attendance and Marks layout: a Theory and a Practical register, side by side. */
export default function SwipePage({
  title,
  what,
  loading,
  error,
  theory,
  practical,
}: {
  title: string;
  what: string;
  loading: boolean;
  error: unknown;
  theory?: React.ReactNode[];
  practical?: React.ReactNode[];
}) {
  const [position, setPosition] = useState(0);
  const [percentage, setPercentage] = useState(0);

  const panel = (key: string, rows: React.ReactNode[]) =>
    rows.length ? (
      <ul key={key}>{rows}</ul>
    ) : (
      <p key={key} className="p-5 text-ink-2 md:px-10">
        No {key} courses yet.
      </p>
    );

  return (
    <div className={screenClass}>
      <Header title={title} />
      <Tabs
        label="Course type"
        tabs={[{ label: "Theory" }, { label: "Practical" }]}
        position={position}
        percentage={percentage}
        onChange={setPosition}
        className="md:max-w-xs"
      />
      {theory && practical ? (
        <HorizontalScroll
          position={position}
          setPosition={setPosition}
          setPercentage={setPercentage}
          elements={[panel("theory", theory), panel("practical", practical)]}
        />
      ) : loading ? (
        <RegisterSkeleton />
      ) : (
        Boolean(error) && <LoadError what={what} />
      )}
    </div>
  );
}
