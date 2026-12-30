// Invented student and staff. Percentages, margins and the CGPA are worked out from
// these numbers with the app's own rules, never typed in.
export const subjects = [
  { title: "Design and Analysis of Algorithms", code: "21CSC204J", faculty: "Dr. Kavya.Iyer", present: 46, conducted: 50, seed: 4 },
  { title: "Computer Networks", code: "21CSC302J", faculty: "Dr. Meera.Raghavan", present: 33, conducted: 40, seed: 12 },
  { title: "Operating Systems", code: "21CSC202J", faculty: "Dr. Arun.Prakash", present: 27, conducted: 38, seed: 23 },
  { title: "Probability and Queueing Theory", code: "21MAB204T", faculty: "Dr. Nila.Suresh", present: 35, conducted: 40, seed: 31 },
  { title: "Artificial Intelligence", code: "21CSC206T", faculty: "Dr. Farhan.Ali", present: 48, conducted: 50, seed: 47 },
];

export const today = [
  { title: "Operating Systems", time: "08:00 - 09:40", start: 480, end: 580, room: "TP 401", type: "Theory" },
  { title: "Computer Networks", time: "09:45 - 10:35", start: 585, end: 635, room: "TP 401", type: "Theory" },
  { title: "Artificial Intelligence", time: "10:40 - 11:30", start: 640, end: 690, room: "TP 503", type: "Theory" },
  { title: "Algorithms Lab", time: "12:30 - 02:15", start: 750, end: 855, room: "Lab 7", type: "Lab" },
];

export const marks = {
  title: "Design and Analysis of Algorithms",
  code: "21CSC204J", credit: 4,
  tests: [
    { name: "FT-I", mark: 4.5, total: 5 },
    { name: "FT-II", mark: 12.6, total: 15 },
    { name: "FT-III", mark: 14, total: 15 },
    { name: "FT-IV", mark: 9.4, total: 10 },
  ],
};

const c = {
  os: ["Operating Systems", "accent"],
  cn: ["Computer Networks", "mint"],
  da: ["Algorithms", "heather"],
  pq: ["Probability", "rose"],
  ai: ["Artificial Intelligence", "teal"],
  lab: ["Algorithms Lab", "sun"],
};
const s = (key, start, end, room) => ({ title: c[key][0], hue: c[key][1], start, end, room });
export const week = [
  [s("da", 480, 580, "TP 401"), s("pq", 585, 635, "TP 401"), s("ai", 640, 690, "TP 503"), s("cn", 750, 855, "TP 401")],
  [s("lab", 480, 580, "Lab 7"), s("os", 640, 690, "TP 401"), s("cn", 695, 745, "TP 401"), s("pq", 805, 910, "TP 503")],
  [s("os", 480, 580, "TP 401"), s("cn", 585, 635, "TP 401"), s("ai", 640, 690, "TP 503"), s("lab", 750, 855, "Lab 7")],
  [s("pq", 480, 530, "TP 401"), s("ai", 585, 690, "TP 503"), s("da", 695, 745, "TP 401"), s("os", 805, 910, "TP 401")],
  [s("cn", 480, 530, "TP 401"), s("da", 535, 635, "TP 401"), s("os", 695, 745, "TP 401"), s("ai", 750, 800, "TP 503"), s("pq", 860, 910, "TP 401")],
];

export const grades = [
  ["A+", 9, 4], ["A", 8, 4], ["B+", 7, 3], ["O", 10, 4], ["A+", 9, 3],
];

export const events = {
  1: "New Year’s Day", 15: "Pongal", 16: "Thiruvalluvar Day", 26: "Republic Day",
};
