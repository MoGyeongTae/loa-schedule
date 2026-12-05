import dayjs, { type Dayjs } from "dayjs";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

// 유효한 시작 시각만 Dayjs로, 없거나 잘못된 날짜면 null
export const getValidStart = (event: CalendarEvent): Dayjs | null => {
  if (!event.start) return null;

  const start = dayjs(event.start);
  return start.isValid() ? start : null;
};

// 시간 미정(종일이거나 시작/종료가 없음) 판정 — 정렬과 표시에서 같은 기준 사용
export const isTimeUndetermined = (event: CalendarEvent): boolean =>
  Boolean(event.allDay) || !event.start || !event.end;
