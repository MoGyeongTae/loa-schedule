"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/ko";
import { useScheduleEvents } from "@/hooks/Calendar/useScheduleEvents";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import { getEventSwatchProps } from "@/util/Calendar/Events/eventPalette";
import {
  getValidStart,
  isTimeUndetermined,
} from "@/util/Calendar/Events/eventTime";
import { sortEventsByTime } from "@/util/Calendar/Events/sortEventsByTime";
import { getWeekRange } from "@/util/Calendar/week";

const formatTime = (event: CalendarEvent): string => {
  if (isTimeUndetermined(event)) return "시간 미정";

  return `${dayjs(event.start).format("HH:mm")}–${dayjs(event.end).format("HH:mm")}`;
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
    <h3 className="mb-2 text-xs font-semibold tracking-wide tabular-nums text-fg-subtle">
      {title}
    </h3>
    {events.length === 0 ? (
      <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-fg-subtle">
        {emptyMessage}
      </p>
    ) : (
      <ul className="divide-y divide-line">
        {events.map((event, index) => {
          const swatch = getEventSwatchProps(event.bgColor);

          return (
            <li
              key={eventKey(event, index)}
              className="flex items-center gap-3 py-2 text-sm"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${swatch.className}`}
                style={swatch.style}
              />
              {showDate ? <EventDate event={event} /> : null}
              <span className="w-24 shrink-0 text-xs tabular-nums text-fg-muted">
                {formatTime(event)}
              </span>
              <span className="min-w-0 flex-1 truncate font-medium text-fg">
                {event.person} · {event.title}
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

  const weekEvents = useMemo(() => sortEventsByTime(events), [events]);
  const todayEvents = useMemo(
    () =>
      weekEvents.filter(
        (event) => getValidStart(event)?.isSame(today, "day") ?? false,
      ),
    [weekEvents, today],
  );

  const weekLabel = `이번 주(${range.start.format("M/D")} ~ ${range.end.format("M/D")})`;

  return (
    <section className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-8">
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <h2 className="mb-4 text-lg font-semibold tracking-tight text-fg">
          일정 요약
        </h2>

        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-fg-subtle">
            불러오는 중...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-dashed border-danger-line px-4 py-8 text-center text-sm">
            <p className="text-danger">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-3 cursor-pointer rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
            >
              다시 시도
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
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
