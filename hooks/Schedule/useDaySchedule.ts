"use client";

import { useMemo } from "react";
import dayjs from "dayjs";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import type { EventDateRange } from "@/types/Calendar/EventDateRange";
import { getFixedEvents } from "@/util/Calendar/Events/fixedEvents";

// 하루치 일정: 고정 일정(getFixedEvents) + 서버 일정을 같은 범위로 함께 돌려준다.
// 타임라인과 목록이 같은 데이터를 쓰게 해 표시가 어긋나지 않게 한다.
export const useDaySchedule = (date: string) => {
  const range = useMemo<EventDateRange>(() => {
    const parsed = dayjs(date);
    const day = (parsed.isValid() ? parsed : dayjs()).startOf("day");
    return { start: day, end: day.endOf("day") };
  }, [date]);

  const { events: scheduleEvents, loading, error, reload } =
    useScheduleEvents(range);

  const fixedEvents = useMemo(() => getFixedEvents(range), [range]);

  const events = useMemo(
    () => [...fixedEvents, ...scheduleEvents],
    [fixedEvents, scheduleEvents],
  );

  return { day: range.start, events, loading, error, reload };
};
