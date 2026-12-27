import { LoaderCircle } from "lucide-react";
import React from "react";

export default function Spinner({ text = "" }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <LoaderCircle aria-hidden className="h-5 w-5 animate-spin" />
      {text || <span className="sr-only">Loading</span>}
    </span>
  );
}
