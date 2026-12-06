"use client";

import DayCalendar from "@/components/Calendar/DayCalendar";
import DayScheduleList from "@/components/Schedule/DayScheduleList";
import { useDaySchedule } from "@/hooks/Schedule/useDaySchedule";

// /[date]/schedule 본문: 좌측 하루 타임라인 + 우측 일정 목록 (같은 데이터 사용)
const DayScheduleView = ({ date }: { date: string }) => {
  const { day, events, loading, error, reload } = useDaySchedule(date);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      <section aria-label="타임라인" className="order-2 min-w-0 lg:order-none">
        <DayCalendar day={day} events={events} />
      </section>
      <section aria-labelledby="day-list-title" className="order-1 min-w-0 lg:order-none">
        <h2
          id="day-list-title"
          className="mb-3 text-base font-semibold tracking-tight text-fg"
        >
          일정 목록
        </h2>
        <DayScheduleList
          day={day}
          events={events}
          loading={loading}
          error={error}
          onRetry={reload}
        />
      </section>
    </div>
  );
};

export default DayScheduleView;
