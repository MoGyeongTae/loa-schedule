import { Suspense } from "react";
import ScheduleCalendar from "@/components/Calendar/ScheduleCalendar";
import HomeTabs from "@/components/layouts/HomeTabs";
import MonthlyMemo from "@/components/MonthlyMemo/MonthlyMemo";
import HomeSummary from "@/components/Schedule/HomeSummary";

// 홈: lg 이상은 좌측 주간 캘린더 + 우측 사이드 패널(다같이 가능한 시간·일정 요약 / 월별 메모) 2열,
// lg 미만은 상단 세그먼트 탭(캘린더·요약·메모)으로 캘린더를 먼저 보여 준다
// (HomeTabs·MonthlyMemo 가 useSearchParams 를 써서 Suspense 경계 필요)
export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeTabs
        calendar={<ScheduleCalendar />}
        summary={<HomeSummary />}
        memo={<MonthlyMemo />}
      />
    </Suspense>
  );
}
