"use client";

import { Calendar, dayjsLocalizer } from "react-big-calendar";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import CalendarEventChip from "@/components/Calendar/CalendarEventChip";
import { CALENDAR_MIN_TIME } from "@/util/Calendar/calendarTime";
import { getEventProps } from "@/util/Calendar/Events/eventPalette";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

dayjs.locale("ko");

const localizer = dayjsLocalizer(dayjs);

type DayCalendarProps = {
  day: Dayjs;
  // 고정 일정 + 서버 일정 (useDaySchedule)
  events: CalendarEvent[];
};

const noop = () => {};

// 하루 타임라인 (/[date]/schedule)
const DayCalendar = ({ day, events }: DayCalendarProps) => {
  const date = day.toDate();

  return (
    <div className="loa-calendar min-w-0">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        date={date}
        onNavigate={noop}
        defaultView="day"
        views={["day"]}
        toolbar={false}
        min={CALENDAR_MIN_TIME}
        culture="ko"
        components={{ event: CalendarEventChip }}
        formats={{
          timeGutterFormat: "HH:mm",
          dayFormat: "ddd D",
          eventTimeRangeFormat: () => "",
        }}
        style={{ height: 720 }}
        eventPropGetter={(event: CalendarEvent) => getEventProps(event.bgColor)}
      />
    </div>
  );
};

export default DayCalendar;
