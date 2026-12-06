"use client";

import { useMemo } from "react";
import dayjs, { type Dayjs } from "dayjs";
import "dayjs/locale/ko";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import {
  getEventProps,
  getEventSwatchProps,
} from "@/util/Calendar/Events/eventPalette";
import {
  formatMultiDayRange,
  getEventName,
  isEventOnDay,
  isTimeUndetermined,
} from "@/util/Calendar/Events/eventTime";
import { sortEventsByTime } from "@/util/Calendar/Events/sortEventsByTime";

type MobileWeekCalendarProps = {
  // 선택한 날짜 (주 범위는 이 날짜가 속한 주)
  date: Dayjs;
  weekStart: Dayjs;
  // 고정 일정 + 서버 일정 (내 일정 필터까지 적용된 값, 데스크톱 주간 뷰와 같은 배열)
  events: CalendarEvent[];
  overlapDays: Set<string>;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSelectDate: (date: Dayjs) => void;
  onOpenDay: (date: Dayjs) => void;
  onAdd: (date: Dayjs) => void;
  onlyMine: boolean;
  setOnlyMine: (value: boolean) => void;
};

const NAV_BUTTON_CLASS =
  "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-semibold text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-hover hover:text-fg";

const segmentClass = (active: boolean) =>
  `flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ease-soft ${
    active
      ? "bg-surface text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
      : "text-fg-muted hover:text-fg"
  }`;

const MAX_DOTS = 3;

const toKey = (day: Dayjs) => day.format("YYYY-MM-DD");

const formatWeekLabel = (start: Dayjs, end: Dayjs) =>
  start.isSame(end, "month")
    ? `${start.format("M월 D")} – ${end.format("D")}`
    : `${start.format("M월 D")} – ${end.format("M월 D")}`;

// 시간 열: 시작·종료를 두 줄로, 종일 일정은 "종일"
const TimeCell = ({ event }: { event: CalendarEvent }) => {
  if (isTimeUndetermined(event) || formatMultiDayRange(event)) {
    return <span className="text-xs font-semibold">종일</span>;
  }

  return (
    <>
      <span className="text-xs font-semibold">
        {dayjs(event.start).format("HH:mm")}
      </span>
      <span className="text-xs opacity-75">
        {dayjs(event.end).format("HH:mm")}
      </span>
    </>
  );
};

const describeTime = (event: CalendarEvent) => {
  const multiDay = formatMultiDayRange(event);
  if (multiDay) return `종일 · ${multiDay}`;
  if (isTimeUndetermined(event)) return "종일";
  return `${dayjs(event.start).format("HH:mm")} – ${dayjs(event.end).format("HH:mm")}`;
};

