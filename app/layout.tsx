import Service from "@/components/serviceRegister";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/react";
import { Anek_Latin } from "next/font/google";
import React from "react";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const anek = Anek_Latin({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anek",
});

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F2F7FA" },
    { media: "(prefers-color-scheme: dark)", color: "#070A24" },
  ],
};

export const metadata = {
  title: "Acadia",
  description:
    "Acadia is a web app that helps students to get their academic details like attendance, marks, timetable etc. It is a simple and easy way to get academic details for SRMIST students. It is a student project and not affiliated with SRMIST.",
  manifest: "/manifest.json",
  startUrl: "/",
  lang: "en",
  keywords: [
    "Academia",
    "Acadia",
    "Attendance",
    "mark",
    "SRM",
    "SRMIST",
    "SRM University",
    "SRMIST University",
    "SRMIST Academia",
    "srm",
    "acadia srm",
    "srm acadia",
    "srmist acadia",
  ],
};
const isDev = process.env.NODE_ENV === "development";

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={anek.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <GoogleAnalytics gaId={process.env.GTAG} />
      <body>
        <Analytics />
        <Service />
        {children}
      </body>
    </html>
  );
}
