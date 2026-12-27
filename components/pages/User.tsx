"use client";
import Header from "@/components/Header";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import { delCookie } from "@/utils/helpers";
import React from "react";
import ThemeSelect from "../ThemeSelect";
import Button from "../ui/Button";
import { LoadError } from "../ui/Notice";
import { TableSkeleton } from "../ui/Skeleton";

export default function User() {
  const { data, loading, error } = useFetchWithCache(
    "/api/user",
    "cache_us",
    1000 * 60 * 60
  );

  const details = data && [
    ["Name", data.name],
    ["Register number", data.roll],
    ["Programme", data.program],
    ["Department", data.department],
    ["Semester", data.semester],
    ["Section", data.section],
  ];

  return (
    <>
      <Header title="User" />
      {details ? (
        <dl className="border-t border-rule">
          {details
            .filter(([, value]) => value)
            .map(([label, value]) => (
              <div
                key={label}
                className="border-b border-rule px-5 py-3 md:grid md:grid-cols-[12rem_1fr] md:px-10"
              >
                <dt className="text-small text-ink-3 md:text-body">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
        </dl>
      ) : loading ? (
        <TableSkeleton rows={5} />
      ) : (
        error && <LoadError what="details" />
      )}
      <div className="flex max-w-sm flex-col gap-6 px-5 py-8 md:px-10">
        <ThemeSelect />
        <Button variant="secondary" onClick={() => delCookie()}>
          Log out
        </Button>
      </div>
    </>
  );
}
