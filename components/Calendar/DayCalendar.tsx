"use client";

import { useMemo } from "react";
import { Calendar, dayjsLocalizer } from "react-big-calendar";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./calendar.css";
import CalendarEventChip from "@/components/Calendar/CalendarEventChip";
import DayScheduleList from "@/components/Schedule/DayScheduleList";
import { getFixedEvents } from "@/util/Calendar/Events/fixedEvents";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import { CALENDAR_MIN_TIME } from "@/util/Calendar/calendarTime";
import { getEventProps } from "@/util/Calendar/Events/eventPalette";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

dayjs.locale("ko");

const localizer = dayjsLocalizer(dayjs);

type DateRange = {
  start: Dayjs;
  end: Dayjs;
};

type DayCalendarProps = {
  date: string;
};

const DayCalendar = ({ date }: DayCalendarProps) => {
  const initialDate = useMemo(() => {
    const parsed = dayjs(date);
    return (parsed.isValid() ? parsed : dayjs()).toDate();
  }, [date]);

  const range = useMemo<DateRange>(
    () => ({
      start: dayjs(initialDate).startOf("day"),
      end: dayjs(initialDate).endOf("day"),
    }),
    [initialDate],
  );
  const { events: scheduleEvents, items, reload } = useScheduleEvents(range);

  const events = useMemo(
    () => [
      ...getFixedEvents(range),
      // ...ONE_OFF_EVENTS,
      ...scheduleEvents,
    ],
    [range, scheduleEvents],
  );

  return (
    <div className="loa-calendar min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        defaultDate={initialDate}
        date={initialDate}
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
      <DayScheduleList date={date} items={items} onDeleted={reload} />
    </div>
  );
};

export default DayCalendar;
