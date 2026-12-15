"use client";

import {
  useCallback,
  useId,
  useRef,
  useState,
  type SubmitEvent,
} from "react";
import { createPortal } from "react-dom";
import { useDrawerDialog } from "@/hooks/useDrawerDialog";
import type {
  RaidTimeKind,
  RaidTimeRange,
  RaidTimeSettings,
} from "@/types/RaidTime/RaidTime";
import {
  MAX_RAID_TIME_RANGES,
  validateRaidTimeRanges,
} from "@/util/Calendar/RaidTime/availableTime";
import {
  RaidTimeRequestError,
  saveRaidTimes,
} from "@/util/Calendar/RaidTime/fetchRaidTimes";

type RaidTimeDrawerProps = {
  open: boolean;
  // 열 때 기준이 되는 현재 설정 (드로어를 열 때마다 이 값으로 폼을 새로 잡는다)
  settings: RaidTimeSettings;
  // false 면 읽기 전용 (user_role 1·2 가 아닌 사용자)
  canEdit: boolean;
  onSaved: (settings: RaidTimeSettings) => void;
  onClose: () => void;
};

const SECTIONS: { kind: RaidTimeKind; label: string; sub: string }[] = [
  { kind: "weekday", label: "평일", sub: "월~금" },
  { kind: "weekend", label: "주말", sub: "토·일" },
];

const FORBIDDEN_MESSAGE = "레이드 시간은 운영진만 바꿀 수 있습니다.";

// 모바일은 44px 터치 타깃, sm 이상은 36px
const ICON_BUTTON_CLASS =
  "flex h-11 w-11 shrink-0 sm:h-9 sm:w-9 cursor-pointer items-center justify-center rounded-full text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-muted hover:text-fg";

const FIELD_CLASS =
  "h-11 min-w-0 flex-1 cursor-pointer rounded-lg border border-line bg-surface px-3 text-sm tabular-nums text-fg outline-none transition-[border-color,box-shadow] duration-150 ease-soft focus:border-brand focus:ring-2 focus:ring-brand/20 sm:h-10";

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden
  >
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

// <input type="time"> 은 24:00 을 표시하지 못하므로 서버 값 "24:00" 은 폼에서 23:59 로 보여 준다
// (저장하면 23:59 로 바뀌며, 계산에는 1분 차이만 생긴다)
const toFormTime = (time: string) => (time === "24:00" ? "23:59" : time);
const toFormSettings = (settings: RaidTimeSettings): RaidTimeSettings => ({
  weekday: settings.weekday.map((range) => ({
    start_time: toFormTime(range.start_time),
    end_time: toFormTime(range.end_time),
  })),
  weekend: settings.weekend.map((range) => ({
    start_time: toFormTime(range.start_time),
    end_time: toFormTime(range.end_time),
  })),
});

type FormProps = {
  initial: RaidTimeSettings;
  canEdit: boolean;
  // 저장한 값 반영 후 onDone 으로 드로어를 닫는다
  onSaved: (settings: RaidTimeSettings) => void;
  onDone: () => void;
  // 저장 중 여부를 드로어에 알려 닫기를 막는다
  onSavingChange: (saving: boolean) => void;
  onCancel: () => void;
};

