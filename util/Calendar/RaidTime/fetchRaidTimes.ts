import type {
  RaidTimeRange,
  RaidTimeSettings,
} from "@/types/RaidTime/RaidTime";
import { apiFetch } from "@/util/Auth/api";

// 응답 상태 코드를 함께 담는 오류 (403 권한 안내 등 화면 분기용)
export class RaidTimeRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "RaidTimeRequestError";
  }
}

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

// "HH:MM:SS" 로 와도 "HH:MM" 으로 맞춘다
const normalizeRanges = (value: unknown): RaidTimeRange[] =>
  Array.isArray(value)
    ? value
        .filter(
          (item): item is RaidTimeRange =>
            item &&
            typeof item === "object" &&
            typeof item.start_time === "string" &&
            typeof item.end_time === "string",
        )
        .map((item) => ({
          start_time: item.start_time.slice(0, 5),
          end_time: item.end_time.slice(0, 5),
        }))
    : [];

const normalizeSettings = (data: unknown): RaidTimeSettings => {
  const source =
    data && typeof data === "object" ? (data as Partial<RaidTimeSettings>) : {};
  return {
    weekday: normalizeRanges(source.weekday),
    weekend: normalizeRanges(source.weekend),
  };
};

// 평일/주말 레이드 가능 시간 범위 조회
export const fetchRaidTimes = async (): Promise<RaidTimeSettings> => {
  const response = await apiFetch("/api/raid-times");

  if (!response.ok) {
    throw new RaidTimeRequestError(
      await readErrorMessage(response, "레이드 시간 조회 실패"),
      response.status,
    );
  }

  return normalizeSettings(await response.json());
};

// 평일/주말 범위를 통째로 교체 (운영진 user_role 1·2 만 가능, 아니면 403)
export const saveRaidTimes = async (
  settings: RaidTimeSettings,
): Promise<RaidTimeSettings> => {
  const response = await apiFetch("/api/raid-times", {
    method: "PUT",
    body: JSON.stringify(settings),
  });

  if (!response.ok) {
    throw new RaidTimeRequestError(
      await readErrorMessage(response, "레이드 시간 저장 실패"),
      response.status,
    );
  }

  // 응답이 같은 모양이면 서버 값을, 본문이 없거나 다른 모양이면 보낸 값을 쓴다
  try {
    const data: unknown = await response.json();
    if (
      data &&
      typeof data === "object" &&
      "weekday" in data &&
      "weekend" in data &&
      Array.isArray(data.weekday) &&
      Array.isArray(data.weekend)
    ) {
      return normalizeSettings(data);
    }
  } catch {
    // 본문 없음
  }
  return settings;
};
