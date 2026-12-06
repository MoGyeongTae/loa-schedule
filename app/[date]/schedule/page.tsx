import dayjs from "dayjs";
import "dayjs/locale/ko";
import Link from "next/link";
import DayScheduleView from "@/components/Schedule/DayScheduleView";

export default async function DaySchedulePage({
  params,
}: PageProps<"/[date]/schedule">) {
  const { date } = await params;
  const parsed = dayjs(date);
  const title = parsed.isValid()
    ? parsed.locale("ko").format("M월 D일 (ddd)")
    : date;
  const year = parsed.isValid() ? parsed.format("YYYY년") : "";

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <Link
        href="/"
        className="text-sm text-fg-muted transition-[color] duration-150 ease-soft hover:text-fg"
      >
        ← 캘린더로
      </Link>
      <div className="mt-3 flex flex-wrap items-end gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          {year ? (
            <p className="text-xs font-medium tabular-nums text-fg-subtle">
              {year}
            </p>
          ) : null}
          <h1 className="text-2xl font-semibold tracking-tight tabular-nums text-fg">
            {title}
          </h1>
        </div>
        <Link
          href={`/${date}/add`}
          className="ml-auto rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-fg transition-[background-color] duration-150 ease-soft hover:bg-brand-hover"
        >
          + 일정 추가
        </Link>
      </div>
      <div className="mt-6">
        <DayScheduleView date={date} />
      </div>
    </div>
  );
}
