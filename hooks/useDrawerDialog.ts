"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const noopSubscribe = () => () => {};

// 우측 슬라이드 드로어(일정·레이드 시간 설정) 공통 동작
// - 열릴 때: 이전 포커스 기억 → 패널로 포커스, 배경 스크롤 잠금 / 닫힐 때: 포커스 복귀
// - ESC 로 닫기 + Tab 포커스를 패널 안에 가두기
// 반환값: document.body 로 포털을 띄울 수 있는지(브라우저에서만 true)
export const useDrawerDialog = (
  open: boolean,
  panelRef: RefObject<HTMLElement | null>,
  onClose: () => void,
): boolean => {
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const active = document.activeElement;
    restoreFocusRef.current = active instanceof HTMLElement ? active : null;
    const frame = requestAnimationFrame(() => panelRef.current?.focus());

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      const target = restoreFocusRef.current;
      if (target?.isConnected) target.focus();
    };
  }, [open, panelRef]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      // 포커스된 버튼이 언마운트돼 패널 밖(body 등)에 있으면 패널 안으로 되돌린다
      const outside = !(active && panelRef.current.contains(active));

      if (
        event.shiftKey &&
        (outside || active === first || active === panelRef.current)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, panelRef]);

  // 포털 대상(document.body)은 브라우저에서만 있으므로 서버·하이드레이션 단계에서는 그리지 않는다
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
};
