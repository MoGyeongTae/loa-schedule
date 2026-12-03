// 월별 메모 서버 데이터 타입

export interface MonthlyMemoData {
  id: number;
  created_at: string;
  // 대상 월 (YYYY-MM)
  month: string;
  title: string;
  body: string;
  uid: number;
  display_name: string;
}

export interface CreateMonthlyMemoInput {
  month: string;
  title: string;
  body: string;
}

// 수정 시 보낼 필드 (최소 1개)
export type UpdateMonthlyMemoInput = Partial<CreateMonthlyMemoInput>;
