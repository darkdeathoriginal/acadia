"use client";

import { Plus, Trash2 } from "lucide-react";
import React, { useState } from "react";
import PageHeader, { PageBody } from "../PageHeader";
import Button, { IconButton } from "../ui/Button";
import Card from "../ui/Card";
import { Select } from "../ui/Field";
import Ring from "../ui/Ring";

const GRADES = [
  ["O", 10],
  ["A+", 9],
  ["A", 8],
  ["B+", 7],
  ["B", 6],
  ["C", 5],
] as const;

type Row = { id: number; grade: string; credits: string };

const emptyRows = (): Row[] =>
  Array.from({ length: 6 }, (_, id) => ({ id, grade: "0", credits: "0" }));

export default function CgpaCalculator() {
  const [rows, setRows] = useState<Row[]>(emptyRows);

  // Courses without a grade, or graded P or F, don't count towards the average.
  const counted = rows.filter((r) => Number(r.grade) && Number(r.credits));
  const credits = counted.reduce((t, r) => t + Number(r.credits), 0);
  const points = counted.reduce(
    (t, r) => t + Number(r.grade) * Number(r.credits),
    0,
  );
  const cgpa = credits ? points / credits : 0;

  const update = (id: number, change: Partial<Row>) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, ...change } : r)));

  return (
    <>
      <PageHeader title="CGPA calculator" />
      <PageBody className="-mt-16">
        <div className="grid items-start gap-3 lg:grid-cols-[20rem_1fr] lg:gap-6">
          <Card className="z-10 flex items-center gap-5 p-5 lg:sticky lg:top-6 lg:flex-col lg:py-8 lg:text-center">
            <Ring value={cgpa * 10} size={116} stroke={12}>
              <span className="text-[1.75rem] tracking-tight">
                {credits ? cgpa.toFixed(2) : "–"}
              </span>
            </Ring>
            <div aria-live="polite">
              <h2 className="font-display text-heading">
                {credits ? `CGPA ${cgpa.toFixed(2)}` : "Add your grades"}
              </h2>
              <p className="mt-1 text-small text-fg-2">
                {credits
                  ? `${counted.length} ${
                      counted.length === 1 ? "course" : "courses"
                    }, ${credits} credits`
                  : "Your CGPA updates as you go."}
              </p>
            </div>
          </Card>

          <div>
            <ol className="flex flex-col gap-2.5">
              {rows.map((row, i) => (
                <li key={row.id}>
                  <Card className="flex items-center gap-2.5 p-2.5 pl-4">
                    <span className="w-5 font-display font-bold text-fg-3">
                      {i + 1}
                    </span>
                    <div className="grid grow grid-cols-2 gap-2.5">
                      <Select
                        label={`Course ${i + 1} grade`}
                        hideLabel
                        value={row.grade}
                        onChange={(e) =>
                          update(row.id, { grade: e.target.value })
                        }
                      >
                        <option value="0">Grade</option>
                        {GRADES.map(([name, value]) => (
                          <option key={name} value={value}>
                            {name}
                          </option>
                        ))}
                        <option value="P">P / F</option>
                      </Select>
                      <Select
                        label={`Course ${i + 1} credits`}
                        hideLabel
                        value={row.credits}
                        onChange={(e) =>
                          update(row.id, { credits: e.target.value })
                        }
                      >
                        <option value="0">Credits</option>
                        {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <IconButton
                      label={`Remove course ${i + 1}`}
                      tone="plain"
                      disabled={rows.length === 1}
                      onClick={() =>
                        setRows(rows.filter((r) => r.id !== row.id))
                      }
                    >
                      <Trash2 size={18} />
                    </IconButton>
                  </Card>
                </li>
              ))}
            </ol>
            <div className="mt-4 flex gap-3">
              <Button
                className="grow"
                onClick={() =>
                  setRows([
                    ...rows,
                    {
                      id: Math.max(...rows.map((r) => r.id)) + 1,
                      grade: "0",
                      credits: "0",
                    },
                  ])
                }
              >
                <Plus size={20} aria-hidden />
                Add course
              </Button>
              <Button variant="secondary" onClick={() => setRows(emptyRows())}>
                Clear
              </Button>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  );
}
