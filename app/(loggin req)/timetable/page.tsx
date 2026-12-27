import LoginChecker from "@/components/LoginChecker";
import Timetable from "@/components/Timetable";
import React from "react";

export const metadata = {
  title: "Timetable | Acadia",
  description:
    "Check your timetable with ease. Simple and easy way to get academic details.",
  keywords: [
    "Timetable",
    "Academia",
    "SRMIST",
    "SRM",
    "SRMIST Academia",
    "srm",
    "acadia srm",
    "srm acadia",
    "srmist acadia",
    "srmist timetable",
    "srm timetable",
    "acadia timetable",
    "timetable srmist",
    "timetable srm",
    "timetable acadia",
  ],
};

export default function page() {
  return (
    <LoginChecker>
      <Timetable tm={false} section={null} />
    </LoginChecker>
  );
}
