import React from "react";
import Card from "./ui/Card";

/** One course's marks. Each test's segment is as wide as the marks it carries. */
export default function MarkCard({ data }) {
  const [obtained, outOf] = data.total ? data.total.split("/") : [];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-heading">{data.name}</h2>
          <p className="mt-1 text-small text-fg-3">
            {data.code}
            {data.credit && ` · ${data.credit} credits`}
          </p>
        </div>
        {data.total && (
          <p className="shrink-0 text-right font-display">
            <span className="text-title">{trim(obtained)}</span>
            <span className="text-small font-bold text-fg-3">
              {" "}
              / {trim(outOf)}
            </span>
          </p>
        )}
      </div>

      {data.marks.length > 0 ? (
        <dl className="mt-5 flex flex-wrap gap-x-1.5 gap-y-4">
          {data.marks.map((e, i) => {
            const isScore = isNumber(e.mark);
            const share = isScore
              ? (Number(e.mark) / Number(e.total)) * 100
              : 0;
            return (
              <div
                key={i}
                className="min-w-[4.5rem]"
                style={{ flexGrow: Number(e.total) || 1, flexBasis: 0 }}
              >
                <div
                  aria-hidden
                  className={`h-3 overflow-hidden rounded-full ${isScore ? "bg-well" : "bg-glow/25"}`}
                >
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${share}%` }}
                  />
                </div>
                <dt className="mt-2 text-small text-fg-3">{e.name}</dt>
                <dd className="font-display font-bold">
                  <span className={isScore ? "" : "text-glow"}>
                    {isScore ? trim(e.mark) : e.mark.trim() || "–"}
                  </span>
                  <span className="text-small text-fg-3">
                    {" "}
                    / {trim(e.total)}
                  </span>
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="mt-4 text-small text-fg-2">No marks published yet.</p>
      )}
    </Card>
  );
}

const isNumber = (value: string) =>
  value.trim() !== "" && !isNaN(Number(value));

/** "12.60" -> "12.6", "5.00" -> "5"; anything that is not a number is left alone. */
function trim(value) {
  return isNaN(Number(value)) ? value : String(Number(value));
}
