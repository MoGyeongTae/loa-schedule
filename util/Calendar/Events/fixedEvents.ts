import dayjs from "dayjs";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import type { EventDateRange } from "@/types/Calendar/EventDateRange";
import { expandCycleDays } from "./expandCycleDays";
import { expandWeeklyDays } from "./expandWeeklyDays";

// 서버에 저장되지 않은 고정 일정 (주간 캘린더·일정 요약이 함께 사용)
// 기간(range) 안에 걸치는 고정 일정 이벤트를 돌려준다.
export const getFixedEvents = (range: EventDateRange): CalendarEvent[] => [
  ...expandWeeklyDays(
    "경태 - 알바",
    "경태",
    [1, 3, 5],
    range,
    {
      bgColor: "#84b6f4",
      textColor: "#ffffff",
    },
    {
      startHour: 10,
      startMinute: 0,
      endHour: 20,
      endMinute: 0,
    },
  ),
  ...expandCycleDays(
    dayjs("2026-08-03"),
    [
      {
        title: "용중 - 주간",
        person: "용중",
        days: 2,
        bgColor: "#f8de7e",
        textColor: "#ffffff",
      },
      {
        title: "용중 - 야간",
        person: "용중",
        days: 2,
        bgColor: "#1c4c96",
        textColor: "#ffffff",
      },
      {
        title: "용중 - 비번",
        person: "용중",
        days: 2,
        bgColor: "#03bb85",
        textColor: "#ffffff",
      },
    ],
    range,
  ),
];
