"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useMediaQuery } from "@/hooks/useMediaQuery";

type HomeTab = "calendar" | "summary" | "memo";

const TABS: { id: HomeTab; label: string }[] = [
  { id: "calendar", label: "캘린더" },
  { id: "summary", label: "요약" },
  { id: "memo", label: "메모" },
];

type HomeTabsProps = {
  calendar: ReactNode;
  summary: ReactNode;
  memo: ReactNode;
};

const tabClass = (active: boolean) =>
  `flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full text-sm font-semibold transition-[background-color,color,box-shadow] duration-200 ease-soft ${
    active
      ? "bg-surface text-fg shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
      : "text-fg-muted hover:text-fg"
  }`;

// 홈 레이아웃
// - lg 이상: 좌측 주간 캘린더 + 우측 사이드 패널(일정 요약 / 월별 메모) 2열 (탭 없음)
// - lg 미만: 상단 세그먼트 탭(캘린더·요약·메모)으로 한 번에 한 영역만 보여 캘린더가 첫 화면에 오게 한다.
//   세 영역은 계속 마운트해 두고 hidden 으로만 전환해 탭을 오가도 상태(선택 날짜·메모 달)가 유지된다.
const HomeTabs = ({ calendar, summary, memo }: HomeTabsProps) => {
  const searchParams = useSearchParams();
  const baseId = useId();
  // lg 이상은 탭 없이 2열로 모두 보이므로 탭 패널 역할을 붙이지 않는다
  const isWide = useMediaQuery("(min-width: 1024px)", true);
  // 메모 저장·취소 후 /?memoMonth=... 로 돌아오면 메모 탭부터 보여 준다
  const [tab, setTab] = useState<HomeTab>(() =>
    searchParams.has("memoMonth") ? "memo" : "calendar",
  );

  const tabId = (id: HomeTab) => `${baseId}-tab-${id}`;
  const panelId = (id: HomeTab) => `${baseId}-panel-${id}`;

  // 좌우 화살표·Home·End 로 탭 이동 (WAI-ARIA 탭 패턴)
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = TABS.findIndex((item) => item.id === tab);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    else return;

    event.preventDefault();
    setTab(TABS[next].id);
    document.getElementById(tabId(TABS[next].id))?.focus();
  };

  const panelProps = (id: HomeTab) =>
    isWide
      ? {}
      : { id: panelId(id), role: "tabpanel", "aria-labelledby": tabId(id) };

  return (
    <div className="flex w-full min-w-0 flex-1 flex-col lg:h-[calc(100dvh-76px)] lg:flex-row lg:overflow-hidden">
      {/* lg 미만 세그먼트 탭: 헤더 아래에 붙어 스크롤해도 보인다 */}
      <div className="sticky top-[60px] z-30 border-b border-line bg-surface px-4 py-2 md:top-[76px] lg:hidden">
        <div
          role="tablist"
          aria-label="홈 보기"
          onKeyDown={handleKeyDown}
          className="mx-auto flex max-w-xl items-center rounded-full bg-surface-muted p-0.5"
        >
          {TABS.map((item) => {
            const active = item.id === tab;
            return (
              <button
                key={item.id}
                id={tabId(item.id)}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={panelId(item.id)}
                tabIndex={active ? 0 : -1}
                onClick={() => setTab(item.id)}
                className={tabClass(active)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 주간 캘린더 */}
      <main
        className={`min-w-0 px-4 py-4 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:px-6 lg:py-5 ${
          tab === "calendar" ? "" : "hidden"
        }`}
      >
        <div
          {...panelProps("calendar")}
          className="min-w-0 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col"
        >
          {calendar}
        </div>
      </main>

      {/* 사이드 패널: lg 미만에서는 contents 로 풀려 선택한 탭의 영역만 보인다 */}
      <aside className="thin-scroll contents lg:flex lg:w-[380px] lg:shrink-0 lg:flex-col lg:divide-y lg:divide-line lg:overflow-y-auto lg:border-l lg:border-line lg:bg-surface">
        {/* 오늘 / 이번 주 일정 요약 */}
        <div
          {...panelProps("summary")}
          className={`flex-1 bg-surface lg:block lg:flex-none ${
            tab === "summary" ? "" : "hidden"
          }`}
        >
          {summary}
        </div>
        {/* 월별 메모 */}
        <div
          {...panelProps("memo")}
          className={`flex-1 bg-surface lg:block lg:flex-none ${
            tab === "memo" ? "" : "hidden"
          }`}
        >
          {memo}
        </div>
      </aside>
    </div>
  );
};

export default HomeTabs;
