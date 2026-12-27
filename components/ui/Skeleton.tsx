import React from "react";

const Bar = ({ className }) => <div className={`bg-sunken ${className}`} />;

const Loading = ({ children }) => (
  <div role="status" className="animate-pulse">
    <span className="sr-only">Loading</span>
    {children}
  </div>
);

export function RegisterSkeleton({ rows = 5 }) {
  return (
    <Loading>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border-b border-rule px-5 py-5 md:px-10">
          <div className="flex justify-between gap-6">
            <div className="grow">
              <Bar className="h-5 w-3/5" />
              <Bar className="mt-2 h-4 w-2/5" />
            </div>
            <Bar className="h-10 w-12" />
          </div>
          <Bar className="mt-5 h-2 w-full" />
        </div>
      ))}
    </Loading>
  );
}

export function TableSkeleton({ rows = 12 }) {
  return (
    <Loading>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex gap-6 border-b border-rule px-5 py-3 md:px-10"
        >
          <Bar className="h-5 w-10" />
          <Bar className="h-5 grow" />
          <Bar className="h-5 w-5" />
        </div>
      ))}
    </Loading>
  );
}
