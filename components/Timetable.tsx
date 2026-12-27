"use client";

import { delCookie, fetchWithCache } from "@/utils/helpers";
import cookie from "js-cookie";
import dynamic from "next/dynamic";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./Header";
import HorizontalScroll from "./HorizontalScroll";
import Spinner from "./spinner";
import { screenClass } from "./SwipePage";
import Tablecard, { toMinutes } from "./Tablecard";
import { TableSkeleton } from "./ui/Skeleton";
import Tabs from "./ui/Tabs";

const DownloadTimetable = dynamic(() => import("./DownloadTimetable"));

const TOTAL_DAYS = 5;
const MIN_BREAK_MINUTES = 15;
const INITIAL_LOADING_TEXT = "Updating day order..";

export default function Timetable({ tm = false, section }) {
  const [dayOrder, setDayOrder] = useState("1");
  const [loading, setLoading] = useState(INITIAL_LOADING_TEXT);
  const [isLoading, setIsLoading] = useState(false);
  const [data, setData] = useState(tm);
  const [position, setPosition] = useState(0);
  const [percentage, setPercentage] = useState(0);

  const fetchDayOrder = useCallback(async () => {
    try {
      //change to cached fetch
      const today = new Date().toDateString();
      await fetchWithCache(
        `/api/dayorder?date=${today}`,
        { cache: "no-store", next: { revalidate: 1 } },
        "cache_do_" + today,
        {
          setState: (response) => {
            const data = response;
            if (!data || !data.do) {
              setLoading("No day order available");
              setDayOrder("No day order available");
              return;
            }
            setLoading("");
            if (data.do === "N") {
              setDayOrder("No day order");
              return;
            }
            const newPosition = Number(data.do) - 1;
            setPosition(newPosition);
            setDayOrder(data.do);
          },
        }
      );
    } catch (error) {
      console.error("Error fetching day order:", error);
      setLoading("Error loading day order");
    }
  }, []);

  const initializeCookies = useCallback(() => {
    try {
      const userDataString = localStorage.getItem("cache_user");
      if (!userDataString) return;

      const userData = JSON.parse(userDataString);

      if (!cookie.get("regno")) {
        cookie.set("regno", userData.roll);
      }

      if (!cookie.get("section")) {
        cookie.set("section", userData.section);
      }
    } catch (error) {
      console.error("Error initializing cookies:", error);
    }
  }, []);

  const fetchTimetableData = useCallback(async () => {
    try {
      setIsLoading(true);

      // Check local cache first
      const cachedData = localStorage.getItem("cache_tm");
      if (cachedData && cachedData !== "undefined") {
        setData(JSON.parse(cachedData));
      }

      await fetchWithCache(
        "/api/timetable",
        { cache: "no-store", next: { revalidate: 1 } },
        "cache_tm",
        {
          setState: (response) => {
            setIsLoading(false);
            setData(response.data || []);
          },
        }
      );
    } catch (error) {
      if (error?.error === "Invalid cookie") {
        delCookie();
      }
      console.error("Error fetching timetable:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tm) {
      setData(tm);
      return;
    }

    initializeCookies();
    fetchDayOrder();
    fetchTimetableData();
    clearOldDayOrder();
  }, [tm, initializeCookies, fetchDayOrder, fetchTimetableData]);

  const today = Number(dayOrder);

  const timetableContent = useMemo(() => {
    if (!data) return null;
    return Object.values(formatData(data)).map((day, index) => {
      const slots = Object.entries(day);
      if (slots.length === 0) {
        return (
          <p key={index} className="p-5 text-ink-2 md:px-10">
            No classes on day order {index + 1}.
          </p>
        );
      }
      return (
        <ol key={index}>
          {slots.map(([time, { title, type, room }], i) => (
            <React.Fragment key={time}>
              {i > 0 && <Break from={slots[i - 1][0]} to={time} />}
              <Tablecard
                time={time}
                title={title}
                type={type}
                room={room}
                isDay={!loading && today === index + 1}
              />
            </React.Fragment>
          ))}
        </ol>
      );
    });
  }, [data, today, loading]);

  const dayTabs = Array.from({ length: TOTAL_DAYS }).map((_, i) => ({
    name: `Day order ${i + 1}`,
    label:
      !tm && !loading && today === i + 1 ? (
        <span className="rounded-control bg-marker px-3 py-1 text-on-marker">
          {i + 1}
        </span>
      ) : (
        i + 1
      ),
  }));

  return (
    <div className={screenClass}>
      <Header title="Timetable" />
      <div className="flex shrink-0 items-center justify-between pl-5 pr-2 md:px-10">
        <p className="text-ink-2">
          {tm ? (
            "Day order not available"
          ) : loading === INITIAL_LOADING_TEXT ? (
            <Spinner text={loading} />
          ) : loading ? (
            loading
          ) : today ? (
            `Today is day order ${today}`
          ) : (
            `${dayOrder} today`
          )}
        </p>
        <DownloadTimetable timetable={data} section={section} />
      </div>
      <Tabs
        label="Day order"
        tabs={dayTabs}
        position={position}
        percentage={data ? percentage : undefined}
        onChange={setPosition}
        className="md:max-w-md"
      />
      {data ? (
        <HorizontalScroll
          position={position}
          setPosition={setPosition}
          setPercentage={setPercentage}
          elements={timetableContent}
        />
      ) : (
        isLoading && <TableSkeleton />
      )}
    </div>
  );
}

function Break({ from, to }) {
  const gap = toMinutes(to.split(" - ")[0]) - toMinutes(from.split(" - ")[1]);
  if (gap < MIN_BREAK_MINUTES) return null;
  const hours = Math.floor(gap / 60);
  const minutes = gap % 60;
  return (
    <li className="border-b border-rule bg-sunken/50 px-5 py-2 pl-[6.25rem] text-small text-ink-3 md:pl-[7.5rem]">
      {[hours && `${hours} h`, minutes && `${minutes} min`]
        .filter(Boolean)
        .join(" ")}{" "}
      free
    </li>
  );
}

function formatData(data): Record<string, Record<string, any>> {
  const formattedData = {};
  for (const key in data) {
    const formattedDay = {};
    const day = data[key];
    let prevTime = null;
    for (const time in day) {
      const timeData = day[time];
      const [startTime, endTime] = time?.split(" - ");
      const prevEndTime = prevTime?.split(" - ")[1];
      const prevStartTime = prevTime?.split(" - ")[0];
      const prevTimeData = prevTime ? day[prevTime] : {};
      if (startTime === prevEndTime && timeData.code === prevTimeData.code) {
        delete formattedDay[prevTime];
        formattedDay[`${prevStartTime} - ${endTime}`] = timeData;
      } else {
        formattedDay[time] = timeData;
      }
      prevTime = time;
    }
    formattedData[key] = formattedDay;
  }
  return formattedData;
}

function clearOldDayOrder() {
  const today = new Date().toDateString();
  const allKeys = Object.keys(localStorage);
  allKeys.forEach((key) => {
    if (key.startsWith("cache_do_") && !key.includes(today)) {
      localStorage.removeItem(key);
    }
  });
}
