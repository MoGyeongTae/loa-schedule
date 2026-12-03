"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import MemoForm from "@/components/MonthlyMemo/MemoForm";
import { MonthlyMemoData } from "@/types/MonthlyMemo/MonthlyMemo";
import { canManageSchedule, getAuthUser } from "@/util/Auth/session";
import {
  MonthlyMemoRequestError,
  fetchMonthlyMemo,
  updateMonthlyMemo,
} from "@/util/MonthlyMemo/fetchMonthlyMemos";

type LoadState =
  | { status: "loading" }
  | { status: "ready"; memo: MonthlyMemoData }
  | { status: "not-found" }
  | { status: "forbidden" }
  | { status: "error"; message: string };

const MESSAGE_CLASS =
  "rounded-xl border border-dashed border-zinc-200 px-4 py-10 text-center text-sm text-zinc-500 dark:border-[#2a2b33] dark:text-zinc-400";

const parseMemoId = (value: string): number | null => {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

// 메모 수정 폼: 기존 메모를 불러와 공용 폼에 채운다
const EditMemoForm = ({ memoId }: { memoId: string }) => {
  const id = parseMemoId(memoId);
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    if (id == null) return;
    let ignore = false;

    fetchMonthlyMemo(id)
      .then((memo) => {
        if (ignore) return;
        // 화면에서도 권한을 먼저 확인 (최종 판단은 서버의 403)
        setState(
          canManageSchedule(memo.uid, getAuthUser())
            ? { status: "ready", memo }
            : { status: "forbidden" },
        );
      })
      .catch((error: unknown) => {
        if (ignore) return;
        console.error("fetch-monthly-memo", error);
        if (error instanceof MonthlyMemoRequestError && error.status === 404) {
          setState({ status: "not-found" });
        } else if (
          error instanceof MonthlyMemoRequestError &&
          error.status === 403
        ) {
          setState({ status: "forbidden" });
        } else {
          setState({
            status: "error",
            message:
              (error instanceof Error && error.message) ||
              "메모를 불러오지 못했습니다.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (id == null || state.status === "not-found") {
    return <p className={MESSAGE_CLASS}>메모를 찾을 수 없습니다.</p>;
  }

  if (state.status === "loading") {
    return <p className={MESSAGE_CLASS}>불러오는 중...</p>;
  }

  if (state.status === "forbidden") {
    return (
      <p className={MESSAGE_CLASS}>
        작성자 또는 관리자만 이 메모를 수정할 수 있습니다.
      </p>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-dashed border-red-200 px-4 py-10 text-center text-sm dark:border-red-900/60">
        <p className="text-red-500 dark:text-red-400">{state.message}</p>
        <Link
          href="/"
          className="mt-3 inline-block text-xs text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          캘린더로 돌아가기
        </Link>
      </div>
    );
  }

  const { memo } = state;

  return (
    <MemoForm
      key={memo.id}
      initialValues={{ month: memo.month, title: memo.title, body: memo.body }}
      submitLabel="저장"
      failureMessage="메모를 수정하지 못했습니다."
      onSubmit={async (input) => (await updateMonthlyMemo(memo.id, input)).month}
    />
  );
};

export default EditMemoForm;
