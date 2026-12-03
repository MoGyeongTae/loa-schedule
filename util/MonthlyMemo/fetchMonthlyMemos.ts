import {
  CreateMonthlyMemoInput,
  MonthlyMemoData,
} from "@/types/MonthlyMemo/MonthlyMemo";
import { apiFetch } from "@/util/Auth/api";

const readErrorMessage = async (
  response: Response,
  fallback: string,
): Promise<string> => {
  try {
    const data: unknown = await response.json();
    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof data.error === "string" &&
      data.error.trim()
    ) {
      return data.error;
    }
  } catch {
    // 본문이 JSON이 아니면 기본 문구 사용
  }
  return `${fallback}: ${response.status}`;
};

// 대상 월(YYYY-MM)의 메모 목록 조회
export const fetchMonthlyMemos = async (
  month: string,
): Promise<MonthlyMemoData[]> => {
  const params = new URLSearchParams({ month });
  const response = await apiFetch(`/api/memo?${params.toString()}`);

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "메모 조회 실패"));
  }

  return response.json();
};

// 메모 작성
export const createMonthlyMemo = async (
  input: CreateMonthlyMemoInput,
): Promise<MonthlyMemoData> => {
  const response = await apiFetch("/api/memo", {
    method: "POST",
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "메모 저장 실패"));
  }

  return response.json();
};

// 메모 삭제 (성공 시 204, 본문 없음)
export const deleteMonthlyMemo = async (id: number): Promise<void> => {
  const response = await apiFetch(`/api/memo/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response, "메모 삭제 실패"));
  }
};
