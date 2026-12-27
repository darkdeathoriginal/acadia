"use client";

import Header from "@/components/Header";
import React, { useState } from "react";
import Button from "../ui/Button";
import { Select } from "../ui/Field";

export default function CgpaCalculator() {
  const [cgpa, setCgpa] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rows = Array.from(
      document.querySelectorAll<HTMLDivElement>(".gpa-row")
    );
    let totalPoints = 0;
    let totalCredits = 0;

    rows.forEach((row) => {
      const gradeSel = row.querySelector<HTMLSelectElement>(
        "select[name=grades]"
      )!;
      const creditSel = row.querySelector<HTMLSelectElement>(
        "select[name=credits]"
      )!;
      const grade = Number(gradeSel.value);
      const credit = Number(creditSel.value);
      if (grade && credit) {
        totalPoints += grade * credit;
        totalCredits += credit;
      }
    });

    setCgpa(totalCredits ? (totalPoints / totalCredits).toFixed(2) : "0.00");
  };

  const handleClear = () => {
    document.querySelectorAll("select").forEach((sel) => (sel.value = "0"));
    setCgpa(null);
  };

  return (
    <>
      <Header title="CGPA calculator" />
      <main className="px-5 pb-10 md:px-10">
        <form onSubmit={handleSubmit} className="max-w-xl">
          <ol className="border-t border-rule">
            {Array.from({ length: 9 }).map((_, idx) => (
              <li
                key={idx}
                className="gpa-row grid grid-cols-[1.5rem_1fr_1fr] items-center gap-3 border-b border-rule py-2.5"
              >
                <span className="font-condensed text-heading text-ink-3">
                  {idx + 1}
                </span>

                <Select
                  name="grades"
                  required
                  label={`Course ${idx + 1} grade`}
                  hideLabel
                >
                  <option value="0">Grade</option>
                  <option value="10">O</option>
                  <option value="9">A+</option>
                  <option value="8">A</option>
                  <option value="7">B+</option>
                  <option value="6">B</option>
                  <option value="5">C</option>
                  <option value="0">P / F</option>
                </Select>

                <Select
                  name="credits"
                  required
                  label={`Course ${idx + 1} credits`}
                  hideLabel
                >
                  <option value="0">Credits</option>
                  {[1, 2, 3, 4, 5, 6, 7].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </li>
            ))}
          </ol>

          <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] flex items-center gap-3 bg-paper py-4 md:bottom-0">
            <Button type="submit">Calculate</Button>
            <Button variant="secondary" onClick={handleClear} type="button">
              Clear
            </Button>
            <p role="status" className="ml-auto text-right">
              {cgpa && (
                <>
                  <span className="block font-condensed text-figure">
                    {cgpa}
                  </span>
                  <span className="text-small text-ink-2">CGPA</span>
                </>
              )}
            </p>
          </div>
        </form>
      </main>
    </>
  );
}
