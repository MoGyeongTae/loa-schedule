"use client";

import { SubmitEvent, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import { apiFetch } from "@/util/Auth/api";
import { getEventSwatchProps } from "@/util/Calendar/Events/eventPalette";

type AddScheduleFormProps = {
  date: string;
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

const AddScheduleForm = ({ date }: AddScheduleFormProps) => {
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
      router.push(`/${initialDate}/schedule`);
    },
    [
      initialDate,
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
      className="rounded-xl border border-line bg-surface p-6 shadow-sm"
    >
      <div className="grid gap-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
            일정 이름
          </span>
          <input
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="예: 알바"
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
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
            className="w-full cursor-pointer rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-line-strong"
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-fg-muted">
          <input
            type="checkbox"
            checked={allDay}
            onChange={(event) => setAllDay(event.target.checked)}
            className="accent-brand"
          />
          종일
        </label>

        {!allDay && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-fg-muted">
                시작
              </span>
              <input
                type="time"
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-fg-muted">
                종료
              </span>
              <input
                type="time"
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong"
              />
            </label>
          </div>
        )}

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
            반복
          </span>
          <select
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong"
          >
            <option value="none">반복 없음</option>
            <option value="weekly">매주 같은 요일</option>
            {/* <option value="cycle">며칠씩 순환</option> */}
          </select>
        </label>

        {repeat === "weekly" && (
          <fieldset>
            <legend className="mb-1.5 block text-sm font-medium text-fg-muted">
              요일
            </legend>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((weekday) => {
                const selected = weekdays.includes(weekday.value);

                return (
                  <button
                    key={weekday.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleWeekday(weekday.value)}
                    className={`h-9 w-9 cursor-pointer rounded-full text-sm font-medium ${
                      selected
                        ? "bg-brand text-brand-fg"
                        : "bg-surface-muted text-fg-muted"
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
          <legend className="mb-1.5 block text-sm font-medium text-fg-muted">
            색상
          </legend>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((item) => {
              // 저장 값(item.bg)은 그대로, 표시 색만 테마 팔레트의 accent
              const swatch = getEventSwatchProps(item.bg);

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  onClick={() => setColor(item.bg)}
                  className={`h-8 w-8 rounded-full border-2 ${swatch.className} ${
                    color === item.bg ? "border-fg" : "border-transparent"
                  }`}
                  style={swatch.style}
                />
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => router.push(`/${initialDate}/schedule`)}
          className="cursor-pointer rounded-lg px-4 py-2 text-sm text-fg-muted hover:bg-surface-muted"
        >
          취소
        </button>
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg hover:bg-brand-hover"
        >
          추가
        </button>
      </div>
    </form>
  );
};

export default AddScheduleForm;
