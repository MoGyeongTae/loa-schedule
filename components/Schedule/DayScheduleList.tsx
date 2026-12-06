"use client";

import { useMemo, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import { canManageSchedule, getAuthUser } from "@/util/Auth/session";
import { deleteScheduleEvent } from "@/util/Calendar/Events/fetchScheduleEvents";
import { getEventProps } from "@/util/Calendar/Events/eventPalette";
import {
  formatMultiDayRange,
  getEventName,
  isEventOnDay,
  isTimeUndetermined,
} from "@/util/Calendar/Events/eventTime";
import { sortEventsByTime } from "@/util/Calendar/Events/sortEventsByTime";
import { notifyScheduleChanged } from "@/util/Calendar/Events/scheduleChanged";

type DayScheduleListProps = {
  day: Dayjs;
  // 고정 일정 + 서버 일정 (useDaySchedule)
  events: CalendarEvent[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

const formatTime = (event: CalendarEvent): string => {
  const multiDay = formatMultiDayRange(event);
  if (multiDay) return `종일 · ${multiDay}`;
  if (isTimeUndetermined(event)) return "종일";

  return `${dayjs(event.start).format("HH:mm")} – ${dayjs(event.end).format("HH:mm")}`;
};

// 서버 일정은 id 가 있고, 고정 일정(코드에 정의된 알바·교대)은 id 가 없다
const isFixed = (event: CalendarEvent) => event.id == null;

// 하루 일정 목록 (홈 드로어와 /[date]/schedule 페이지가 함께 사용)
// 고정 일정은 수정·삭제 없는 '고정' 항목으로, 서버 일정은 권한이 있으면 삭제 버튼과 함께 표시
const DayScheduleList = ({
  day,
  events,
  loading,
  error,
  onRetry,
}: DayScheduleListProps) => {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [authUser] = useState(() =>
    typeof window === "undefined" ? null : getAuthUser(),
  );

  const dayEvents = useMemo(
    () => sortEventsByTime(events.filter((event) => isEventOnDay(event, day))),
    [events, day],
  );

  const handleDelete = async (event: CalendarEvent) => {
    if (event.id == null) return;
    if (!confirm(`"${getEventName(event)}" 일정을 삭제할까요?`)) {
      return;
    }

    setDeletingId(event.id);

    try {
      await deleteScheduleEvent(event.id);
      notifyScheduleChanged();
    } catch (error) {
      console.error(error);
      alert("일정을 삭제하지 못했습니다.");
    } finally {
      setDeletingId(null);
    }
  };

  // 서버 일정을 못 불러와도 고정 일정은 보여 준다
  const status = loading ? (
    <p className="text-sm text-fg-subtle">불러오는 중...</p>
  ) : error ? (
    <div className="flex items-center gap-3 text-sm">
      <p className="text-danger">{error}</p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
      >
        다시 시도
      </button>
    </div>
  ) : null;

  if (dayEvents.length === 0) {
    return (
      <div className="grid gap-3">
        {status}
        {loading || error ? null : (
          <p className="py-6 text-center text-sm text-fg-subtle">
            이 날 등록된 일정이 없습니다.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {status}
      <ul className="grid gap-2">
        {dayEvents.map((event, index) => {
          const fixed = isFixed(event);
          const canDelete =
            !fixed && event.uid != null && canManageSchedule(event.uid, authUser);
          const tone = getEventProps(event.bgColor);
          const name = getEventName(event);

          return (
            <li
              key={`${event.id ?? "fixed"}-${String(event.title)}-${index}`}
              className={`flex min-h-14 items-center gap-3 rounded-lg py-2.5 pr-2 pl-4 ${tone.className}`}
              style={{
                ...tone.style,
                backgroundColor: "var(--event-bg)",
                color: "var(--event-text)",
                boxShadow: "inset 3px 0 0 var(--event-accent)",
              }}
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold break-words">
                  {event.person ? (
                    <span className="font-medium opacity-80">
                      {event.person} ·{" "}
                    </span>
                  ) : null}
                  {name}
                </p>
                <p className="text-xs tabular-nums opacity-80">
                  {formatTime(event)}
                </p>
              </div>
              {fixed ? (
                <span
                  title="코드로 정해진 고정 일정이라 수정·삭제할 수 없습니다."
                  className="shrink-0 rounded-full bg-surface/70 px-2.5 py-0.5 text-xs font-semibold text-fg-muted"
                >
                  고정
                </span>
              ) : canDelete ? (
                <button
                  type="button"
                  disabled={deletingId === event.id}
                  onClick={() => handleDelete(event)}
                  aria-label={`${name} 삭제`}
                  className="h-11 shrink-0 cursor-pointer rounded-md px-3 text-xs font-semibold text-danger sm:h-auto sm:px-2.5 sm:py-1 hover:bg-danger-soft disabled:opacity-60"
                >
                  {deletingId === event.id ? "삭제 중" : "삭제"}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default DayScheduleList;
