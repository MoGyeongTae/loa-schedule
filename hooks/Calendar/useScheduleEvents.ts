"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarEventData } from "@/types/Calendar/CalendarEventData";
import { EventDateRange } from "@/types/Calendar/EventDateRange";
import { fetchScheduleEvents } from "@/util/Calendar/Events/fetchScheduleEvents";
import { SCHEDULE_CHANGED_EVENT } from "@/util/Calendar/Events/scheduleChanged";
import { toCalendarEvents } from "@/util/Calendar/Events/toCalendarEvents";

const DEFAULT_ERROR_MESSAGE = "일정을 불러오지 못했습니다.";

// 네트워크 오류(fetch의 TypeError: 'Failed to fetch' 등)나 빈 메시지는 기본 문구로 대체
const toErrorMessage = (error: unknown): string => {
  if (!(error instanceof Error) || error instanceof TypeError) {
    return DEFAULT_ERROR_MESSAGE;
  }

  return error.message || DEFAULT_ERROR_MESSAGE;
};

type RequestStatus = {
  // 이 결과가 어떤 요청(기간 + reload 회차)에 대한 것인지
  key: string;
  error: string | null;
};

// 기간 내 서버 일정 조회 후 캘린더 이벤트로 변환
export const useScheduleEvents = (range: EventDateRange) => {
  const [scheduleData, setScheduleData] = useState<CalendarEventData[]>([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<RequestStatus | null>(null);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  // 다른 곳(드로어·추가 폼 등)에서 일정을 생성·삭제하면 다시 불러온다
  useEffect(() => {
    window.addEventListener(SCHEDULE_CHANGED_EVENT, reload);
    return () => window.removeEventListener(SCHEDULE_CHANGED_EVENT, reload);
  }, [reload]);

  const requestKey = `${range.start.valueOf()}-${range.end.valueOf()}#${reloadKey}`;

  useEffect(() => {
    let ignore = false;

    fetchScheduleEvents(range)
      .then((data) => {
        if (ignore) return;
        setScheduleData(data);
        setStatus({ key: requestKey, error: null });
      })
      .catch((error: unknown) => {
        console.error("schedule-events", error);
        if (ignore) return;
        setStatus({ key: requestKey, error: toErrorMessage(error) });
      });

    return () => {
      ignore = true;
    };
  }, [range, requestKey]);

  const events = useMemo(
    () => toCalendarEvents(scheduleData, range),
    [scheduleData, range],
  );

  const loading = status?.key !== requestKey;

  return {
    events,
    items: scheduleData,
    loading,
    error: loading ? null : (status?.error ?? null),
    reload,
  };
};
