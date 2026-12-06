import { Suspense } from "react";
import ScheduleCalendar from "@/components/Calendar/ScheduleCalendar";
import MonthlyMemo from "@/components/MonthlyMemo/MonthlyMemo";
import WeeklySummary from "@/components/Schedule/WeeklySummary";

// 홈: lg 이상은 좌측 주간 캘린더 + 우측 사이드 패널(일정 요약 / 월별 메모) 2열,
// lg 미만은 일정 요약 → 캘린더 → 월별 메모 순서로 세로 배치
export default function Home() {
  return (
    <div className="flex w-full min-w-0 flex-1 flex-col lg:h-[calc(100dvh-76px)] lg:flex-row lg:overflow-hidden">
      {/* 주간 캘린더 */}
      <main className="order-2 min-w-0 px-4 py-5 lg:order-none lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:px-6">
        <ScheduleCalendar />
      </main>

      {/* 사이드 패널: lg 미만에서는 contents 로 풀려 요약·메모가 각자 순서를 가진다 */}
      <aside className="thin-scroll contents lg:flex lg:w-[380px] lg:shrink-0 lg:flex-col lg:divide-y lg:divide-line lg:overflow-y-auto lg:border-l lg:border-line lg:bg-surface">
        {/* 오늘 / 이번 주 일정 요약 */}
        <div className="order-1 border-b border-line bg-surface lg:order-none lg:border-b-0">
          <WeeklySummary />
        </div>
        {/* 월별 메모 (useSearchParams 사용으로 Suspense 경계 필요) */}
        <div className="order-3 border-t border-line bg-surface lg:order-none lg:border-t-0">
          <Suspense fallback={null}>
            <MonthlyMemo />
          </Suspense>
        </div>
      </aside>
    </div>
  );
}
