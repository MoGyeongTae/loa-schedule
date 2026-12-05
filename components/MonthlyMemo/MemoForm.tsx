"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CreateMonthlyMemoInput } from "@/types/MonthlyMemo/MonthlyMemo";
import { isMemoMonth, parseMemoMonth } from "@/util/MonthlyMemo/memoMonth";

const TITLE_MAX_LENGTH = 50;
const BODY_MAX_LENGTH = 2000;

const INPUT_CLASS =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong";

type MemoFormProps = {
  // 처음 채워 둘 값 (작성: 대상 월만, 수정: 기존 메모)
  initialValues: CreateMonthlyMemoInput;
  // 제출 버튼 문구 (예: "추가", "저장")
  submitLabel: string;
  // 저장 실패 시 기본 문구
  failureMessage: string;
  // 다듬은 값으로 저장. 성공하면 저장된 대상 월(YYYY-MM)을 돌려준다.
  onSubmit: (input: CreateMonthlyMemoInput) => Promise<string>;
};

// 메모 작성/수정 공용 폼
const MemoForm = ({
  initialValues,
  submitLabel,
  failureMessage,
  onSubmit,
}: MemoFormProps) => {
  const router = useRouter();
  const [month, setMonth] = useState(initialValues.month);
  const [title, setTitle] = useState(initialValues.title);
  const [body, setBody] = useState(initialValues.body);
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
      const savedMonth = await onSubmit({
        month,
        title: trimmedTitle,
        body: trimmedBody,
      });
      router.push(`/?memoMonth=${parseMemoMonth(savedMonth)}`);
    } catch (submitError) {
      console.error("submit-monthly-memo", submitError);
      setError(
        (submitError instanceof Error && submitError.message) ||
          failureMessage,
      );
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-line bg-surface p-6 shadow-sm"
    >
      <div className="grid gap-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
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
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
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
          <span className="mb-1.5 block text-sm font-medium text-fg-muted">
            내용
          </span>
          <textarea
            required
            value={body}
            maxLength={BODY_MAX_LENGTH}
            onChange={(event) => setBody(event.target.value)}
            rows={5}
            placeholder="이번 달 특이사항을 적어 주세요"
            className="w-full resize-none rounded-lg border border-line bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-line-strong"
          />
          <span className="mt-1 block text-right text-xs tabular-nums text-fg-subtle">
            {body.length}/{BODY_MAX_LENGTH}
          </span>
        </label>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() =>
            router.push(`/?memoMonth=${parseMemoMonth(initialValues.month)}`)
          }
          className="cursor-pointer rounded-lg px-4 py-2 text-sm text-fg-muted hover:bg-surface-muted"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={saving}
          className="cursor-pointer rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "저장 중..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default MemoForm;
