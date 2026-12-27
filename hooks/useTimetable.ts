import { toDays } from "@/lib/day";
import { delCookie, fetchWithCache } from "@/utils/helpers";
import cookie from "js-cookie";
import { useCallback, useEffect, useMemo, useState } from "react";

type DayOrder =
  | { state: "loading" | "none" | "unavailable" | "error"; value: null }
  | { state: "ready"; value: number };

/** The student's timetable and today's day order, both cached on the device. */
export default function useTimetable() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [dayOrder, setDayOrder] = useState<DayOrder>({
    state: "loading",
    value: null,
  });

  const fetchDayOrder = useCallback(async () => {
    try {
      const today = new Date().toDateString();
      await fetchWithCache(
        `/api/dayorder?date=${today}`,
        { cache: "no-store", next: { revalidate: 1 } } as RequestInit,
        "cache_do_" + today,
        {
          setState: (response) => {
            if (!response?.do) {
              setDayOrder({ state: "unavailable", value: null });
            } else if (response.do === "N") {
              setDayOrder({ state: "none", value: null });
            } else {
              setDayOrder({ state: "ready", value: Number(response.do) });
            }
          },
        },
      );
    } catch (error) {
      console.error("Error fetching day order:", error);
      setDayOrder({ state: "error", value: null });
    }
  }, []);

  const fetchTimetable = useCallback(async () => {
    try {
      // Show the saved copy first, even if it is old
      const cached = localStorage.getItem("cache_tm");
      if (cached && cached !== "undefined") {
        setData(JSON.parse(cached).data ?? null);
      }
      await fetchWithCache(
        "/api/timetable",
        { cache: "no-store", next: { revalidate: 1 } } as RequestInit,
        "cache_tm",
        {
          setState: (response) => {
            setLoading(false);
            setData(response.data || {});
          },
        },
      );
    } catch (error) {
      if (error?.error === "Invalid cookie") {
        delCookie();
      }
      console.error("Error fetching timetable:", error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initializeCookies();
    fetchDayOrder();
    fetchTimetable();
    clearOldDayOrder();
  }, [fetchDayOrder, fetchTimetable]);

  const days = useMemo(() => (data ? toDays(data) : null), [data]);

  return { data, days, dayOrder, loading, failed };
}

function initializeCookies() {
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
}

function clearOldDayOrder() {
  const today = new Date().toDateString();
  Object.keys(localStorage).forEach((key) => {
    if (key.startsWith("cache_do_") && !key.includes(today)) {
      localStorage.removeItem(key);
    }
  });
}
