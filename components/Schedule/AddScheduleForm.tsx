"use client";

import { SubmitEvent, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { apiFetch } from "@/util/Auth/api";
import { getEventSwatchProps } from "@/util/Calendar/Events/eventPalette";
import { notifyScheduleChanged } from "@/util/Calendar/Events/scheduleChanged";

type AddScheduleFormProps = {
  date: string;
  // 드로어 안에서 쓸 때: 저장/취소 후 페이지 이동 대신 호출 (저장 시 저장한 날짜를 넘긴다)
  onDone?: (savedDate: string) => void;
  onCancel?: () => void;
  // 드로어 안에서는 카드 테두리 없이 그린다 (카드 중첩 금지)
  embedded?: boolean;
};

const WEEKDAYS = [
  { value: 1, label: "월" },
  { value: 2, label: "화" },
  { value: 3, label: "수" },
  { value: 4, label: "목" },
  { value: 5, label: "금" },
  { value: 6, label: "토" },
  { value: 0, label: "일" },
];

const COLORS = [
  { id: "blue", bg: "#84b6f4", label: "파랑" },
  { id: "yellow", bg: "#f8de7e", label: "노랑" },
  { id: "navy", bg: "#1c4c96", label: "남색" },
  { id: "green", bg: "#03bb85", label: "초록" },
  { id: "red", bg: "#dc2626", label: "빨강" },
];

const LABEL_CLASS = "mb-1.5 block text-xs font-semibold text-fg-muted";
const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg outline-none transition-[border-color,box-shadow] duration-150 ease-soft placeholder:text-fg-subtle focus:border-brand focus:ring-2 focus:ring-brand/20";

const AddScheduleForm = ({
  date,
  onDone,
  onCancel,
  embedded = false,
}: AddScheduleFormProps) => {
  const router = useRouter();
  const initialDate = dayjs(date).isValid()
    ? dayjs(date).format("YYYY-MM-DD")
    : dayjs().format("YYYY-MM-DD");

  const [title, setTitle] = useState("");
  const [startDate, setStartDate] = useState(initialDate);
  const [allDay, setAllDay] = useState(true);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("18:00");
  const [repeat, setRepeat] = useState("none");
  const [weekdays, setWeekdays] = useState<number[]>(() => [
    dayjs(initialDate).day(),
  ]);
  const [color, setColor] = useState(COLORS[0].bg);

  const toggleWeekday = (day: number) => {
    setWeekdays((current) =>
      current.includes(day)
        ? current.filter((value) => value !== day)
        : [...current, day],
    );
  };

  const handleSubmit = useCallback(
    async (event: SubmitEvent<HTMLFormElement>) => {
      event.preventDefault();
      try {
        const response = await apiFetch("/api/schedule/events", {
          method: "POST",
          body: JSON.stringify({
            name: title,
            event_date: startDate,
            start_time: startTime,
            end_time: endTime,
            week_days: weekdays,
            event_options: {
              bgColor: color,
            },
          }),
        });
        if (!response.ok) {
          throw new Error("Failed to add schedule");
        }
      } catch (error) {
        console.error(error);
      }
      // 홈 캘린더·일정 요약 등 열려 있는 일정 조회를 바로 최신으로
      notifyScheduleChanged();
      if (onDone) {
        onDone(startDate);
        return;
      }
      router.push(`/${initialDate}/schedule`);
    },
    [
      initialDate,
      onDone,
      router,
      title,
      startDate,
      startTime,
      endTime,
      weekdays,
      color,
    ],
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={
        embedded
          ? ""
          : "rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6"
      }
    >
      <div className="grid gap-5">
        <label className="block">
          <span className={LABEL_CLASS}>
            일정 이름
          </span>
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="예: 알바"
            className={FIELD_CLASS}
          />
        </label>

        <label className="block">
          <span className={LABEL_CLASS}>
            날짜
          </span>
          <input
            type="date"
            required
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            onClick={(event) => {
              try {
                event.currentTarget.showPicker();
              } catch {
                // Native icon already opened the picker, or showPicker is unsupported.
              }
            }}
            className={`${FIELD_CLASS} cursor-pointer tabular-nums`}
          />
        </label>

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-fg">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(event) => setAllDay(event.target.checked)}
            className="h-4 w-4 cursor-pointer accent-brand"
          />
          종일
        </label>

        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={LABEL_CLASS}>
                시작
              </span>
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className={FIELD_CLASS}
              />
            </label>
            <label className="block">
              <span className={LABEL_CLASS}>
                종료
              </span>
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                className={FIELD_CLASS}
              />
            </label>
          </div>
        )}

        <label className="block">
          <span className={LABEL_CLASS}>
            반복
          </span>
          <select
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            className={FIELD_CLASS}
          >
            <option value="none">반복 없음</option>
            <option value="weekly">매주 같은 요일</option>
            {/* <option value="cycle">며칠씩 순환</option> */}
          </select>
        </label>

        {repeat === "weekly" && (
          <fieldset>
            <legend className={LABEL_CLASS}>
              요일
            </legend>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {WEEKDAYS.map((weekday) => {
                const selected = weekdays.includes(weekday.value);

                return (
                  <button
                    key={weekday.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleWeekday(weekday.value)}
                    className={`h-11 w-11 cursor-pointer rounded-full text-sm font-semibold sm:h-9 sm:w-9 transition-[background-color,color] duration-150 ease-soft ${
                      selected
                        ? "bg-brand text-brand-fg"
                        : "bg-surface-muted text-fg-muted hover:bg-surface-hover hover:text-fg"
                    }`}
                  >
                    {weekday.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className={LABEL_CLASS}>
            색상
            <span className="ml-1.5 font-medium text-fg-subtle">
              {COLORS.find((item) => item.bg === color)?.label}
            </span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {COLORS.map((item) => {
              // 저장 값(item.bg)은 그대로, 표시 색만 테마 팔레트의 accent
              const swatch = getEventSwatchProps(item.bg);
              const selected = color === item.bg;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={selected}
                  title={item.label}
                  onClick={() => setColor(item.bg)}
                  className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ring-offset-2 sm:h-8 sm:w-8 ring-offset-surface transition-[box-shadow] duration-150 ease-soft ${swatch.className} ${
                    selected ? "ring-2 ring-fg/60" : "hover:ring-2 hover:ring-line-strong"
                  }`}
                  style={swatch.style}
                >
                  {selected ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 text-surface"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m5 12 5 5 9-10" />
                    </svg>
                  ) : null}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() =>
            onCancel ? onCancel() : router.push(`/${initialDate}/schedule`)
          }
          className="h-10 cursor-pointer rounded-lg px-4 text-sm font-medium text-fg-muted transition-[background-color,color] duration-150 ease-soft hover:bg-surface-muted hover:text-fg"
        >
          취소
        </button>
        <button
          type="submit"
          className="h-10 cursor-pointer rounded-lg bg-brand px-5 text-sm font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover"
        >
          추가
        </button>
      </div>
    </form>
  );
};

export default AddScheduleForm;
