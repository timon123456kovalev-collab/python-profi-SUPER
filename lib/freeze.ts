import { addUtcDays, getTodayUtcDate, normalizeActivityDates } from "./streak";

export const FREEZE_PRICE = 100;

const MAX_MISSED_DAYS = 31;

export function getFreezeBalance(freezeBalance: number | undefined): number {
  return Math.max(0, freezeBalance ?? 0);
}

export function getMissedStreakDays(
  activityDates: string[] | undefined,
  frozenDates: string[] | undefined,
  today: string = getTodayUtcDate()
): string[] {
  const activities = normalizeActivityDates(activityDates);
  if (activities.length === 0) {
    return [];
  }

  const covered = new Set([...activities, ...(frozenDates ?? [])]);
  const earliest = activities[0];
  const missed: string[] = [];
  let cursor = addUtcDays(today, -1);

  while (cursor >= earliest && missed.length < MAX_MISSED_DAYS) {
    if (!covered.has(cursor)) {
      missed.push(cursor);
    }
    cursor = addUtcDays(cursor, -1);
  }

  return missed.reverse();
}
