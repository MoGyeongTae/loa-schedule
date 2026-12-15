import dayjs, { type Dayjs } from "dayjs";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import type { EventDateRange } from "@/types/Calendar/EventDateRange";
import type {
  RaidTimeKind,
  RaidTimeRange,
  RaidTimeSettings,
} from "@/types/RaidTime/RaidTime";

const DAY_MINUTES = 24 * 60;

// 하루 안의 [start, end) 분 단위 구간 (0 ~ 1440)
export type MinuteInterval = {
  start: number;
  end: number;
};

export type DayAvailability = {
  date: Dayjs;
  kind: RaidTimeKind;
  // 그날 요일 구분에 설정된 허용 구간(병합 후)
  allowed: MinuteInterval[];
  // 허용 구간 - 바쁜 일정 합집합
  available: MinuteInterval[];
  totalMinutes: number;
};

export type WeekAvailability = {
  days: DayAvailability[];
  totalMinutes: number;
};

// "HH:MM"(또는 "HH:MM:SS") -> 분 (잘못된 값이면 null, "24:00" 은 하루 끝으로 허용)
export const parseTimeToMinutes = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = match[3] ? Number(match[3]) : 0;
  if (
    minute > 59 ||
    second > 59 ||
    hour > 24 ||
    (hour === 24 && (minute > 0 || second > 0))
  ) {
    return null;
  }

  return hour * 60 + minute;
};

// 분 -> "HH:MM" (1440 은 "24:00")
export const formatMinutes = (minutes: number): string => {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
};

// 분 -> "3시간 30분" / "45분" / "0분"
export const formatDuration = (minutes: number): string => {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  if (hour === 0) return `${minute}분`;
  return minute === 0 ? `${hour}시간` : `${hour}시간 ${minute}분`;
};

// 월~금 = 평일, 토·일 = 주말
export const getRaidTimeKind = (day: Dayjs): RaidTimeKind => {
  const weekday = day.day();
  return weekday === 0 || weekday === 6 ? "weekend" : "weekday";
};

// 겹치거나 맞닿은 구간을 합친다 (start 기준 정렬된 새 배열)
export const mergeIntervals = (
  intervals: MinuteInterval[],
): MinuteInterval[] => {
  const sorted = intervals
    .filter((interval) => interval.start < interval.end)
    .sort((a, b) => a.start - b.start);
  const merged: MinuteInterval[] = [];

  for (const interval of sorted) {
    const last = merged[merged.length - 1];
    if (last && interval.start <= last.end) {
      last.end = Math.max(last.end, interval.end);
    } else {
      merged.push({ ...interval });
    }
  }

  return merged;
};

// 병합된 base 구간들에서 병합된 busy 구간들을 뺀다
export const subtractIntervals = (
  base: MinuteInterval[],
  busy: MinuteInterval[],
): MinuteInterval[] => {
  const result: MinuteInterval[] = [];

  for (const interval of base) {
    let cursor = interval.start;
    for (const block of busy) {
      if (block.end <= cursor) continue;
      if (block.start >= interval.end) break;
      if (block.start > cursor) result.push({ start: cursor, end: block.start });
      cursor = Math.max(cursor, block.end);
      if (cursor >= interval.end) break;
    }
    if (cursor < interval.end) result.push({ start: cursor, end: interval.end });
  }

  return result;
};

const toAllowedIntervals = (ranges: RaidTimeRange[]): MinuteInterval[] =>
  mergeIntervals(
    ranges.flatMap((range) => {
      const start = parseTimeToMinutes(range.start_time);
      const end = parseTimeToMinutes(range.end_time);
      if (start == null || end == null || start >= end) return [];
      return [{ start: Math.min(start, DAY_MINUTES), end: Math.min(end, DAY_MINUTES) }];
    }),
  );

// 바쁜 일정으로 셀 수 있는 일정만 그날 분 구간으로 변환:
// 시간이 확정되고(종일·시간 미정 제외) start < end 이며 같은 날 안에(자정 정각까지) 끝나는 일정
export const toBusyInterval = (
  event: CalendarEvent,
): { date: string; interval: MinuteInterval } | null => {
  if (event.allDay || !event.start || !event.end) return null;

  const start = dayjs(event.start);
  const end = dayjs(event.end);
  if (!start.isValid() || !end.isValid()) return null;
  // 22:00~24:00 처럼 그날 자정에 끝나는 일정(다음 날 00:00 정각 종료)은 하루 끝(1440)까지로 본다
  const endsAtMidnight = end.isSame(start.add(1, "day").startOf("day"));
  if (!start.isBefore(end) || (!start.isSame(end, "day") && !endsAtMidnight)) {
    return null;
  }

  return {
    date: start.format("YYYY-MM-DD"),
    interval: {
      start: start.hour() * 60 + start.minute(),
      end: endsAtMidnight ? DAY_MINUTES : end.hour() * 60 + end.minute(),
    },
  };
};

// 기간(range)의 날짜별 다같이 가능한 시간과 합계
export const computeWeekAvailability = (
  range: EventDateRange,
  settings: RaidTimeSettings,
  events: CalendarEvent[],
): WeekAvailability => {
  const allowedByKind: Record<RaidTimeKind, MinuteInterval[]> = {
    weekday: toAllowedIntervals(settings.weekday),
    weekend: toAllowedIntervals(settings.weekend),
  };

  const busyByDate = new Map<string, MinuteInterval[]>();
  for (const event of events) {
    const busy = toBusyInterval(event);
    if (!busy) continue;
    const list = busyByDate.get(busy.date) ?? [];
    list.push(busy.interval);
    busyByDate.set(busy.date, list);
  }

  const days: DayAvailability[] = [];
  for (
    let day = range.start.startOf("day");
    !day.isAfter(range.end, "day");
    day = day.add(1, "day")
  ) {
    const kind = getRaidTimeKind(day);
    const allowed = allowedByKind[kind];
    const busy = mergeIntervals(busyByDate.get(day.format("YYYY-MM-DD")) ?? []);
    const available = subtractIntervals(allowed, busy);
    const totalMinutes = available.reduce(
      (sum, interval) => sum + interval.end - interval.start,
      0,
    );

    days.push({ date: day, kind, allowed, available, totalMinutes });
  }

  return {
    days,
    totalMinutes: days.reduce((sum, day) => sum + day.totalMinutes, 0),
  };
};

export const MAX_RAID_TIME_RANGES = 10;

// 설정 폼 검증: 구분별 최대 개수, 각 범위 형식과 start < end. 문제 없으면 null
export const validateRaidTimeRanges = (
  ranges: RaidTimeRange[],
): string | null => {
  if (ranges.length > MAX_RAID_TIME_RANGES) {
    return `시간 범위는 ${MAX_RAID_TIME_RANGES}개까지 추가할 수 있습니다.`;
  }

  for (const range of ranges) {
    const start = parseTimeToMinutes(range.start_time);
    const end = parseTimeToMinutes(range.end_time);
    if (start == null || end == null) {
      return "시작·종료 시간을 모두 입력해 주세요.";
    }
    if (start >= end) {
      return "종료 시간은 시작 시간보다 늦어야 합니다.";
    }
  }

  return null;
};
