import { type Dayjs } from "dayjs";
import { EventDateRange } from "@/types/Calendar/EventDateRange";

// 한 주의 시작 요일 (0=일요일 ... 6=토요일). 로스트아크 주간 초기화 기준 수요일.
// 주 단위 계산은 모두 이 상수를 사용한다.
export const WEEK_START_DAY = 3;

// 기준 날짜가 속한 주의 범위 (시작 요일 00:00 ~ 6일 뒤 23:59:59)
export const getWeekRange = (date: Dayjs): EventDateRange => {
  const day = date.startOf("day");
  const start = day.subtract((day.day() - WEEK_START_DAY + 7) % 7, "day");

  return {
    start,
    end: start.add(6, "day").endOf("day"),
  };
};
