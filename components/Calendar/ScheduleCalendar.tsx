"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, dayjsLocalizer } from "react-big-calendar";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import CalendarEventChip from "@/components/Calendar/CalendarEventChip";
import CalendarToolbar, {
  CalendarFilterContext,
} from "@/components/Calendar/CalendarToolbar";
import { getFixedEvents } from "@/util/Calendar/Events/fixedEvents";
import { findOverlapDays } from "@/util/Calendar/Events/findOverlapDays";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import { CALENDAR_MIN_TIME } from "@/util/Calendar/calendarTime";
import { getEventProps } from "@/util/Calendar/Events/eventPalette";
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

const CALENDAR_COMPONENTS = {
  event: CalendarEventChip,
  toolbar: CalendarToolbar,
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
  // 내 일정만 보기 (기본값: 전체 보기)
  const [onlyMine, setOnlyMine] = useState(false);

  const events = useMemo(
    () => [
      ...getFixedEvents(range),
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
  // 필터를 켤 때마다 현재 로그인 사용자를 다시 조회한다 (onlyMine 기본값 false라 첫 렌더에서는 조회하지 않음)
  const visibleEvents = useMemo(() => {
    if (!onlyMine) return events;
    const currentUser = getAuthUser();
    return currentUser != null
      ? events.filter((event) => event.uid === currentUser.id)
      : [];
  }, [events, onlyMine]);

  const filterContext = useMemo(() => ({ onlyMine, setOnlyMine }), [onlyMine]);

  const onHandleRangeChange = (
    nextRange: Date[] | { start: Date; end: Date },
  ) => {
    setRange(getRangeBounds(nextRange));
  };

  return (
    <CalendarFilterContext.Provider value={filterContext}>
      <div className="loa-calendar flex h-[680px] min-w-0 flex-col lg:h-full">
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
          components={CALENDAR_COMPONENTS}
          formats={{
            timeGutterFormat: "HH:mm",
            dayFormat: "ddd D",
            eventTimeRangeFormat: () => "",
          }}
          className="min-h-0 flex-1"
          eventPropGetter={(event: CalendarEvent) => getEventProps(event.bgColor)}
          dayPropGetter={(date) => {
            if (!overlapDays.has(dayjs(date).format("YYYY-MM-DD"))) return {};

            return {
              className: "overlap-day",
            };
          }}
        />
      </div>
    </CalendarFilterContext.Provider>
  );
};

export default ScheduleCalendar;
