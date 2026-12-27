"use client";
import Header from "@/components/Header";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LoadError } from "../ui/Notice";
import { TableSkeleton } from "../ui/Skeleton";
import Tabs from "../ui/Tabs";

export default function Planner() {
  const {
    data: codeData,
    loading: codeLoading,
    error: codeError,
  } = useFetchWithCache("/api/code", "cache_code", 1000 * 60 * 60);

  const formattedCodes = getPageData(codeData);

  // State management fixes
  const [path, setPath] = useState("Academic_Planner_2025_26_EVEN");

  const [changed, setChanged] = useState(false); // Moved to state instead of global variable

  const { data, loading, error } = useFetchWithCache(
    `/api/planner?code=${path}`,
    `cache_pl_${path}`,
    1000 * 60 * 60
  );

  const [month, setMonth] = useState(null); // Changed from false to null for clarity
  const lastElementRef = useRef(null);

  // Fixed async function - made it synchronous since it doesn't need to be async
  const setCurrentMonth = (data) => {
    if (!data) return;

    const currentMonth = getCurrentMonth();
    if (data[currentMonth]) {
      setMonth(currentMonth);
      return;
    }

    // Set to first available month if current month not found
    const firstMonth = Object.keys(data)[0];
    if (firstMonth) {
      setMonth(firstMonth);
    }
  };

  // Effects with proper dependencies
  useEffect(() => {
    setCurrentMonth(data);
  }, [data]);

  useLayoutEffect(() => {
    if (lastElementRef.current && !changed) {
      setChanged(true);
      lastElementRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [month, changed]);

  // Reset changed state when path changes
  useEffect(() => {
    setChanged(false);
  }, [path]);

  // Helper function with proper error handling
  const getSelectedCourseName = () => {
    if (!formattedCodes || formattedCodes.length === 0) return "";

    const selected = formattedCodes.find((course) => course.path === path);
    return selected ? selected.name : formattedCodes[0]?.name || "";
  };

  const months = data ? Object.keys(data) : [];

  return (
    <div>
      <div className="sticky top-0 z-[5] bg-paper">
        <Header title="Planner" />
        {months.length > 0 && (
          <Tabs
            label="Month"
            tabs={months.map((m) => ({ label: m.split(" ")[0], name: m }))}
            position={Math.max(0, months.indexOf(month))}
            onChange={(i) => setMonth(months[i])}
            className="md:max-w-xl"
          />
        )}
      </div>

      {!data &&
        (error || codeError ? <LoadError what="planner" /> : <TableSkeleton />)}

      {month && data?.[month] && (
        <table className="w-full">
          <thead className="text-left text-small text-ink-3">
            <tr className="border-b border-rule">
              <th className="py-2 pl-5 font-medium md:pl-10">Date</th>
              <th className="px-3 py-2 font-medium">Details</th>
              <th className="whitespace-nowrap py-2 pr-5 text-right font-medium md:pr-10">
                Day order
              </th>
            </tr>
          </thead>
          <tbody>
            {data[month].map((entry, i) => {
              if (!entry.date) return null;

              const isToday =
                i + 1 === getCurrentDate() && month === getCurrentMonth();
              const isOff = !Number(entry.dayo);

              return (
                <tr
                  key={`entry-${i}`}
                  ref={isToday ? lastElementRef : null}
                  aria-current={isToday ? "date" : undefined}
                  className={`border-b border-rule ${
                    isToday
                      ? "bg-marker text-on-marker"
                      : isOff
                        ? "bg-sunken/50 text-ink-3"
                        : ""
                  }`}
                >
                  <td className="w-24 whitespace-nowrap py-2.5 pl-5 md:w-32 md:pl-10">
                    <span className="inline-block w-7 font-condensed text-heading">
                      {entry.date}
                    </span>
                    <span className="text-small">{entry.day}</span>
                  </td>
                  <td
                    className={`px-3 py-2.5 [overflow-wrap:anywhere] ${
                      isToday ? "" : "text-ink"
                    }`}
                  >
                    {entry.sp}
                    {isToday && (
                      <strong className="font-semibold">
                        {entry.sp ? " · " : ""}Today
                      </strong>
                    )}
                  </td>
                  <td className="py-2.5 pr-5 text-right font-condensed text-heading md:pr-10">
                    {isOff ? "–" : entry.dayo}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

function getCurrentMonth() {
  const now = new Date();
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[now.getMonth()];
  const year = now.getFullYear().toString().substr(-2); // Get the last two digits of the year
  return `${month} '${year}`;
}
function getCurrentDate() {
  const now = new Date();
  return now.getDate();
}

function getPageData(data) {
  return data?.APPPAGES?.["Academic_Reports"]?.COMPONENTS?.map((e) => {
    return {
      name: e?.COMPLINKNAME.split("Academic_Planner_")[1].replace(/_/g, " "),
      path: e?.COMPLINKNAME,
    };
  });
}
