function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function getRevenueRanges(now = new Date()) {
  const today = startOfUtcDay(now);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const mondayOffset = (today.getUTCDay() + 6) % 7;
  const weekStart = new Date(today);
  weekStart.setUTCDate(weekStart.getUTCDate() - mondayOffset);
  const lastWeekStart = new Date(weekStart);
  lastWeekStart.setUTCDate(lastWeekStart.getUTCDate() - 7);
  return {
    today: { start: today, end: now },
    yesterday: { start: yesterday, end: today },
    thisWeek: { start: weekStart, end: now },
    lastWeek: { start: lastWeekStart, end: weekStart },
  };
}

export function isReturnWindowOpen(deliveredAt?: Date | string | null) {
  if (!deliveredAt) return false;
  const elapsed = new Date().getTime() - new Date(deliveredAt).getTime();
  return elapsed >= 0 && elapsed <= 7 * 24 * 60 * 60 * 1000;
}
