export type Slot = {
  time: string;
  start: number;
  end: number;
  title: string;
  type: string;
  room: string;
  code: string;
};

/** Minutes since midnight. The timetable uses 12-hour times with no am/pm. */
export function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours < 7 ? hours + 12 : hours) * 60 + minutes;
}

/** Minutes since midnight in India, wherever the device is. */
export function minutesInIndia(date: Date) {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Kolkata",
  })
    .format(date)
    .split(":")
    .map(Number);
  return hours * 60 + minutes;
}

export function duration(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(" ");
}

/** The API's days as sorted slots, with back-to-back hours of a course joined. */
export function toDays(data): Slot[][] {
  return Object.values(data ?? {}).map((day: Record<string, any>) => {
    const slots: Slot[] = [];
    for (const [time, course] of Object.entries(day)) {
      const [from, to] = time.split(" - ");
      const last = slots[slots.length - 1];
      if (last && last.end === toMinutes(from) && last.code === course.code) {
        last.end = toMinutes(to);
        last.time = `${last.time.split(" - ")[0]} - ${to}`;
      } else {
        slots.push({
          time,
          start: toMinutes(from),
          end: toMinutes(to),
          title: course.title,
          type: course.type === "LAB" ? "Lab" : course.type,
          room: course.room,
          code: course.code,
        });
      }
    }
    return slots;
  });
}
