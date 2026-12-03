"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, dayjsLocalizer } from "react-big-calendar";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import CalendarEventChip from "@/components/Calendar/CalendarEventChip";
import { expandWeeklyDays } from "@/util/Calendar/Events/expandWeeklyDays";
import { expandCycleDays } from "@/util/Calendar/Events/expandCycleDays";
import { findOverlapDays } from "@/util/Calendar/Events/findOverlapDays";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import { CALENDAR_MIN_TIME } from "@/util/Calendar/calendarTime";
import { getAuthUser } from "@/util/Auth/session";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

dayjs.locale("ko");

const localizer = dayjsLocalizer(dayjs);

type DateRange = {
  start: Dayjs;
  end: Dayjs;
};

function getRangeBounds(range: Date[] | { start: Date; end: Date }): DateRange {
  if (Array.isArray(range)) {
    return {
      start: dayjs(range[0]).startOf("day"),
      end: dayjs(range[range.length - 1]).endOf("day"),
    };
  }

  return {
    start: dayjs(range.start).startOf("day"),
    end: dayjs(range.end).endOf("day"),
  };
}

const messages = {
  next: "다음",
  previous: "이전",
  today: "오늘",
  month: "월",
  week: "주",
  day: "일",
  agenda: "일정",
  date: "날짜",
  time: "시간",
  event: "이벤트",
  noEventsInRange: "이 기간에 일정이 없습니다.",
  showMore: (total: number) => `+${total}개 더보기`,
};

function toSchedulePath(date: Date) {
  return `/${dayjs(date).format("YYYY-MM-DD")}/schedule`;
}

const ScheduleCalendar = () => {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => dayjs().toDate());
  const [range, setRange] = useState<DateRange>({
    start: dayjs(),
    end: dayjs().add(7, "day"),
  });
  const { events: scheduleEvents } = useScheduleEvents(range);
  const [authUser] = useState(() =>
    typeof window === "undefined" ? null : getAuthUser(),
  );
  // 내 일정만 보기 (기본값: 전체 보기)
  const [onlyMine, setOnlyMine] = useState(false);

  const events = useMemo(
    () => [
      ...expandWeeklyDays(
        "경태 - 알바",
        "경태",
        [1, 3, 5],
        range,
        {
          bgColor: "#84b6f4",
          textColor: "#ffffff",
        },
        {
          startHour: 10,
          startMinute: 0,
          endHour: 20,
          endMinute: 0,
        },
      ),
      ...expandCycleDays(
        dayjs("2026-08-03"),
        [
          {
            title: "용중 - 주간",
            person: "용중",
            days: 2,
            bgColor: "#f8de7e",
            textColor: "#ffffff",
          },
          {
            title: "용중 - 야간",
            person: "용중",
            days: 2,
            bgColor: "#1c4c96",
            textColor: "#ffffff",
          },
          {
            title: "용중 - 비번",
            person: "용중",
            days: 2,
            bgColor: "#03bb85",
            textColor: "#ffffff",
          },
        ],
        range,
      ),
      // ...ONE_OFF_EVENTS,
      ...scheduleEvents,
    ],
    [range, scheduleEvents],
  );

  const overlapDays = useMemo(
    () => findOverlapDays(events, "경태 - 알바", "용중 - 야간"),
    [events],
  );

  // 내 일정만 보기: 로그인 사용자 uid와 일치하는 일정만 표시 (uid 없는 고정 일정은 제외)
  const visibleEvents = useMemo(
    () =>
      onlyMine
        ? events.filter(
            (event) => authUser != null && event.uid === authUser.id,
          )
        : events,
    [events, onlyMine, authUser],
  );

  const onHandleRangeChange = (
    nextRange: Date[] | { start: Date; end: Date },
  ) => {
    setRange(getRangeBounds(nextRange));
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-8">
      <div className="mb-3 flex justify-end">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(event) => setOnlyMine(event.target.checked)}
            className="h-4 w-4 cursor-pointer accent-zinc-900 dark:accent-zinc-100"
          />
          내 일정만 보기
        </label>
      </div>
      <div className="loa-calendar min-w-0 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(24,24,27,0.06)] dark:border-[#2a2b33] dark:bg-[#17181d] dark:shadow-none">
        <Calendar
          localizer={localizer}
          events={visibleEvents}
          startAccessor="start"
          endAccessor="end"
          date={currentDate}
          onNavigate={setCurrentDate}
          onRangeChange={onHandleRangeChange}
          selectable
          onSelectSlot={({ start }) => {
            router.push(toSchedulePath(start));
          }}
          onSelectEvent={(event) => {
            if (event.start) router.push(toSchedulePath(event.start));
          }}
          onDrillDown={(date) => {
            router.push(toSchedulePath(date));
          }}
          defaultView="week"
          views={["week"]}
          min={CALENDAR_MIN_TIME}
          culture="ko"
          messages={messages}
          components={{ event: CalendarEventChip }}
          formats={{
            timeGutterFormat: "HH:mm",
            dayFormat: "ddd D",
            eventTimeRangeFormat: () => "",
          }}
          style={{ height: 720 }}
          eventPropGetter={(event: CalendarEvent) => ({
            style: {
              backgroundColor: event.bgColor,
              color: event.textColor,
              border: "none",
            },
          })}
          dayPropGetter={(date) => {
            if (!overlapDays.has(dayjs(date).format("YYYY-MM-DD"))) return {};

            return {
              className: "overlap-day",
            };
          }}
        />
      </div>
    </div>
  );
};

export default ScheduleCalendar;
