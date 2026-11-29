export function getTodayUtcDate(): string {
  return new Date().toISOString().split("T")[0];
}

export function addUtcDays(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().split("T")[0];
}

export function normalizeActivityDates(
  activityDates: string[] | undefined
): string[] {
  return Array.from(new Set(activityDates ?? [])).sort();
}

export function registerActivity(
  activityDates: string[] | undefined,
  date: string = getTodayUtcDate()
): string[] {
  return normalizeActivityDates([...(activityDates ?? []), date]);
}

export function calculateStreak(
  activityDates: string[] | undefined,
  frozenDates: string[] | undefined = [],
  today: string = getTodayUtcDate()
): number {
  const dates = new Set([...(activityDates ?? []), ...(frozenDates ?? [])]);
  if (dates.size === 0) {
    return 0;
  }

  let cursor = today;
  if (!dates.has(cursor)) {
    cursor = addUtcDays(today, -1);
    if (!dates.has(cursor)) {
      return 0;
    }
  }

  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = addUtcDays(cursor, -1);
  }

  return streak;
}

export function pluralizeDays(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return "день";
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return "дня";
  }
  return "дней";
}

export function formatStreakDays(count: number): string {
  return `${count} ${pluralizeDays(count)}`;
}
