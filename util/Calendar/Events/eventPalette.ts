import type { CSSProperties } from "react";

// 이벤트 색 톤. 저장된 bgColor(hex)는 그대로 두고 화면에서만 테마별 톤으로 바꿔 그린다.
// 실제 색 값은 app/globals.css 의 .event-tone-* (라이트/다크 각각)에 있다.
export type EventTone = "blue" | "yellow" | "navy" | "green" | "red";

// 기존에 저장·하드코딩된 bgColor -> 톤
const TONE_BY_COLOR: Record<string, EventTone> = {
  "#84b6f4": "blue", // 경태 - 알바, 기본값
  "#f8de7e": "yellow", // 용중 - 주간
  "#1c4c96": "navy", // 용중 - 야간
  "#03bb85": "green", // 용중 - 비번
  "#dc2626": "red",
};

export const getEventTone = (bgColor?: string | null): EventTone | null =>
  bgColor ? (TONE_BY_COLOR[bgColor.toLowerCase()] ?? null) : null;

// 캘린더 eventPropGetter 용: 톤이 있으면 클래스, 모르는 색이면 그 색을 accent 로 쓴다.
export const getEventProps = (
  bgColor?: string | null,
): { className: string; style?: CSSProperties } => {
  const tone = getEventTone(bgColor);
  if (tone) return { className: `loa-event event-tone-${tone}` };

  return {
    className: "loa-event",
    style: bgColor
      ? ({ "--event-accent": bgColor } as CSSProperties)
      : undefined,
  };
};

// 색 점·스와치 용: 톤의 accent 색 (모르는 색은 원래 색)
export const getEventSwatchProps = (
  bgColor?: string | null,
): { className: string; style: CSSProperties } => {
  const tone = getEventTone(bgColor);
  if (tone) {
    return {
      className: `event-tone-${tone}`,
      style: { backgroundColor: "var(--event-accent)" },
    };
  }

  return { className: "", style: { backgroundColor: bgColor ?? undefined } };
};
