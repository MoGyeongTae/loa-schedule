"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import RaidAvailableTime from "@/components/RaidTime/RaidAvailableTime";
import WeeklySummary from "@/components/Schedule/WeeklySummary";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import { getFixedEvents } from "@/util/Calendar/Events/fixedEvents";
import { sortEventsByTime } from "@/util/Calendar/Events/sortEventsByTime";
import { getWeekRange } from "@/util/Calendar/week";

// 홈 요약 영역: 이번 주 일정을 한 번만 불러와
// "다같이 가능한 시간" 카드와 일정 요약이 함께 쓴다 (팀 전체 일정 기준)
const HomeSummary = () => {
  const [today] = useState(() => dayjs().startOf("day"));
  const range = useMemo(() => getWeekRange(today), [today]);
  const { events, loading, error, reload } = useScheduleEvents(range);

  // 서버 일정 + 고정 일정(알바·교대)
  const weekEvents = useMemo(
    () => sortEventsByTime([...getFixedEvents(range), ...events]),
    [range, events],
  );

  return (
    <div className="divide-y divide-line">
      <RaidAvailableTime
        today={today}
        range={range}
        weekEvents={weekEvents}
        eventsLoading={loading}
        eventsError={error}
        onRetryEvents={reload}
      />
      <WeeklySummary
        today={today}
        range={range}
        weekEvents={weekEvents}
        loading={loading}
        error={error}
        onRetry={reload}
      />
    </div>
  );
};

export default HomeSummary;
