import React from "react";
import Scene from "./Scene";

/** Title over a short stretch of mountains. Used where the page has no chart. */
export default function PageHeader({
  title,
  subtitle,
  action,
  orbAt,
}: {
  title: string;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  /** Moves the moon out of the way of the action. */
  orbAt?: number;
}) {
  return (
    <header className="relative">
      <Scene height={210} orbAt={orbAt} />
      <div className="absolute inset-x-0 top-0 mx-auto flex max-w-6xl items-start justify-between px-5 pt-7 md:px-10 md:pt-10">
        <div>
          <h1 className="font-display text-title">{title}</h1>
          {subtitle && <p className="mt-1 font-medium text-fg">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

/** Keeps every page on the same column, clear of the dock. */
export function PageBody({ className = "", ...props }) {
  return (
    <div
      className={`relative mx-auto max-w-6xl px-4 pb-10 md:px-10 ${className}`}
      {...props}
    />
  );
}
