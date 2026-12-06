import dayjs from "dayjs";
import "dayjs/locale/ko";
import Link from "next/link";
import AddScheduleForm from "@/components/Schedule/AddScheduleForm";

export default async function AddSchedulePage({
  params,
}: PageProps<"/[date]/add">) {
  const { date } = await params;
  const parsed = dayjs(date);
  const label = parsed.isValid()
    ? parsed.locale("ko").format("YYYY년 M월 D일 (ddd)")
    : date;

  return (
    <div className="mx-auto w-full min-w-0 max-w-xl px-4 py-6 sm:px-6 lg:py-10">
      <Link
        href={`/${date}/schedule`}
        className="text-sm text-fg-muted transition-[color] duration-150 ease-soft hover:text-fg"
      >
        ← 일정으로
      </Link>
      <p className="mt-3 text-xs font-medium tabular-nums text-fg-subtle">
        {label}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-fg">
        일정 추가
      </h1>
      <div className="mt-5">
        <AddScheduleForm date={date} />
      </div>
    </div>
  );
}
