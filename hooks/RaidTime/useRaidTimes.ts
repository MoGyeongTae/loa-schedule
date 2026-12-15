"use client";

import { useCallback, useEffect, useState } from "react";
import type { RaidTimeSettings } from "@/types/RaidTime/RaidTime";
import { fetchRaidTimes } from "@/util/Calendar/RaidTime/fetchRaidTimes";

const DEFAULT_ERROR_MESSAGE = "레이드 시간을 불러오지 못했습니다.";

const toErrorMessage = (error: unknown): string => {
  // 네트워크 오류(TypeError)·비JSON 응답(SyntaxError)은 원문 대신 기본 문구
  if (
    !(error instanceof Error) ||
    error instanceof TypeError ||
    error instanceof SyntaxError
  ) {
    return DEFAULT_ERROR_MESSAGE;
  }
  return error.message || DEFAULT_ERROR_MESSAGE;
};

type RequestState = {
  // 어떤 reload 회차의 결과인지
  key: number;
  settings: RaidTimeSettings | null;
  error: string | null;
};

// 평일/주말 레이드 가능 시간 범위 조회. 저장 후에는 replace 로 새 값을 바로 반영한다.
export const useRaidTimes = () => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState<RequestState | null>(null);

  const reload = useCallback(() => {
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    fetchRaidTimes()
      .then((settings) => {
        if (ignore) return;
        setState({ key: reloadKey, settings, error: null });
      })
      .catch((error: unknown) => {
        console.error("raid-times", error);
        if (ignore) return;
        setState({ key: reloadKey, settings: null, error: toErrorMessage(error) });
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const replace = useCallback(
    (settings: RaidTimeSettings) => {
      setState({ key: reloadKey, settings, error: null });
    },
    [reloadKey],
  );

  const loading = state?.key !== reloadKey;

  return {
    settings: loading ? null : (state?.settings ?? null),
    loading,
    error: loading ? null : (state?.error ?? null),
    reload,
    replace,
  };
};
