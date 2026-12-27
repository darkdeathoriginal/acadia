import React from "react";
import Meter from "./ui/Meter";

/** One course in the marks register. */
export default function MarkCard({ data }) {
  const [obtained, outOf] = data.total ? data.total.split("/") : [];

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-4 border-b border-rule px-5 py-5 md:px-10 lg:grid-cols-[minmax(0,1fr)_26rem_6rem] lg:items-center lg:gap-x-12">
      <div>
        <h2 className="text-heading">{data.name}</h2>
        <p className="mt-0.5 text-small text-ink-3">
          {data.code}
          {data.credit && ` · ${data.credit} credits`}
        </p>
      </div>

      {data.total && (
        <p className="text-right lg:order-last">
          <span className="block font-condensed text-figure">
            {trim(obtained)}
          </span>
          <span className="text-small font-medium text-ink-2">
            of {trim(outOf)}
          </span>
        </p>
      )}

      {data.marks.length > 0 ? (
        <dl className="col-span-2 grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-x-5 gap-y-4 lg:col-span-1">
          {data.marks.map((e, i) => {
            const isScore = e.mark.trim() !== "" && !isNaN(Number(e.mark));
            return (
              <div key={i}>
                <dt className="text-small text-ink-3">{e.name}</dt>
                <dd>
                  <span
                    className={`font-semibold ${isScore ? "" : "text-redpen"}`}
                  >
                    {isScore ? trim(e.mark) : e.mark}
                  </span>
                  <span className="text-small text-ink-3">
                    {" "}
                    / {trim(e.total)}
                  </span>
                  <Meter
                    className="mt-1 h-1"
                    value={
                      isScore ? (Number(e.mark) / Number(e.total)) * 100 : 0
                    }
                    label={`${e.name} score`}
                  />
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="col-span-2 text-small text-ink-2 lg:col-span-1">
          No marks published yet.
        </p>
      )}
    </li>
  );
}

/** "12.60" -> "12.6", "5.00" -> "5"; anything that is not a number is left alone. */
function trim(value) {
  return isNaN(Number(value)) ? value : String(Number(value));
}
