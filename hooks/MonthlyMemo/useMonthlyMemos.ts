"use client";

import { useCallback, useEffect, useState } from "react";
import { MonthlyMemoData } from "@/types/MonthlyMemo/MonthlyMemo";
import { fetchMonthlyMemos } from "@/util/MonthlyMemo/fetchMonthlyMemos";

type MemoState = {
  // 이 결과가 어떤 요청(월 + reload 회차)에 대한 것인지
  key: string;
  memos: MonthlyMemoData[];
  error: string | null;
};

// 대상 월의 메모 목록 조회
export const useMonthlyMemos = (month: string) => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<MemoState | null>(null);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  const requestKey = `${month}#${reloadKey}`;

  useEffect(() => {
    let ignore = false;

    fetchMonthlyMemos(month)
      .then((memos) => {
        if (!ignore) setState({ key: requestKey, memos, error: null });
      })
      .catch((error: unknown) => {
        console.error("monthly-memos", error);
        if (!ignore) {
          setState({
            key: requestKey,
            memos: [],
            error:
              error instanceof Error
                ? error.message
                : "메모를 불러오지 못했습니다.",
          });
        }
      });

    return () => {
      ignore = true;
    };
  }, [month, requestKey]);

  const loading = state?.key !== requestKey;

  return {
    memos: loading ? [] : (state?.memos ?? []),
    loading,
    error: loading ? null : (state?.error ?? null),
    reload,
  };
};
