"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAuthUser } from "@/util/Auth/session";
import {
  ACCESS_TOKEN_EVENT,
  clearAccessToken,
  getAccessToken,
} from "@/util/Auth/token";

const AuthNav = () => {
  const router = useRouter();
  const [hasToken, setHasToken] = useState(false);
  // 로그인 사용자 이름: 로그인 응답으로 저장된 access token(JWT)의 display_name
  const [displayName, setDisplayName] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      setHasToken(getAccessToken() != null);
      setDisplayName(getAuthUser()?.display_name ?? null);
    };
    sync();
    window.addEventListener(ACCESS_TOKEN_EVENT, sync);
    return () => window.removeEventListener(ACCESS_TOKEN_EVENT, sync);
  }, []);

  const handleLogout = () => {
    clearAccessToken();
    setHasToken(false);
    setDisplayName(null);
    router.push("/login");
  };

  if (!hasToken) {
    return (
      <Link
        href="/login"
        className="text-sm text-fg-muted hover:text-fg"
      >
        로그인
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1 sm:gap-3">
      {displayName ? (
        <span
          title="로그인한 사용자"
          className="flex max-w-[8rem] items-center gap-1.5 rounded-full bg-surface-muted py-1 pr-1 pl-1 sm:pr-3 text-xs font-semibold text-fg"
        >
          <span
            aria-hidden
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs leading-none text-brand"
          >
            {displayName.slice(0, 1)}
          </span>
          {/* 좁은 화면에서는 헤더가 넘치지 않도록 이니셜만 표시 */}
          <span className="hidden truncate sm:block">{displayName}</span>
          <span className="sr-only sm:hidden">{displayName}</span>
        </span>
      ) : null}
      <button
        type="button"
        onClick={handleLogout}
        className="flex h-11 cursor-pointer items-center whitespace-nowrap px-2 text-sm text-fg-muted hover:text-fg md:h-auto md:px-0"
      >
        로그아웃
      </button>
    </div>
  );
};

export default AuthNav;
