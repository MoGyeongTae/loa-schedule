"use client";

import { useCallback, useSyncExternalStore } from "react";

// CSS 미디어 쿼리 일치 여부를 구독한다.
// 서버 렌더와 첫 하이드레이션에서는 serverValue 를 쓰고, 이후 실제 값으로 맞춘다.
export const useMediaQuery = (query: string, serverValue = false): boolean => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
};