const RaidTimeForm = ({
  initial,
  canEdit,
  onSaved,
  onDone,
  onSavingChange,
  onCancel,
}: FormProps) => {
  const [draft, setDraft] = useState<RaidTimeSettings>(() =>
    toFormSettings(initial),
  );
  const [errors, setErrors] = useState<Partial<Record<RaidTimeKind, string>>>(
    {},
  );
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSavingState] = useState(false);
  const setSaving = (value: boolean) => {
    setSavingState(value);
    onSavingChange(value);
  };

  const updateRanges = (
    kind: RaidTimeKind,
    update: (ranges: RaidTimeRange[]) => RaidTimeRange[],
  ) => {
    setDraft((current) => ({ ...current, [kind]: update(current[kind]) }));
    setErrors((current) => ({ ...current, [kind]: undefined }));
    setSubmitError(null);
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors: Partial<Record<RaidTimeKind, string>> = {};
    for (const { kind } of SECTIONS) {
      const message = validateRaidTimeRanges(draft[kind]);
      if (message) nextErrors[kind] = message;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    setSubmitError(null);
    try {
      const saved = await saveRaidTimes(draft);
      onSaved(saved);
      onDone();
    } catch (error) {
      console.error("raid-times-save", error);
      setSubmitError(
        error instanceof RaidTimeRequestError && error.status === 403
          ? FORBIDDEN_MESSAGE
          : (error instanceof Error &&
              !(error instanceof TypeError) &&
              !(error instanceof SyntaxError)
              ? error.message
              : "") || "레이드 시간을 저장하지 못했습니다.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6">
      {canEdit ? (
        <p className="text-xs text-fg-subtle">
          구분별로 다같이 레이드할 수 있는 시간대를 {MAX_RAID_TIME_RANGES}
          개까지 넣을 수 있습니다. 겹치는 범위는 합쳐서 계산합니다.
        </p>
      ) : (
        <p className="rounded-lg bg-surface-muted px-3 py-2.5 text-xs text-fg-muted">
          {FORBIDDEN_MESSAGE} 지금 설정된 시간만 볼 수 있습니다.
        </p>
      )}

      {SECTIONS.map(({ kind, label, sub }) => {
        const ranges = draft[kind];
        const error = errors[kind];
        const full = ranges.length >= MAX_RAID_TIME_RANGES;

        return (
          <fieldset key={kind} className="min-w-0">
            <legend className="mb-2 flex w-full items-baseline gap-1.5 text-sm font-semibold text-fg">
              {label}
              <span className="text-xs font-medium text-fg-subtle">{sub}</span>
              {canEdit ? (
                <span className="ml-auto text-xs font-medium tabular-nums text-fg-subtle">
                  {ranges.length}/{MAX_RAID_TIME_RANGES}
                </span>
              ) : null}
            </legend>

            {ranges.length === 0 ? (
              <p className="py-1 text-sm text-fg-subtle">
                설정된 시간이 없습니다.
              </p>
            ) : canEdit ? (
              <ul className="grid gap-2">
                {ranges.map((range, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${label} ${index + 1}번째 시작 시간`}
                      value={range.start_time}
                      onChange={(event) =>
                        updateRanges(kind, (current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, start_time: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={FIELD_CLASS}
                    />
                    <span className="text-sm text-fg-subtle" aria-hidden>
                      –
                    </span>
                    <input
                      type="time"
                      aria-label={`${label} ${index + 1}번째 종료 시간`}
                      value={range.end_time}
                      onChange={(event) =>
                        updateRanges(kind, (current) =>
                          current.map((item, i) =>
                            i === index
                              ? { ...item, end_time: event.target.value }
                              : item,
                          ),
                        )
                      }
                      className={FIELD_CLASS}
                    />
                    <button
                      type="button"
                      aria-label={`${label} ${index + 1}번째 시간 삭제`}
                      onClick={() =>
                        updateRanges(kind, (current) =>
                          current.filter((_, i) => i !== index),
                        )
                      }
                      className={`${ICON_BUTTON_CLASS} hover:bg-danger-soft hover:text-danger`}
                    >
                      <CloseIcon />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="divide-y divide-line">
                {/* 읽기 전용은 서버 값 그대로(24:00 포함) 보여 준다 */}
                {initial[kind].map((range, index) => (
                  <li key={index} className="py-1.5 text-sm tabular-nums text-fg">
                    {range.start_time}–{range.end_time}
                  </li>
                ))}
              </ul>
            )}

            {error ? (
              <p role="alert" className="mt-2 text-xs text-danger">
                {error}
              </p>
            ) : null}

            {canEdit ? (
              <button
                type="button"
                disabled={full}
                onClick={() =>
                  updateRanges(kind, (current) => [
                    ...current,
                    { start_time: "21:00", end_time: "23:00" },
                  ])
                }
                className="mt-2 h-11 cursor-pointer rounded-full bg-surface-muted px-4 text-sm font-semibold text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-hover hover:text-fg disabled:cursor-default disabled:opacity-60 sm:h-9 sm:px-3.5 sm:text-xs"
              >
                {full ? "최대 개수에 도달했습니다" : "+ 시간 추가"}
              </button>
            ) : null}
          </fieldset>
        );
      })}

      {submitError ? (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      ) : null}

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="h-11 cursor-pointer rounded-lg px-4 text-sm font-medium text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-muted hover:text-fg sm:h-10"
        >
          {canEdit ? "취소" : "닫기"}
        </button>
        {canEdit ? (
          <button
            type="submit"
            disabled={saving}
            className="h-11 cursor-pointer rounded-lg bg-brand px-5 text-sm font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover disabled:cursor-default disabled:opacity-60 sm:h-10"
          >
            {saving ? "저장 중..." : "저장"}
          </button>
        ) : null}
      </div>
    </form>
  );
};

// 레이드 가능 시간 설정 드로어 (ScheduleDrawer 와 같은 우측 슬라이드 패턴)
const RaidTimeDrawer = ({
  open,
  settings,
  canEdit,
  onSaved,
  onClose,
}: RaidTimeDrawerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // 열 때마다 폼을 현재 설정으로 다시 잡는다
  const [session, setSession] = useState(0);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setSession((value) => value + 1);
  }

  // 저장 중에는 닫기(취소·X·백드롭·Esc)를 막아, 닫았다 다시 연 드로어를 이전 저장 완료가 닫지 않게 한다
  const [saving, setSaving] = useState(false);
  const requestClose = useCallback(() => {
    if (!saving) onClose();
  }, [saving, onClose]);

  const canPortal = useDrawerDialog(open, panelRef, requestClose);
  if (!canPortal) return null;

  // document.body 바로 아래 최상위 레이어로 띄워 헤더·사이드바보다 위에 덮는다
  return createPortal(
    <div
      className={`fixed inset-0 z-[60] transition-[visibility] duration-0 ${
        open ? "visible" : "pointer-events-none invisible delay-[240ms]"
      }`}
    >
      {/* 백드롭 */}
      <div
        onClick={requestClose}
        className={`absolute inset-0 bg-[#0d1015]/40 transition-opacity duration-200 ease-soft dark:bg-black/60 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 패널 */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-line sm:border-l bg-surface shadow-[0_0_40px_rgba(13,16,21,0.18)] outline-none transition-[transform,opacity] duration-[240ms] ease-soft ${
          open ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
        }`}
      >
        <header className="flex items-center gap-2 border-b border-line py-2.5 pr-2 pl-4 sm:py-3.5 sm:pr-5 sm:pl-5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-fg-subtle">
              {canEdit ? "설정" : "읽기 전용"}
            </p>
            <h2
              id={titleId}
              className="truncate text-lg font-semibold tracking-tight text-fg"
            >
              레이드 가능 시간
            </h2>
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={requestClose}
            disabled={saving}
            className={`${ICON_BUTTON_CLASS} disabled:cursor-default disabled:opacity-60`}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {session > 0 ? (
            <RaidTimeForm
              key={session}
              initial={settings}
              canEdit={canEdit}
              onSaved={onSaved}
              onSavingChange={setSaving}
              onDone={onClose}
              onCancel={requestClose}
            />
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default RaidTimeDrawer;
