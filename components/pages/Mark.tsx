"use client";
import MarkCard from "@/components/markCard";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import React from "react";
import SwipePage from "../SwipePage";

export default function Mark() {
  const { data, loading, error } = useFetchWithCache("/api/mark", "cache_mk");
  const rows = (practical: boolean) =>
    data
      ?.filter((e) => (e.type === "Practical") === practical)
      .map((e, i) => <MarkCard data={e} key={i} />);

  return (
    <SwipePage
      title="Marks"
      what="marks"
      loading={loading}
      error={error}
      theory={rows(false)}
      practical={rows(true)}
    />
  );
}
