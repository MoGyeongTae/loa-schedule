// 레이드 가능 시간 범위 (서버 /api/raid-times 응답·요청 모양)
export type RaidTimeRange = {
  start_time: string; // "HH:MM"
  end_time: string; // "HH:MM"
};

// 평일(월~금) / 주말(토·일) 구분별 허용 시간 범위
export type RaidTimeSettings = {
  weekday: RaidTimeRange[];
  weekend: RaidTimeRange[];
};

export type RaidTimeKind = keyof RaidTimeSettings;
