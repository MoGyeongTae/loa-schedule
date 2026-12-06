"use client";

import { useSyncExternalStore } from "react";

const THEME_KEY = "theme";

function applyTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  // 전환 순간에만 transition을 꺼서 요소별 시차 없이 한 번에 바뀌게 한다
  root.classList.add("theme-switching");
  root.classList.toggle("dark", theme === "dark");
  void root.offsetHeight; // 강제 리플로우로 새 색을 전환 없이 확정
  requestAnimationFrame(() => root.classList.remove("theme-switching"));
  localStorage.setItem(THEME_KEY, theme);
}

// <html>의 dark 클래스 변화를 구독
function subscribeTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const getIsDark = () => document.documentElement.classList.contains("dark");
const getServerIsDark = () => false;

const ThemeToggle = () => {
  const isDark = useSyncExternalStore(subscribeTheme, getIsDark, getServerIsDark);

  const toggleTheme = () => {
    applyTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
      className="flex h-11 w-11 shrink-0 cursor-pointer items-center md:h-9 md:w-9 justify-center rounded-full bg-surface-muted text-fg-muted hover:bg-surface-hover"
    >
      {isDark ? (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v1.5M12 19.5V21M4.22 4.22l1.06 1.06M18.72 18.72l1.06 1.06M3 12h1.5M19.5 12H21M4.22 19.78l1.06-1.06M18.72 5.28l1.06-1.06" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5Z" />
        </svg>
      )}
    </button>
  );
};

export default ThemeToggle;
