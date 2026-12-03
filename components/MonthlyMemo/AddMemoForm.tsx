"use client";

import { useSearchParams } from "next/navigation";
import MemoForm from "@/components/MonthlyMemo/MemoForm";
import { createMonthlyMemo } from "@/util/MonthlyMemo/fetchMonthlyMemos";
import { parseMemoMonth } from "@/util/MonthlyMemo/memoMonth";

// 메모 작성 폼 (?month=YYYY-MM으로 대상 월 초기값 지정)
const AddMemoForm = () => {
  const searchParams = useSearchParams();

  return (
    <MemoForm
      initialValues={{
        month: parseMemoMonth(searchParams.get("month")),
        title: "",
        body: "",
      }}
      submitLabel="추가"
      failureMessage="메모를 저장하지 못했습니다."
      onSubmit={async (input) => (await createMonthlyMemo(input)).month}
    />
  );
};

export default AddMemoForm;
