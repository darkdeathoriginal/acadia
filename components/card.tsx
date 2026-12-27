import { ExternalLink } from "lucide-react";
import Link from "next/link";
import React from "react";
import Meter from "./ui/Meter";

const REQUIRED_PERCENTAGE = 75;

/** One subject in the attendance register. */
export default function Card({ data }) {
  const percentage = Number(data.percetage);
  const short = data.margin < 0;

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-4 border-b border-rule px-5 py-5 md:px-10 lg:grid-cols-[minmax(0,1fr)_20rem_6rem] lg:items-center lg:gap-x-12">
      <div>
        <h2 className="text-heading">{data.title}</h2>
        <p className="mt-0.5 text-small text-ink-3">
          {data.code}
          <span aria-hidden> · </span>
          <Link
            href={
              "https://www.srmist.edu.in/?s=" + data.faculty.split(".").at(-1)
            }
            target="_blank"
            className="text-ink-2 hover:text-pen hover:underline"
          >
            {data.faculty}
            <ExternalLink
              aria-hidden
              className="-mt-0.5 ml-1 inline h-3.5 w-3.5"
            />
          </Link>
        </p>
      </div>

      <p
        className={`text-right lg:order-last ${short ? "text-redpen" : "text-ink"}`}
      >
        <span className="block font-condensed text-figure">
          {Math.abs(data.margin)}
        </span>
        <span className="text-small font-medium">
          {short ? "required" : "margin"}
        </span>
      </p>

      <div className="col-span-2 lg:col-span-1">
        <Meter
          value={percentage}
          threshold={REQUIRED_PERCENTAGE}
          label={`${data.title} attendance`}
        />
        <div className="mt-2.5 flex justify-between text-small text-ink-2">
          <span
            className={`font-semibold ${short ? "text-redpen" : "text-ink"}`}
          >
            {percentage}%
          </span>
          <span>
            {Number(data.conducted) - Number(data.absent)} present,{" "}
            {data.absent} absent of {data.conducted}
          </span>
        </div>
      </div>
    </li>
  );
}
