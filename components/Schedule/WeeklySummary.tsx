"use client";

import { useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import { getEventSwatchProps } from "@/util/Calendar/Events/eventPalette";
import { getFixedEvents } from "@/util/Calendar/Events/fixedEvents";
import {
  getValidStart,
  isTimeUndetermined,
} from "@/util/Calendar/Events/eventTime";
import { sortEventsByTime } from "@/util/Calendar/Events/sortEventsByTime";
import { getWeekRange } from "@/util/Calendar/week";

const formatTime = (event: CalendarEvent): string => {
  // 여러 날에 걸친 종일 일정(고정 교대 일정 등)은 기간으로 표시
  if (event.allDay && event.start && event.end) {
    const start = dayjs(event.start);
    const lastDay = dayjs(event.end).subtract(1, "day");
    if (lastDay.isAfter(start, "day")) {
      return `${start.format("M/D")}–${lastDay.format("M/D")}`;
    }
  }

  if (isTimeUndetermined(event)) return "시간 미정";

  return `${dayjs(event.start).format("HH:mm")}–${dayjs(event.end).format("HH:mm")}`;
};

// 오늘 시작하는 일정 + 오늘에 걸쳐 있는 여러 날 종일 일정
const isOnDay = (event: CalendarEvent, day: Dayjs): boolean => {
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

// 고정 일정 제목("경태 - 알바")처럼 이름이 이미 앞에 붙은 경우 중복 표시하지 않음
const displayTitle = (event: CalendarEvent): string => {
  const title = String(event.title ?? "");
  if (!event.person) return title;

  const prefix = `${event.person} - `;
  const name = title.startsWith(prefix) ? title.slice(prefix.length) : title;

  return `${event.person} · ${name}`;
};

const eventKey = (event: CalendarEvent, index: number) =>
  `${event.id ?? "x"}-${getValidStart(event)?.valueOf() ?? "none"}-${index}`;

const EventDate = ({ event }: { event: CalendarEvent }) => {
  const start = getValidStart(event);
  const className =
    "w-17 shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums text-fg-subtle";

  if (!start) return <span className={className}>날짜 미정</span>;

  return (
    <time dateTime={start.format("YYYY-MM-DD")} className={className}>
      {start.locale("ko").format("M/D (dd)")}
    </time>
  );
};

type SummaryListProps = {
  title: string;
  events: CalendarEvent[];
  emptyMessage: string;
  showDate?: boolean;
};

const SummaryList = ({
  title,
  events,
  emptyMessage,
  showDate = false,
}: SummaryListProps) => (
  <div className="min-w-0">
    <h3 className="mb-1 text-xs font-semibold tracking-wide tabular-nums text-fg-subtle">
      {title}
    </h3>
    {events.length === 0 ? (
      <p className="py-2 text-sm text-fg-subtle">{emptyMessage}</p>
    ) : (
      <ul className="divide-y divide-line">
        {events.map((event, index) => {
          const swatch = getEventSwatchProps(event.bgColor);

          return (
            <li
              key={eventKey(event, index)}
              className="flex items-center gap-2.5 py-1.5 text-sm"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${swatch.className}`}
                style={swatch.style}
              />
              {showDate ? <EventDate event={event} /> : null}
              <span className="w-[5.75rem] shrink-0 whitespace-nowrap text-xs tabular-nums text-fg-muted">
                {formatTime(event)}
              </span>
              <span
                title={displayTitle(event)}
                className="min-w-0 flex-1 truncate font-medium text-fg"
              >
                {displayTitle(event)}
              </span>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);

// 홈 상단: 오늘 / 이번 주(WEEK_START_DAY 시작) 일정 요약
const WeeklySummary = () => {
  const [today] = useState(() => dayjs().startOf("day"));
  const range = useMemo(() => getWeekRange(today), [today]);
  const { events, loading, error, reload } = useScheduleEvents(range);

  // 서버 일정 + 고정 일정(알바·교대)을 함께 요약
  const weekEvents = useMemo(
    () => sortEventsByTime([...getFixedEvents(range), ...events]),
    [range, events],
  );
  const todayEvents = useMemo(
    () => weekEvents.filter((event) => isOnDay(event, today)),
    [weekEvents, today],
  );

  const weekLabel = `이번 주(${range.start.format("M/D")} ~ ${range.end.format("M/D")})`;

  return (
    <section className="min-w-0 px-5 py-5">
      <div>
        <h2 className="mb-3 text-lg font-semibold tracking-tight text-fg">
          일정 요약
        </h2>

        {loading ? (
          <p className="py-2 text-sm text-fg-subtle">
            불러오는 중...
          </p>
        ) : error ? (
          <div className="py-2 text-sm">
            <p className="text-danger">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-2 cursor-pointer rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
            >
              다시 시도
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-1 lg:gap-4">
            <SummaryList
              title="오늘"
              events={todayEvents}
              emptyMessage="오늘 일정이 없습니다."
            />
            <SummaryList
              title={weekLabel}
              events={weekEvents}
              emptyMessage="이번 주 일정이 없습니다."
              showDate
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default WeeklySummary;
