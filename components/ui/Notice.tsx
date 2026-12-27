import { Check, CircleAlert } from "lucide-react";
import React from "react";

/** Inline message. `error` is the only tone that uses the red pen. */
export default function Notice({
  tone = "info",
  title,
  children,
}: {
  tone?: "info" | "error";
  title?: string;
  children?: React.ReactNode;
}) {
  const isError = tone === "error";
  const Icon = isError ? CircleAlert : Check;
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex gap-3 rounded-control p-4 text-small ${
        isError ? "bg-glow/15" : "bg-well"
      }`}
    >
      <Icon
        aria-hidden
        size={20}
        className={`shrink-0 ${isError ? "text-glow" : "text-accent"}`}
      />
      <div>
        {title && <p className="font-display text-body font-bold">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <div className="col-span-full">
      <Notice tone="error" title={`Couldn’t load your ${what}`}>
        <p>Check your connection, then refresh the page.</p>
      </Notice>
    </div>
  );
}
