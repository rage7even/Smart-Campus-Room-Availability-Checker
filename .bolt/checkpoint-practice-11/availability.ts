import {
  evaluateAvailability,
  minutesToHHMM,
  MINUTES_IN_DAY,
  type Booking,
  type CheckResult,
} from './availability.rules';

export type { Booking, CheckResult };
export { minutesToHHMM, MINUTES_IN_DAY };

export const ROOM_NAME = 'Science 110';
export const NOW = 540; // 09:00
export const BLOCKED = false;
export const MAX_DURATION = 120; // minutes

export const EXISTING_BOOKINGS: Booking[] = [
  { start: 600, end: 660 }, // 10:00 - 11:00
  { start: 780, end: 870 }, // 13:00 - 14:30
];

export function hhmmToMinutes(hhmm: string): number | null {
  const match = /^([0-1]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  return h * 60 + m;
}

export function checkAvailability(
  start: number,
  end: number,
  blocked: boolean = BLOCKED,
): CheckResult {
  return evaluateAvailability(
    start,
    end,
    NOW,
    blocked,
    EXISTING_BOOKINGS,
    MAX_DURATION,
    MINUTES_IN_DAY,
  );
}
