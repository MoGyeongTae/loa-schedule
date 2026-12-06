"use client";

import { createContext, useContext } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import type { ToolbarProps } from "react-big-calendar";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

type CalendarFilterContextValue = {
  onlyMine: boolean;
  setOnlyMine: (value: boolean) => void;
};

// react-big-calendar 툴바에 필터 상태를 넘기기 위한 컨텍스트
// (components.toolbar 를 렌더마다 새로 만들면 툴바가 다시 마운트되므로 컨텍스트로 전달)
export const CalendarFilterContext = createContext<CalendarFilterContextValue>({
  onlyMine: false,
  setOnlyMine: () => {},
});

const NAV_BUTTON_CLASS =
  "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full px-2 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg";

const segmentClass = (active: boolean) =>
  `cursor-pointer rounded-full px-3 py-1 text-xs font-semibold ${
    active
      ? "bg-surface text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
      : "text-fg-muted hover:text-fg"
  }`;

const CalendarToolbar = ({
  label,
  onNavigate,
  localizer: { messages },
}: ToolbarProps<CalendarEvent>) => {
  const { onlyMine, setOnlyMine } = useContext(CalendarFilterContext);
  // 기존 일정 추가 화면(/[date]/add)으로 이동 — 기본 날짜는 오늘
  const addHref = `/${dayjs().format("YYYY-MM-DD")}/add`;

  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex items-center gap-1">
        <div className="flex items-center rounded-full bg-surface-muted p-0.5">
          <button
            type="button"
            aria-label="이전 주"
            onClick={() => onNavigate("PREV")}
            className={NAV_BUTTON_CLASS}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => onNavigate("TODAY")}
            className={NAV_BUTTON_CLASS}
          >
            {messages.today}
          </button>
          <button
            type="button"
            aria-label="다음 주"
            onClick={() => onNavigate("NEXT")}
            className={NAV_BUTTON_CLASS}
          >
            ›
          </button>
        </div>
        <h2 className="ml-2 text-base font-semibold tracking-tight tabular-nums text-fg">
          {label}
        </h2>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div
          role="group"
          aria-label="일정 필터"
          className="flex items-center rounded-full bg-surface-muted p-0.5"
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
        <Link
          href={addHref}
          className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
        >
          + 일정 추가
        </Link>
      </div>
    </div>
  );
};

export default CalendarToolbar;
