import React from "react";
import Card from "./Card";

const Bar = ({ className }) => (
  <div className={`rounded-full bg-well ${className}`} />
);

/** Stand-ins for a list of cards. The caller lays them out like the real ones. */
export default function CardSkeletons({ count = 4 }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="flex animate-pulse gap-4 p-5">
          <div className="grow">
            <Bar className="h-5 w-3/4" />
            <Bar className="mt-3 h-4 w-1/2" />
            <Bar className="mt-5 h-7 w-28" />
          </div>
          <Bar className="h-[4.5rem] w-[4.5rem] shrink-0" />
          {i === 0 && (
            <span role="status" className="sr-only">
              Loading
            </span>
          )}
        </Card>
      ))}
    </>
  );
}
