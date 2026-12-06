// 일정 생성·삭제 후 화면의 모든 일정 조회(useScheduleEvents)를 다시 불러오게 하는 브라우저 이벤트
export const SCHEDULE_CHANGED_EVENT = "loa-schedule-changed";

export const notifyScheduleChanged = (): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(SCHEDULE_CHANGED_EVENT));
};
