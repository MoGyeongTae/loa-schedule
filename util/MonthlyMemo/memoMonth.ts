import dayjs, { type Dayjs } from "dayjs";

export const MEMO_MONTH_FORMAT = "YYYY-MM";

const MEMO_MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

export const isMemoMonth = (value: string | null | undefined): value is string =>
  value != null && MEMO_MONTH_PATTERN.test(value);

export const currentMemoMonth = (): string => dayjs().format(MEMO_MONTH_FORMAT);

// 쿼리 값이 올바른 YYYY-MM이면 그대로, 아니면 이번 달
export const parseMemoMonth = (value: string | null | undefined): string =>
  isMemoMonth(value) ? value : currentMemoMonth();

export const memoMonthToDayjs = (month: string): Dayjs =>
  dayjs(`${month}-01`);

export const shiftMemoMonth = (month: string, amount: number): string =>
  memoMonthToDayjs(month).add(amount, "month").format(MEMO_MONTH_FORMAT);

export const formatMemoMonthLabel = (month: string): string =>
  memoMonthToDayjs(month).format("YYYY년 M월");
