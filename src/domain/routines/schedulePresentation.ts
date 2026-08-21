import type { Schedule, Weekday } from './types';
import { formatLocalDate } from '../../services/date';

const FALLBACK_MONDAY_FIRST = new Set([
  'GB',
  'UA',
  'DE',
  'FR',
  'ES',
  'IT',
  'PL',
  'NL',
  'SE',
  'NO',
  'DK',
  'FI',
]);
function region(locale: string): string | undefined {
  try {
    return new Intl.Locale(locale).maximize().region;
  } catch {
    return undefined;
  }
}

export function orderedWeekdays(
  locale = navigator.language,
): readonly Weekday[] {
  let firstDay: number;
  try {
    const value = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    firstDay =
      value.getWeekInfo?.().firstDay ??
      value.weekInfo?.firstDay ??
      (FALLBACK_MONDAY_FIRST.has(region(locale) ?? '') ? 1 : 0);
  } catch {
    firstDay = 1;
  }
  const first = firstDay === 7 ? 0 : firstDay;
  return Array.from(
    { length: 7 },
    (_, index) => ((first + index) % 7) as Weekday,
  );
}

export function weekdayLabel(
  day: Weekday,
  locale = navigator.language,
  style: 'short' | 'long' = 'short',
): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: style,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2024, 0, 7 + day)));
}

export function scheduleSummary(schedule: Schedule, locale?: string): string {
  if (schedule.kind === 'daily') return 'Every day';
  if (schedule.kind === 'interval')
    return `Every ${schedule.intervalDays} days`;
  return orderedWeekdays(locale)
    .filter((day) => schedule.weekdays.includes(day))
    .map((day) => weekdayLabel(day, locale))
    .join(', ');
}

export function schedulePreview(
  schedule: Omit<Schedule, 'routineId' | 'timeZone'>,
  locale?: string,
): string {
  return `${scheduleSummary(schedule as Schedule, locale)}, starting ${formatLocalDate(schedule.startLocalDate, locale)}`;
}
