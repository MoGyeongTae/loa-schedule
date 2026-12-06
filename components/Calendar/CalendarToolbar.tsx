"use client";

import { createContext, useContext } from "react";
import type { ToolbarProps } from "react-big-calendar";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";

type CalendarFilterContextValue = {
  onlyMine: boolean;
  setOnlyMine: (value: boolean) => void;
  // "+ 일정 추가" (홈 드로어의 추가 폼 열기)
  onAdd: () => void;
};

// react-big-calendar 툴바에 필터 상태를 넘기기 위한 컨텍스트
// (components.toolbar 를 렌더마다 새로 만들면 툴바가 다시 마운트되므로 컨텍스트로 전달)
export const CalendarFilterContext = createContext<CalendarFilterContextValue>({
  onlyMine: false,
  setOnlyMine: () => {},
  onAdd: () => {},
});

const NAV_BUTTON_CLASS =
  "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full px-2 text-xs font-semibold text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-hover hover:text-fg";

const segmentClass = (active: boolean) =>
  `cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-[background-color,color,box-shadow] duration-200 ease-soft ${
    active
      ? "bg-surface text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
      : "text-fg-muted hover:text-fg"
  }`;

const CalendarToolbar = ({
  label,
  onNavigate,
  localizer: { messages },
}: ToolbarProps<CalendarEvent>) => {
  const { onlyMine, setOnlyMine, onAdd } = useContext(CalendarFilterContext);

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
        <button
          type="button"
          onClick={onAdd}
          aria-haspopup="dialog"
          className="cursor-pointer rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover"
        >
          + 일정 추가
        </button>
      </div>
    </div>
  );
};

export default CalendarToolbar;