// 모바일(md 미만) 주간 캘린더: 7일을 한 화면에 압축하지 않고
// 요일 스트립에서 날짜를 고르면 그 날 일정을 제목·시간이 잘리지 않는 목록으로 보여 준다.
const MobileWeekCalendar = ({
  date,
  weekStart,
  events,
  overlapDays,
  loading,
  error,
  onRetry,
  onSelectDate,
  onOpenDay,
  onAdd,
  onlyMine,
  setOnlyMine,
}: MobileWeekCalendarProps) => {
  const today = dayjs().startOf("day");
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, index) => weekStart.add(index, "day")),
    [weekStart],
  );
  const sorted = useMemo(() => sortEventsByTime(events), [events]);
  const dayEvents = useMemo(
    () => sorted.filter((event) => isEventOnDay(event, date)),
    [sorted, date],
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* 툴바 1줄: 주 라벨 + 이전/오늘/다음 */}
      <div className="flex items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold tracking-tight tabular-nums text-fg">
          {formatWeekLabel(days[0], days[6])}
        </h2>
        <div className="flex shrink-0 items-center rounded-full bg-surface-muted p-0.5">
          <button
            type="button"
            aria-label="이전 주"
            onClick={() => onSelectDate(date.subtract(7, "day"))}
            className={NAV_BUTTON_CLASS}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(dayjs().startOf("day"))}
            className={NAV_BUTTON_CLASS}
          >
            오늘
          </button>
          <button
            type="button"
            aria-label="다음 주"
            onClick={() => onSelectDate(date.add(7, "day"))}
            className={NAV_BUTTON_CLASS}
          >
            ›
          </button>
        </div>
      </div>

      {/* 툴바 2줄: 필터 + 일정 추가 */}
      <div className="flex items-center gap-2">
        <div
          role="group"
          aria-label="일정 필터"
          className="flex min-w-0 flex-1 items-center rounded-full bg-surface-muted p-0.5"
        >
          <button
            type="button"
            aria-pressed={!onlyMine}
            onClick={() => setOnlyMine(false)}
            className={segmentClass(!onlyMine)}
          >
            전체
          </button>
          <button
            type="button"
            aria-pressed={onlyMine}
            onClick={() => setOnlyMine(true)}
            className={segmentClass(onlyMine)}
          >
            내 일정
          </button>
        </div>
        <button
          type="button"
          onClick={() => onAdd(date)}
          aria-haspopup="dialog"
          className="h-11 shrink-0 cursor-pointer rounded-full bg-brand px-4 text-sm font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover"
        >
          + 일정 추가
        </button>
      </div>

      {/* 요일 스트립 */}
      <div
        role="group"
        aria-label="요일 선택"
        className="grid grid-cols-7 gap-1 rounded-2xl border border-line bg-surface p-1"
      >
        {days.map((day) => {
          const key = toKey(day);
          const selected = day.isSame(date, "day");
          const isToday = day.isSame(today, "day");
          const overlap = overlapDays.has(key);
          const dots = sorted
            .filter((event) => isEventOnDay(event, day))
            .slice(0, MAX_DOTS);

          return (
            <button
              key={key}
              type="button"
              aria-pressed={selected}
              aria-label={`${day.locale("ko").format("M월 D일 dddd")}${isToday ? " (오늘)" : ""}`}
              onClick={() => onSelectDate(day)}
              style={
                !selected && overlap
                  ? { backgroundColor: "var(--overlap)" }
                  : undefined
              }
              className={`flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 tabular-nums transition-[background-color,color] duration-150 ease-soft ${
                selected
                  ? "bg-brand text-brand-fg"
                  : isToday
                    ? "text-brand hover:bg-surface-muted"
                    : "text-fg hover:bg-surface-muted"
              }`}
            >
              <span
                className={`text-xs font-medium ${selected ? "" : isToday ? "" : "text-fg-subtle"}`}
              >
                {day.locale("ko").format("dd")}
              </span>
              <span className="text-base font-semibold leading-tight">
                {day.format("D")}
              </span>
              <span className="flex h-1.5 items-center gap-0.5" aria-hidden>
                {dots.map((event, index) => {
                  const swatch = getEventSwatchProps(event.bgColor);
                  return (
                    <span
                      key={index}
                      className={`h-1.5 w-1.5 rounded-full ${swatch.className} ${
                        selected ? "ring-1 ring-brand-fg/70" : ""
                      }`}
                      style={swatch.style}
                    />
                  );
                })}
              </span>
            </button>
          );
        })}
      </div>

      {/* 선택한 날의 일간 목록 */}
      <section
        aria-labelledby="mobile-day-title"
        className="overflow-hidden rounded-2xl border border-line bg-surface"
      >
        <header className="flex items-center gap-2 border-b border-line py-1.5 pr-1.5 pl-4">
          <h3
            id="mobile-day-title"
            className="min-w-0 flex-1 text-sm font-semibold tabular-nums text-fg"
          >
            {date.locale("ko").format("M월 D일 (ddd)")}
            <span className="ml-1.5 font-medium text-fg-subtle">
              {dayEvents.length > 0 ? `${dayEvents.length}개` : ""}
            </span>
          </h3>
          <button
            type="button"
            onClick={() => onOpenDay(date)}
            aria-haspopup="dialog"
            className="h-11 shrink-0 cursor-pointer rounded-full px-3.5 text-sm font-semibold text-brand transition-[background-color] duration-150 ease-soft hover:bg-surface-muted"
          >
            상세 보기
          </button>
        </header>

        {loading || error ? (
          <div className="flex items-center gap-3 border-b border-line px-4 py-2.5 text-sm">
            {loading ? (
              <p className="text-fg-subtle">불러오는 중...</p>
            ) : (
              <>
                <p className="min-w-0 flex-1 text-danger">{error}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="h-10 shrink-0 cursor-pointer rounded-full bg-surface-muted px-3.5 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
                >
                  다시 시도
                </button>
              </>
            )}
          </div>
        ) : null}

        {dayEvents.length === 0 ? (
          loading || error ? null : (
            <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
              <p className="text-sm text-fg-subtle">이 날 일정이 없습니다.</p>
              <button
                type="button"
                onClick={() => onAdd(date)}
                aria-haspopup="dialog"
                className="h-11 cursor-pointer rounded-full bg-surface-muted px-4 text-sm font-semibold text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-hover hover:text-fg"
              >
                이 날 일정 추가
              </button>
            </div>
          )
        ) : (
          <ul className="divide-y divide-line">
            {dayEvents.map((event, index) => {
              const tone = getEventProps(event.bgColor);
              const name = getEventName(event);

              return (
                <li key={`${event.id ?? "fixed"}-${String(event.title)}-${index}`}>
                  <button
                    type="button"
                    onClick={() => onOpenDay(date)}
                    aria-haspopup="dialog"
                    className="flex min-h-14 w-full cursor-pointer items-stretch gap-3 px-3 py-2.5 text-left transition-[background-color] duration-150 ease-soft hover:bg-surface-muted"
                  >
                    <span className="flex w-12 shrink-0 flex-col pt-0.5 tabular-nums text-fg-muted">
                      <TimeCell event={event} />
                    </span>
                    <span
                      className={`min-w-0 flex-1 rounded-lg py-2 pr-3 pl-3.5 ${tone.className}`}
                      style={{
                        ...tone.style,
                        backgroundColor: "var(--event-bg)",
                        color: "var(--event-text)",
                        boxShadow: "inset 3px 0 0 var(--event-accent)",
                      }}
                    >
                      <span className="block text-sm font-semibold break-words">
                        {event.person ? (
                          <span className="font-medium opacity-80">
                            {event.person} ·{" "}
                          </span>
                        ) : null}
                        {name}
                      </span>
                      <span className="block text-xs tabular-nums opacity-80">
                        {describeTime(event)}
                        {event.id == null ? " · 고정" : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};

export default MobileWeekCalendar;
