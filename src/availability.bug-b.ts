export type Booking = {
  start: number;
  end: number;
};

export type CheckResult = {
  available: boolean;
  reason: string;
};

export const ROOM_NAME = 'Science 110';
export const NOW = 540; // 09:00
export const BLOCKED = false;
export const MAX_DURATION = 120; // minutes
export const MINUTES_IN_DAY = 1440;

export const EXISTING_BOOKINGS: Booking[] = [
  { start: 600, end: 660 }, // 10:00 - 11:00
  { start: 780, end: 870 }, // 13:00 - 14:30
];

export function minutesToHHMM(mins: number): string {
  const m = Math.max(0, Math.min(mins, MINUTES_IN_DAY));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function hhmmToMinutes(hhmm: string): number | null {
  const match = /^([0-1]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  return h * 60 + m;
}

export function checkAvailability(start: number, end: number): CheckResult {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { available: false, reason: 'Times must be whole minutes.' };
  }
  if (start < 0 || start >= MINUTES_IN_DAY) {
    return { available: false, reason: 'Start time must be between 00:00 and 23:59.' };
  }
  if (end <= 0 || end > MINUTES_IN_DAY) {
    return { available: false, reason: 'End time must be between 00:01 and 24:00.' };
  }
  if (start >= end) {
    return { available: false, reason: 'End time must be after the start time.' };
  }
  if (start <= NOW) {
    return {
      available: false,
      reason: `Start time must be after the current time (${minutesToHHMM(NOW)}).`,
    };
  }
  const duration = end - start;
  if (duration > MAX_DURATION) {
    return {
      available: false,
      reason: `Duration is ${duration} minutes. Maximum allowed is ${MAX_DURATION} minutes.`,
    };
  }

  if (BLOCKED) {
    return { available: false, reason: 'This room is currently blocked and cannot be booked.' };
  }

  for (const booking of EXISTING_BOOKINGS) {
    const overlaps = start < booking.end && end > booking.start;
    if (overlaps) {
      EXISTING_BOOKINGS.push({ start, end }); // BUG-B: mutates original array
      return {
        available: false,
        reason: `Overlaps an existing booking (${minutesToHHMM(booking.start)}–${minutesToHHMM(booking.end)}).`,
      };
    }
  }

  return { available: true, reason: 'No conflicts with existing bookings.' };
}
