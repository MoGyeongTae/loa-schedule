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

// 그 날 시작하는 일정 + 그 날에 걸쳐 있는 여러 날 종일 일정(고정 교대 일정 등)
export const isEventOnDay = (event: CalendarEvent, day: Dayjs): boolean => {
  const start = getValidStart(event);
  if (!start) return false;
  if (start.isSame(day, "day")) return true;

  return Boolean(
    event.allDay &&
      event.end &&
      start.isBefore(day, "day") &&
      dayjs(event.end).isAfter(day, "day"),
  );
};

// 여러 날에 걸친 종일 일정이면 "M/D–M/D" 기간, 아니면 null
export const formatMultiDayRange = (event: CalendarEvent): string | null => {
  if (!event.allDay || !event.start || !event.end) return null;

  const start = dayjs(event.start);
  const lastDay = dayjs(event.end).subtract(1, "day");
  if (!lastDay.isAfter(start, "day")) return null;

  return `${start.format("M/D")}–${lastDay.format("M/D")}`;
};

// 고정 일정 제목("경태 - 알바")처럼 이름이 이미 앞에 붙은 경우 이름을 떼어 낸 일정 이름
export const getEventName = (event: CalendarEvent): string => {
  const title = String(event.title ?? "");
  if (!event.person) return title;

  const prefix = `${event.person} - `;
  return title.startsWith(prefix) ? title.slice(prefix.length) : title;
};
