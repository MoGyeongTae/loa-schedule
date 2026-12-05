import dayjs from "dayjs";
import { CalendarEvent } from "@/types/Calendar/CalendarEvent";

// 날짜 순 -> 같은 날은 시간 있는 일정을 시작 시간 순으로, 시간 없는(종일) 일정은 뒤로
export const sortEventsByTime = (events: CalendarEvent[]): CalendarEvent[] =>
  [...events].sort((a, b) => {
    const aStart = dayjs(a.start);
    const bStart = dayjs(b.start);

    const dayDiff = aStart.startOf("day").diff(bStart.startOf("day"));
    if (dayDiff !== 0) return dayDiff;

    if (Boolean(a.allDay) !== Boolean(b.allDay)) return a.allDay ? 1 : -1;

    return aStart.diff(bStart);
  });
