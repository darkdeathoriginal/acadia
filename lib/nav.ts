import {
  Calculator,
  CalendarClock,
  CalendarDays,
  ChartNoAxesColumn,
  Code,
  KeyRound,
  LayoutGrid,
  MessageCircle,
  MessageSquareText,
  MountainSnow,
  Sun,
} from "lucide-react";

export const mainNav = [
  { title: "Today", link: "/today", icon: Sun },
  { title: "Attendance", link: "/attendance", icon: MountainSnow },
  { title: "Marks", link: "/mark", icon: ChartNoAxesColumn },
  { title: "Timetable", link: "/timetable", icon: CalendarClock },
  { title: "More", link: "/user", icon: LayoutGrid },
];

export const tools = [
  {
    title: "Planner",
    note: "Holidays and day orders",
    link: "/planner",
    icon: CalendarDays,
  },
  {
    title: "CGPA calculator",
    note: "Try out your grades",
    link: "/cgpacalculator",
    icon: Calculator,
  },
  {
    title: "Auto feedback",
    note: "Fill every form at once",
    link: "/feedback",
    icon: MessageSquareText,
  },
  {
    title: "Reset password",
    note: "For your Academia account",
    link: "/forgot-password",
    icon: KeyRound,
  },
];

export const community = [
  {
    title: "Source code on GitHub",
    link: "https://github.com/darkdeathoriginal/acadia",
    icon: Code,
  },
  {
    title: "Chat on Telegram",
    link: "https://t.me/+8-SMvXgFfO8xNTQ9",
    icon: MessageCircle,
  },
];
