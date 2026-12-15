"use client";

import { useCallback, useMemo, useState } from "react";
import type { Dayjs } from "dayjs";
import "dayjs/locale/ko";
import RaidTimeDrawer from "@/components/RaidTime/RaidTimeDrawer";
import { useRaidTimes } from "@/hooks/RaidTime/useRaidTimes";
import type { CalendarEvent } from "@/types/Calendar/CalendarEvent";
import type { EventDateRange } from "@/types/Calendar/EventDateRange";
import type { RaidTimeSettings } from "@/types/RaidTime/RaidTime";
import { getAuthUser } from "@/util/Auth/session";
import {
  computeWeekAvailability,
  formatDuration,
  formatMinutes,
  type DayAvailability,
} from "@/util/Calendar/RaidTime/availableTime";

type RaidAvailableTimeProps = {
  today: Dayjs;
  range: EventDateRange;
  // 서버 일정(반복 펼침 포함) + 고정 일정. 팀 전체 기준(내 일정만 보기와 무관)
  weekEvents: CalendarEvent[];
  eventsLoading: boolean;
  eventsError: string | null;
  onRetryEvents: () => void;
};

const EMPTY_SETTINGS: RaidTimeSettings = { weekday: [], weekend: [] };

const RETRY_BUTTON_CLASS =
  "mt-2 h-11 cursor-pointer rounded-full bg-surface-muted px-4 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg lg:h-auto lg:px-3.5 lg:py-1.5";

// user_role 1·2 만 편집. 토큰에서 역할을 못 읽으면 편집을 열어 두고 저장 시 403 으로 안내한다
const canEditRaidTimes = (): boolean => {
  const user = getAuthUser();
  if (!user) return true;
  return user.user_role === 1 || user.user_role === 2;
};

const DayRow = ({ day, isToday }: { day: DayAvailability; isToday: boolean }) => {
  const label = day.date.locale("ko").format("M/D (dd)");

  return (
    <li
      className={`flex items-start gap-3 rounded-lg px-2.5 py-2 ${
        isToday ? "bg-brand-soft" : ""
      }`}
    >
      <time
        dateTime={day.date.format("YYYY-MM-DD")}
        className={`w-17 shrink-0 whitespace-nowrap pt-px text-xs font-semibold tabular-nums ${
          isToday ? "text-brand" : "text-fg-subtle"
        }`}
      >
        {label}
      </time>
      <div className="min-w-0 flex-1">
        {day.allowed.length === 0 ? (
          <p className="text-xs text-fg-subtle">설정된 시간 없음</p>
        ) : day.available.length === 0 ? (
          <p className="text-xs text-fg-subtle">가능한 시간 없음</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {day.available.map((interval) => (
              <li
                key={interval.start}
                className="rounded-md border border-line bg-surface px-1.5 text-xs font-medium tabular-nums text-fg"
              >
                {formatMinutes(interval.start)}–{formatMinutes(interval.end)}
              </li>
            ))}
          </ul>
        )}
      </div>
      <span
        className={`shrink-0 whitespace-nowrap pt-px text-xs font-semibold tabular-nums ${
          day.totalMinutes > 0 ? "text-fg" : "text-fg-subtle"
        }`}
      >
        {day.totalMinutes > 0 ? formatDuration(day.totalMinutes) : "–"}
      </span>
    </li>
  );
};

// 홈 요약 맨 위: 이번 주 날짜별 "다같이 가능한 시간" (평일/주말 허용 범위 - 바쁜 일정)
const RaidAvailableTime = ({
  today,
  range,
  weekEvents,
  eventsLoading,
  eventsError,
  onRetryEvents,
}: RaidAvailableTimeProps) => {
  const raidTimes = useRaidTimes();
  const { replace } = raidTimes;
  const [drawerOpen, setDrawerOpen] = useState(false);
  // 카드는 브라우저에서 열리는 드로어에서만 역할을 쓰므로 초기값에서 토큰을 읽는다
  const [canEdit] = useState(() =>
    typeof window === "undefined" ? false : canEditRaidTimes(),
  );

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  // 저장 후 카드가 새 값으로 다시 계산된다 (드로어 닫기는 드로어가 처리)
  const handleSaved = useCallback(
    (settings: RaidTimeSettings) => replace(settings),
    [replace],
  );

  const settings = raidTimes.settings;
  const week = useMemo(
    () => (settings ? computeWeekAvailability(range, settings, weekEvents) : null),
    [range, settings, weekEvents],
  );
  const isEmpty =
    settings != null &&
    settings.weekday.length === 0 &&
    settings.weekend.length === 0;

  const loading = raidTimes.loading || eventsLoading;
  const error = raidTimes.error ?? eventsError;
  const retry = () => {
    if (raidTimes.error) raidTimes.reload();
    if (eventsError) onRetryEvents();
  };

  return (
    <section className="min-w-0 px-5 py-5">
      <div className="mb-1 flex items-center gap-2">
        <h2 className="text-lg font-semibold tracking-tight text-fg">
          다같이 가능한 시간
        </h2>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          disabled={!settings}
          className="ml-auto flex h-11 shrink-0 cursor-pointer items-center rounded-full bg-surface-muted px-4 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg disabled:cursor-default disabled:opacity-60 lg:h-auto lg:px-3 lg:py-1"
        >
          설정
        </button>
      </div>
      <p className="mb-3 text-xs text-fg-subtle">
        시간이 확정된 일정 기준 (종일·시간 미정·자정 넘김 일정 제외)
      </p>

      {loading ? (
        <p className="py-2 text-sm text-fg-subtle">불러오는 중...</p>
      ) : error ? (
        <div className="py-2 text-sm">
          <p className="text-danger">{error}</p>
          <button type="button" onClick={retry} className={RETRY_BUTTON_CLASS}>
            다시 시도
          </button>
        </div>
      ) : isEmpty || !week ? (
        <div className="rounded-lg bg-surface-muted px-3.5 py-3 text-sm">
          <p className="font-medium text-fg">
            아직 레이드 시간이 설정되지 않았습니다.
          </p>
          <p className="mt-0.5 text-xs text-fg-muted">
            {canEdit
              ? "평일·주말 레이드 가능 시간을 정하면 이번 주 다같이 가능한 시간을 계산해 드립니다."
              : "운영진이 레이드 시간을 정하면 이번 주 다같이 가능한 시간이 표시됩니다."}
          </p>
          {canEdit ? (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-2.5 h-11 cursor-pointer rounded-full bg-brand px-4 text-sm font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover lg:h-9 lg:px-3.5 lg:text-xs"
            >
              레이드 시간 설정하기
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <p className="mb-2 flex items-baseline justify-between text-xs font-semibold tabular-nums text-fg-subtle">
            <span>
              이번 주({range.start.format("M/D")} ~ {range.end.format("M/D")})
            </span>
            <span>
              합계{" "}
              <span className="text-sm text-fg">
                {formatDuration(week.totalMinutes)}
              </span>
            </span>
          </p>
          <ul className="-mx-2.5 grid gap-0.5">
            {week.days.map((day) => (
              <DayRow
                key={day.date.valueOf()}
                day={day}
                isToday={day.date.isSame(today, "day")}
              />
            ))}
          </ul>
        </>
      )}

      <RaidTimeDrawer
        open={drawerOpen}
        settings={settings ?? EMPTY_SETTINGS}
        canEdit={canEdit}
        onSaved={handleSaved}
        onClose={closeDrawer}
      />
    </section>
  );
};

export default RaidAvailableTime;
