"use client";

import { useMemo, useState } from "react";
import dayjs from "dayjs";
import type { CalendarEventData } from "@/types/Calendar/CalendarEventData";
import { canManageSchedule, getAuthUser } from "@/util/Auth/session";
import { deleteScheduleEvent } from "@/util/Calendar/Events/fetchScheduleEvents";
import { getEventSwatchProps } from "@/util/Calendar/Events/eventPalette";

type DayScheduleListProps = {
  date: string;
  items: CalendarEventData[];
  onDeleted: () => void;
};

function isOnDate(item: CalendarEventData, date: dayjs.Dayjs): boolean {
  if (item.week_days && item.week_days.length > 0) {
    const start = dayjs(item.event_date).startOf("day");
    return (
      (date.isAfter(start, "day") || date.isSame(start, "day")) &&
      item.week_days.includes(date.day())
    );
  }

  return dayjs(item.event_date).isSame(date, "day");
}

function formatTimeRange(item: CalendarEventData): string {
  if (!item.start_time || !item.end_time) {
    return "종일";
  }

  return `${item.start_time.slice(0, 5)} – ${item.end_time.slice(0, 5)}`;
}

const DayScheduleList = ({ date, items, onDeleted }: DayScheduleListProps) => {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [authUser] = useState(() =>
    typeof window === "undefined" ? null : getAuthUser(),
  );

  const dayItems = useMemo(() => {
    const parsed = dayjs(date);
    const target = parsed.isValid() ? parsed.startOf("day") : dayjs().startOf("day");
    return items.filter((item) => isOnDate(item, target));
  }, [date, items]);

  const handleDelete = async (item: CalendarEventData) => {
    if (!confirm(`"${item.name}" 일정을 삭제할까요?`)) {
      return;
    }

    setDeletingId(item.id);

    try {
      await deleteScheduleEvent(item.id);
      onDeleted();
    } catch (error) {
      console.error(error);
      alert("일정을 삭제하지 못했습니다.");
    } finally {
      setDeletingId(null);
    }
  };

  if (dayItems.length === 0) {
    return (
      <p className="mt-6 text-sm text-fg-muted">
        이 날 등록된 일정이 없습니다.
      </p>
    );
  }

  return (
    <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {dayItems.map((item) => {
        const canDelete = canManageSchedule(item.uid, authUser);
        // 값이 없으면 캘린더와 같은 기본 색, 빈 문자열·무효 값은 getEventSwatchProps 가 브랜드 색으로 처리
        const bgColor = item.event_options?.bgColor;
        const swatch = getEventSwatchProps(
          bgColor == null
            ? "#84b6f4"
            : typeof bgColor === "string"
              ? bgColor
              : null,
        );

        return (
          <li
            key={item.id}
            className="flex items-center gap-3 px-4 py-3"
          >
            <span
              className={`h-3 w-3 shrink-0 rounded-full ${swatch.className}`}
              style={swatch.style}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-fg">
                {item.user_name} · {item.name}
              </p>
              <p className="text-xs tabular-nums text-fg-muted">
                {formatTimeRange(item)}
              </p>
            </div>
            {canDelete ? (
              <button
                type="button"
                disabled={deletingId === item.id}
                onClick={() => handleDelete(item)}
                className="cursor-pointer rounded-lg px-3 py-1.5 text-sm text-danger hover:bg-danger-soft disabled:opacity-60"
              >
                {deletingId === item.id ? "삭제 중" : "삭제"}
              </button>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};

export default DayScheduleList;
