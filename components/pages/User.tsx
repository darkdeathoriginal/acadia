"use client";
import useFetchWithCache from "@/hooks/useFetchWithCache";
import { community, tools } from "@/lib/nav";
import { getThemeChoice, setThemeChoice, ThemeChoice } from "@/lib/theme";
import { delCookie } from "@/utils/helpers";
import { ChevronRight, LogOut, Monitor, Moon, Sun } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { PageBody } from "../PageHeader";
import Scene from "../Scene";
import Button from "../ui/Button";
import Card, { SectionTitle } from "../ui/Card";
import { LoadError } from "../ui/Notice";
import Segmented from "../ui/Segmented";
import CardSkeletons from "../ui/Skeleton";

const THEMES: { id: ThemeChoice; name: string; icon: any }[] = [
  { id: "system", name: "Auto", icon: Monitor },
  { id: "light", name: "Light", icon: Sun },
  { id: "dark", name: "Dark", icon: Moon },
];

export default function User() {
  const { data, loading, error } = useFetchWithCache(
    "/api/user",
    "cache_us",
    1000 * 60 * 60,
  );
  const [theme, setTheme] = useState(0);
  useEffect(
    () => setTheme(THEMES.findIndex((t) => t.id === getThemeChoice())),
    [],
  );

  return (
    <PageBody className="pt-7 md:pt-10">
      <h1 className="mb-5 px-1 font-display text-title">More</h1>
      <div className="grid grid-cols-1 items-start gap-x-6 lg:grid-cols-[26rem_1fr]">
        <section>
          {data ? (
            <IdCard data={data} />
          ) : loading ? (
            <CardSkeletons count={1} />
          ) : (
            error && <LoadError what="details" />
          )}

          <SectionTitle>Theme</SectionTitle>
          <Segmented
            label="Theme"
            options={THEMES.map(({ name, icon: Icon }) => (
              <React.Fragment key={name}>
                <Icon size={17} aria-hidden />
                {name}
              </React.Fragment>
            ))}
            value={theme}
            onChange={(i) => {
              setTheme(i);
              setThemeChoice(THEMES[i].id);
            }}
          />
        </section>

        <section className="lg:[&>:first-child]:mt-0">
          <SectionTitle>Tools</SectionTitle>
          <ul className="enter grid grid-cols-2 gap-3">
            {tools.map(({ title, note, link, icon: Icon }) => (
              <li key={link}>
                <Link
                  href={link}
                  prefetch={false}
                  className="flex h-full flex-col rounded-card bg-card p-5 shadow-card transition hover:brightness-110 active:scale-[0.98]"
                >
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-control bg-accent/15 text-accent">
                    <Icon size={22} aria-hidden />
                  </span>
                  <span className="font-display font-bold leading-5">
                    {title}
                  </span>
                  <span className="mt-1 text-small text-fg-3">{note}</span>
                </Link>
              </li>
            ))}
          </ul>

          <SectionTitle>Community</SectionTitle>
          <Card>
            <ul className="divide-y divide-line/60 px-5">
              {community.map(({ title, link, icon: Icon }) => (
                <li key={link}>
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-14 items-center gap-3 font-medium hover:text-accent"
                  >
                    <Icon size={20} aria-hidden className="text-fg-3" />
                    <span className="grow">{title}</span>
                    <ChevronRight size={18} aria-hidden className="text-fg-3" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>

          <Button
            variant="secondary"
            className="mt-6 w-full"
            onClick={() => delCookie()}
          >
            <LogOut size={18} aria-hidden />
            Log out
          </Button>
        </section>
      </div>
    </PageBody>
  );
}

function IdCard({ data }) {
  const facts = [
    ["Semester", data.semester],
    ["Section", data.section],
    ["Batch", data.batch],
  ].filter(([, value]) => value);

  return (
    <Card className="overflow-hidden">
      <Scene height={170} fadeTo="card" />
      <div className="relative -mt-6 p-6 pt-0">
        <h2 className="font-display text-[1.625rem] font-extrabold leading-8 tracking-tight">
          {data.name}
        </h2>
        <p className="mt-1 font-medium text-accent">{data.roll}</p>
        <p className="mt-3 text-fg-2">
          {[data.program, data.department].filter(Boolean).join(", ")}
        </p>
        <dl className="mt-5 flex gap-8">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-small text-fg-3">{label}</dt>
              <dd className="font-display text-heading">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}
