"use client";

import { useCallback, useMemo, useState } from "react";
import { Calendar, dayjsLocalizer } from "react-big-calendar";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import CalendarEventChip from "@/components/Calendar/CalendarEventChip";
import CalendarToolbar, {
  CalendarFilterContext,
} from "@/components/Calendar/CalendarToolbar";
import ScheduleDrawer, {
  type ScheduleDrawerView,
} from "@/components/Schedule/ScheduleDrawer";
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

const toDateKey = (date: Date) => dayjs(date).format("YYYY-MM-DD");

type DrawerState = {
  open: boolean;
  // 닫히는 애니메이션 동안 내용을 유지하려고 닫아도 마지막 view 를 남겨 둔다
  view: ScheduleDrawerView | null;
};

const ScheduleCalendar = () => {
  // 날짜·일정 클릭 / 일정 추가는 페이지 이동 대신 홈 위 드로어로 연다
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, view: null });
  const openDrawer = useCallback((view: ScheduleDrawerView) => {
    setDrawer({ open: true, view });
  }, []);
  const closeDrawer = useCallback(() => {
    setDrawer((current) => ({ ...current, open: false }));
  }, []);
  const openDay = useCallback(
    (date: Date) => openDrawer({ mode: "day", date: toDateKey(date) }),
    [openDrawer],
  );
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

  const filterContext = useMemo(
    () => ({
      onlyMine,
      setOnlyMine,
      // 툴바 "+ 일정 추가": 오늘 날짜로 드로어의 추가 폼을 연다
      onAdd: () => openDrawer({ mode: "add", date: toDateKey(new Date()) }),
    }),
    [onlyMine, openDrawer],
  );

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
          onSelectSlot={({ start }) => openDay(start)}
          onSelectEvent={(event) => {
            if (event.start) openDay(event.start);
          }}
          onDrillDown={openDay}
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
      <ScheduleDrawer
        open={drawer.open}
        view={drawer.view}
        onChangeView={openDrawer}
        onClose={closeDrawer}
      />
    </CalendarFilterContext.Provider>
  );
};

export default ScheduleCalendar;
