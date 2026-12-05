import { Suspense } from "react";
import ScheduleCalendar from "@/components/Calendar/ScheduleCalendar";
import MonthlyMemo from "@/components/MonthlyMemo/MonthlyMemo";
import WeeklySummary from "@/components/Schedule/WeeklySummary";

export default function Home() {
  return (
    <div className="flex min-w-0 w-full flex-1 flex-col">
      {/* 오늘 / 이번 주 일정 요약 */}
      <WeeklySummary />
      {/* 월별 메모 (useSearchParams 사용으로 Suspense 경계 필요) */}
      <Suspense fallback={null}>
        <MonthlyMemo />
      </Suspense>
      {/* 캘린더 */}
      <ScheduleCalendar />
    </div>
  );
}
