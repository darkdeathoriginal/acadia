import {
  Calculator,
  CalendarClock,
  CalendarDays,
  Code,
  KeyRound,
  MessageCircle,
  MessageSquareText,
  PenLine,
  UserCheck,
  UserRound,
} from "lucide-react";

export const mainNav = [
  { title: "Attendance", link: "/attendance", icon: UserCheck },
  { title: "Marks", link: "/mark", icon: PenLine },
  { title: "Timetable", link: "/timetable", icon: CalendarClock },
  { title: "User", link: "/user", icon: UserRound },
];

export const moreNav = [
  { title: "Planner", link: "/planner", icon: CalendarDays },
  { title: "CGPA calculator", link: "/cgpacalculator", icon: Calculator },
  { title: "Auto feedback", link: "/feedback", icon: MessageSquareText },
  { title: "Reset password", link: "/forgot-password", icon: KeyRound },
  {
    title: "GitHub",
    link: "https://github.com/darkdeathoriginal/acadia",
    icon: Code,
  },
  { title: "Chat", link: "https://t.me/+8-SMvXgFfO8xNTQ9", icon: MessageCircle },
];
