"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import "dayjs/locale/ko";
import AddScheduleForm from "@/components/Schedule/AddScheduleForm";
import DayScheduleList from "@/components/Schedule/DayScheduleList";
import { useDaySchedule } from "@/hooks/Schedule/useDaySchedule";

export type ScheduleDrawerView = {
  // day: 그 날짜 일정 목록, add: 일정 추가 폼
  mode: "day" | "add";
  date: string;
  // 추가 폼을 일정 목록에서 열었는지 (취소 시 목록으로 돌아감)
  fromDay?: boolean;
};

type ScheduleDrawerProps = {
  open: boolean;
  // 닫히는 동안에도 내용을 그리도록 마지막 view 를 유지해서 넘긴다
  view: ScheduleDrawerView | null;
  onChangeView: (view: ScheduleDrawerView) => void;
  onClose: () => void;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// 모바일은 44px 터치 타깃, sm 이상은 36px
const ICON_BUTTON_CLASS =
  "flex h-11 w-11 shrink-0 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-muted hover:text-fg";

const noopSubscribe = () => () => {};

const DayView = ({ date }: { date: string }) => {
  const { day, events, loading, error, reload } = useDaySchedule(date);

  return (
    <DayScheduleList
      day={day}
      events={events}
      loading={loading}
      error={error}
      onRetry={reload}
    />
  );
};

const formatTitle = (date: string) => {
  const parsed = dayjs(date);
  if (!parsed.isValid()) return { title: date, sub: "" };

  return {
    title: parsed.locale("ko").format("M월 D일 (ddd)"),
    sub: parsed.format("YYYY년"),
  };
};

// 홈 위에 겹쳐 뜨는 우측 슬라이드 드로어: 날짜별 일정 목록 ↔ 일정 추가 폼
// 닫혀 있을 때도 DOM 에 남겨 두고 transform/opacity/visibility 로만 전환한다.
const ScheduleDrawer = ({
  open,
  view,
  onChangeView,
  onClose,
}: ScheduleDrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  // 열림 세션: open 이 false→true 로 바뀔 때만 늘어난다 (다시 열 때 폼 상태 초기화용)
  const [session, setSession] = useState(0);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setSession((value) => value + 1);
  }
  // 닫힘 슬라이드가 끝난 세션: 이후 내용을 언마운트해 일정 변경 구독·재조회를 멈춘다
  const [closedSession, setClosedSession] = useState<number | null>(null);
  const showContent = open || closedSession !== session;

  // 열릴 때: 이전 포커스 기억 → 패널로 포커스, 배경 스크롤 잠금 / 닫힐 때: 포커스 복귀
  useEffect(() => {
    if (!open) return;

    const active = document.activeElement;
    restoreFocusRef.current = active instanceof HTMLElement ? active : null;
    const frame = requestAnimationFrame(() => panelRef.current?.focus());

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      const target = restoreFocusRef.current;
      if (target?.isConnected) target.focus();
    };
  }, [open]);

  // ESC 로 닫기 + Tab 포커스를 패널 안에 가두기
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      // 포커스된 버튼이 언마운트돼 패널 밖(body 등)에 있으면 패널 안으로 되돌린다
      const outside = !(active && panelRef.current.contains(active));

      if (
        event.shiftKey &&
        (outside || active === first || active === panelRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // 포털 대상(document.body)은 브라우저에서만 있으므로 서버·하이드레이션 단계에서는 그리지 않는다
  const canPortal = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const heading = view ? formatTitle(view.date) : { title: "", sub: "" };
  const isAdd = view?.mode === "add";

  if (!canPortal) return null;

  // 홈 레이아웃(<main> 등) 안이 아니라 document.body 바로 아래 최상위 레이어로 띄운다.
  // 그래야 조상 요소의 쌓임 맥락(stacking context)에 갇히지 않고
  // 고정 헤더(z-50)·우측 사이드바보다 항상 위에 덮인다.
  return createPortal(
    <div
      // 닫힐 때는 슬라이드가 끝난 뒤(240ms) visibility 를 숨겨 포커스·스크린리더에서 빠지게 한다
      className={`fixed inset-0 z-[60] transition-[visibility] duration-0 ${
        open ? "visible" : "pointer-events-none invisible delay-[240ms]"
      }`}
    >
      {/* 백드롭 */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#0d1015]/40 transition-opacity duration-200 ease-soft dark:bg-black/60 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 패널 */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onTransitionEnd={(event) => {
          if (
            !open &&
            event.target === event.currentTarget &&
            event.propertyName === "transform"
          ) {
            setClosedSession(session);
          }
        }}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-line sm:border-l bg-surface shadow-[0_0_40px_rgba(13,16,21,0.18)] outline-none transition-[transform,opacity] duration-[240ms] ease-soft ${
          open ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
      >
        <header className="flex items-center gap-2 border-b border-line py-2.5 pr-2 pl-4 sm:py-3.5 sm:pr-5 sm:pl-5">
          {isAdd && view?.fromDay ? (
            <button
              type="button"
              aria-label="일정 목록으로"
              onClick={() => onChangeView({ mode: "day", date: view.date })}
              className={`${ICON_BUTTON_CLASS} -ml-1.5`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium tabular-nums text-fg-subtle">
              {isAdd ? "일정 추가" : heading.sub}
            </p>
            <h2
              id={titleId}
              className="truncate text-lg font-semibold tracking-tight tabular-nums text-fg"
            >
              {isAdd ? "새 일정" : heading.title}
            </h2>
          </div>
          {view && !isAdd ? (
            <button
              type="button"
              onClick={() =>
                onChangeView({ mode: "add", date: view.date, fromDay: true })
              }
              className="h-11 shrink-0 cursor-pointer rounded-full bg-brand px-4 text-sm sm:h-9 sm:px-3.5 sm:text-xs font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover"
            >
              + 일정 추가
            </button>
          ) : null}
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className={ICON_BUTTON_CLASS}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {view == null || !showContent ? null : isAdd ? (
            <AddScheduleForm
              // 날짜가 바뀌거나 다시 열리면 폼 초기값을 새로 잡는다
              key={`add-${session}-${view.date}`}
              date={view.date}
              embedded
              onDone={(savedDate) =>
                onChangeView({ mode: "day", date: savedDate })
              }
              onCancel={() =>
                view.fromDay
                  ? onChangeView({ mode: "day", date: view.date })
                  : onClose()
              }
            />
          ) : (
            <DayView date={view.date} />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ScheduleDrawer;
