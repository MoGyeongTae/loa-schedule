"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import dayjs from "dayjs";
import { useMonthlyMemos } from "@/hooks/MonthlyMemo/useMonthlyMemos";
import type { MonthlyMemoData } from "@/types/MonthlyMemo/MonthlyMemo";
import { canManageSchedule, getAuthUser } from "@/util/Auth/session";
import { deleteMonthlyMemo } from "@/util/MonthlyMemo/fetchMonthlyMemos";
import {
  currentMemoMonth,
  formatMemoMonthLabel,
  parseMemoMonth,
  shiftMemoMonth,
} from "@/util/MonthlyMemo/memoMonth";

const NAV_BUTTON_CLASS =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-base leading-none text-fg-muted hover:bg-surface-muted hover:text-fg";

const MEMO_ACTION_CLASS =
  "rounded-md px-2 py-1 text-xs text-fg-subtle hover:bg-surface-muted hover:text-fg";

const emptyMessage = (month: string): string => {
  const diff = dayjs(`${month}-01`).diff(
    dayjs(`${currentMemoMonth()}-01`),
    "month",
  );
  if (diff === 0) return "이번 달 메모가 없습니다.";
  if (diff === -1) return "지난달 메모가 없습니다.";
  if (diff === 1) return "다음 달 메모가 없습니다.";
  return `${formatMemoMonthLabel(month)} 메모가 없습니다.`;
};

// 캘린더와 별개로 자체 월 상태를 가지는 월별 메모 위젯
const MonthlyMemo = () => {
  const searchParams = useSearchParams();
  const memoMonthParam = searchParams.get("memoMonth");
  const [month, setMonth] = useState(() => parseMemoMonth(memoMonthParam));
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // 같은 경로에서 주소의 memoMonth만 바뀌면(홈 링크, 뒤로/앞으로) 위젯 달을 다시 맞춤
  const [prevMemoMonthParam, setPrevMemoMonthParam] = useState(memoMonthParam);
  if (memoMonthParam !== prevMemoMonthParam) {
    setPrevMemoMonthParam(memoMonthParam);
    setMonth(parseMemoMonth(memoMonthParam));
    setDeleteError(null);
  }
  const { memos, loading, error, reload } = useMonthlyMemos(month);
  // 메모 목록은 브라우저에서만 그려지므로 초기값에서 토큰을 읽어도 하이드레이션과 어긋나지 않음
  const [authUser] = useState(() =>
    typeof window === "undefined" ? null : getAuthUser(),
  );
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (memo: MonthlyMemoData) => {
    if (deletingId !== null) {
      return;
    }

    if (!window.confirm(`"${memo.title}" 메모를 삭제할까요?`)) {
      return;
    }

    setDeletingId(memo.id);
    setDeleteError(null);

    try {
      await deleteMonthlyMemo(memo.id);
      reload();
    } catch (deleteFailure) {
      console.error("monthly-memo-delete", deleteFailure);
      setDeleteError(
        (deleteFailure instanceof Error && deleteFailure.message) ||
          "메모를 삭제하지 못했습니다.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="mx-auto w-full min-w-0 max-w-6xl px-4 pt-8">
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <div className="-ml-1.5 flex items-center gap-0.5">
              <button
                type="button"
                aria-label="이전 달"
                onClick={() => {
                  setMonth((current) => shiftMemoMonth(current, -1));
                  setDeleteError(null);
                }}
                className={NAV_BUTTON_CLASS}
              >
                ‹
              </button>
              <p className="min-w-[5.5rem] text-center text-xs font-medium tracking-wide tabular-nums text-fg-muted">
                {formatMemoMonthLabel(month)}
              </p>
              <button
                type="button"
                aria-label="다음 달"
                onClick={() => {
                  setMonth((current) => shiftMemoMonth(current, 1));
                  setDeleteError(null);
                }}
                className={NAV_BUTTON_CLASS}
              >
                ›
              </button>
            </div>
            <h2 className="mt-0.5 text-lg font-semibold tracking-tight text-fg">
              월별 메모
            </h2>
          </div>
          <Link
            href={`/memo/add?month=${month}`}
            className="rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
          >
            메모 추가
          </Link>
        </div>

        {deleteError ? (
          <p role="alert" className="mb-3 text-center text-xs text-danger">
            {deleteError}
          </p>
        ) : null}

        {loading ? (
          <p className="px-4 py-10 text-center text-sm text-fg-subtle">
            불러오는 중...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-dashed border-danger-line px-4 py-8 text-center text-sm">
            <p className="text-danger">{error}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-3 cursor-pointer rounded-full bg-surface-muted px-3.5 py-1.5 text-xs font-semibold text-fg-muted hover:bg-surface-hover hover:text-fg"
            >
              다시 시도
            </button>
          </div>
        ) : memos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-fg-subtle">
            {emptyMessage(month)}
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {memos.map((memo) => (
              <li key={memo.id}>
                <article className="flex gap-4 py-3.5 first:pt-1 last:pb-0">
                  <time
                    dateTime={memo.created_at}
                    title="작성일"
                    className="w-12 shrink-0 pt-0.5 text-xs font-semibold tabular-nums text-fg-subtle"
                  >
                    {dayjs(memo.created_at).format("M/D")}
                  </time>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <h3 className="min-w-0 break-words text-sm font-semibold text-fg">
                        {memo.title}
                      </h3>
                      <span className="shrink-0 text-xs text-fg-subtle">
                        {memo.display_name}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 whitespace-pre-line break-words text-sm leading-relaxed text-fg-muted">
                      {memo.body}
                    </p>
                  </div>
                  {canManageSchedule(memo.uid, authUser) ? (
                    <div className="-mr-2 flex shrink-0 items-start gap-1">
                      <Link
                        href={`/memo/${memo.id}/edit`}
                        className={MEMO_ACTION_CLASS}
                      >
                        수정
                      </Link>
                      <button
                        type="button"
                        disabled={deletingId !== null}
                        onClick={() => handleDelete(memo)}
                        className="cursor-pointer rounded-full px-2 py-0.5 text-xs font-medium text-danger hover:bg-danger-soft disabled:cursor-default disabled:opacity-60"
                      >
                        {deletingId === memo.id ? "삭제 중" : "삭제"}
                      </button>
                    </div>
                  ) : null}
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default MonthlyMemo;
