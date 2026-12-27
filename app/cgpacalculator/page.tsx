import AppFrame from "@/components/AppFrame";
import Cgpacalculator from "@/components/pages/cgpacalculator";
import React from "react";

export const metadata = {
  title: "CGPA Calculator | Acadia",
  description: "Calculate your CGPA with ease.",
  keywords: [
    "CGPA Calculator",
    "CGPA",
    "Calculator",
    "Acadia",
    "Acadia cgpa",
    "Acadia calculator",
    "Acadia cgpa calculator",
    "cgpa calculator acadia",
    "cgpa calculator",
    "cgpa calculator srm",
    "srm cgpa calculator",
    "cgpa calculator srmist",
    "srmist cgpa calculator",
  ],
};

export default function Page() {
  return (
    <AppFrame>
      <Cgpacalculator />
    </AppFrame>
  );
}
