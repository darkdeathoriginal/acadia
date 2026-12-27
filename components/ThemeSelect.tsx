"use client";
import { getThemeChoice, setThemeChoice, ThemeChoice } from "@/lib/theme";
import React, { useEffect, useState } from "react";
import { Select } from "./ui/Field";

export default function ThemeSelect() {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  useEffect(() => setChoice(getThemeChoice()), []);

  return (
    <Select
      label="Theme"
      value={choice}
      onChange={(e) => {
        const next = e.target.value as ThemeChoice;
        setChoice(next);
        setThemeChoice(next);
      }}
    >
      <option value="system">Match device</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </Select>
  );
}
