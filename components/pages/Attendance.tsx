"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import React from "react";
import Card from "../card";
import SwipePage from "../SwipePage";

export default function Attendance() {
  const { data, loading, error } = useFetchWithCache(
    "/api/attendance",
    "cache_at"
  );
  const rows = (lab: boolean) =>
    data
      ?.filter((e) => (e.slot === "LAB") === lab)
      .map((e, i) => <Card data={e} key={i + e.code + e.slot} />);

  return (
    <SwipePage
      title="Attendance"
      what="attendance"
      loading={loading}
      error={error}
      theory={rows(false)}
      practical={rows(true)}
    />
  );
}
