import { clearAccessToken, getAccessToken } from "@/util/Auth/token";

// 브라우저 번들에 인라인되도록 NEXT_PUBLIC_ 접두사 변수를 직접 참조한다(빌드 시점에 값이 고정됨).
// 값이 없으면 로컬 개발 편의를 위해 http://localhost:3001 로 대체한다.
// 끝의 "/"는 제거해 `${API_BASE_URL}${path}`가 이중 슬래시가 되지 않게 한다.
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"
).replace(/\/+$/, "");

function isLoginPath(path: string): boolean {
  return path.split("?")[0] === "/api/auth/login";
}

function redirectToLogin(): void {
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

export async function apiFetch(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  const { headers: initHeaders, ...init } = options;
  const headers = new Headers(initHeaders);
  const skipAuth = isLoginPath(path);

  if (!skipAuth) {
    const token = getAccessToken();

    if (!token) {
      clearAccessToken();
      redirectToLogin();
      throw new Error("로그인이 필요합니다.");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!skipAuth && response.status === 401) {
    clearAccessToken();
    redirectToLogin();
  }

  return response;
}
