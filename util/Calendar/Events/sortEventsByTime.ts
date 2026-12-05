import { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import { getValidStart, isTimeUndetermined } from "./eventTime";

// 날짜 순 -> 같은 날은 시간 있는 일정을 시작 시간 순으로, 시간 미정 일정은 뒤로
// 시작 시각이 없거나 잘못된 일정은 맨 뒤로
export const sortEventsByTime = (events: CalendarEvent[]): CalendarEvent[] =>
  [...events].sort((a, b) => {
    const aStart = getValidStart(a);
    const bStart = getValidStart(b);

    if (!aStart || !bStart) {
      if (aStart) return -1;
      if (bStart) return 1;
      return 0;
    }

    const dayDiff = aStart.startOf("day").diff(bStart.startOf("day"));
    if (dayDiff !== 0) return dayDiff;

    const aUndetermined = isTimeUndetermined(a);
    if (aUndetermined !== isTimeUndetermined(b)) return aUndetermined ? 1 : -1;

    return aStart.diff(bStart);
  });
