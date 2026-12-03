"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createMonthlyMemo } from "@/util/MonthlyMemo/fetchMonthlyMemos";
import { isMemoMonth, parseMemoMonth } from "@/util/MonthlyMemo/memoMonth";

const TITLE_MAX_LENGTH = 50;
const BODY_MAX_LENGTH = 2000;

const INPUT_CLASS =
  "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-[#2a2b33] dark:bg-[#121318] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500";

const AddMemoForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [month, setMonth] = useState(() =>
    parseMemoMonth(searchParams.get("month")),
  );
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!isMemoMonth(month)) {
      setError("대상 월을 선택해 주세요.");
      return;
    }
    if (!trimmedTitle || !trimmedBody) {
      setError("제목과 내용을 입력해 주세요.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await createMonthlyMemo({
        month,
        title: trimmedTitle,
        body: trimmedBody,
      });
      router.push(`/?memoMonth=${month}`);
    } catch (submitError) {
      console.error("create-monthly-memo", submitError);
      setError(
        (submitError instanceof Error && submitError.message) ||
          "메모를 저장하지 못했습니다.",
      );
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-[#2a2b33] dark:bg-[#17181d]"
    >
      <div className="grid gap-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            대상 월
          </span>
          <input
            required
            type="month"
            placeholder="YYYY-MM"
            pattern="[0-9]{4}-(0[1-9]|1[0-2])"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            제목
          </span>
          <input
            required
            value={title}
            maxLength={TITLE_MAX_LENGTH}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="예: 로스트아크"
            className={INPUT_CLASS}
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            내용
          </span>
          <textarea
            required
            value={body}
            maxLength={BODY_MAX_LENGTH}
            onChange={(event) => setBody(event.target.value)}
            rows={5}
            placeholder="이번 달 특이사항을 적어 주세요"
            className="w-full resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 dark:border-[#2a2b33] dark:bg-[#121318] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500"
          />
          <span className="mt-1 block text-right text-xs tabular-nums text-zinc-400">
            {body.length}/{BODY_MAX_LENGTH}
          </span>
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950/40 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => router.push(`/?memoMonth=${parseMemoMonth(month)}`)}
          className="cursor-pointer rounded-lg px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-[#23242b]"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {saving ? "저장 중..." : "추가"}
        </button>
      </div>
    </form>
  );
};

export default AddMemoForm;
