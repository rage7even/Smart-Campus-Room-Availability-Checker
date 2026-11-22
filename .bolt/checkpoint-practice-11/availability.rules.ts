export type Booking = {
  start: number;
  end: number;
};

export type CheckResult = {
  available: boolean;
  reason: string;
};

export const MINUTES_IN_DAY = 1440;

export function minutesToHHMM(mins: number): string {
  const m = Math.max(0, Math.min(mins, MINUTES_IN_DAY));
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function evaluateAvailability(
  start: number,
  end: number,
  now: number,
  blocked: boolean,
  bookings: readonly Booking[],
  maxDuration: number,
  minutesInDay: number,
): CheckResult {
  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return { available: false, reason: 'Times must be whole minutes.' };
  }
  if (start < 0 || start >= minutesInDay) {
    return { available: false, reason: 'Start time must be between 00:00 and 23:59.' };
  }
  if (end <= 0 || end > minutesInDay) {
    return { available: false, reason: 'End time must be between 00:01 and 24:00.' };
  }
  if (start >= end) {
    return { available: false, reason: 'End time must be after the start time.' };
  }
  if (start <= now) {
    return {
      available: false,
      reason: `Start time must be after the current time (${minutesToHHMM(now)}).`,
    };
  }
  const duration = end - start;
  if (duration > maxDuration) {
    return {
      available: false,
      reason: `Duration is ${duration} minutes. Maximum allowed is ${maxDuration} minutes.`,
    };
  }

  if (blocked) {
    return { available: false, reason: 'This room is currently blocked and cannot be booked.' };
  }

  for (const booking of bookings) {
    const overlaps = start < booking.end && end > booking.start;
    if (overlaps) {
      return {
        available: false,
        reason: `Overlaps an existing booking (${minutesToHHMM(booking.start)}–${minutesToHHMM(booking.end)}).`,
      };
    }
  }

  return { available: true, reason: 'No conflicts with existing bookings.' };
}
