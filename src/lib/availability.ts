import type { Room, ValidationResult } from '@/types';
import { minutesToTime } from './time';

/**
 * Validates a candidate booking interval against all acceptance criteria.
 * Does NOT modify any existing booking data (AC5).
 *
 * AC1: 0 <= start < end <= 1440 and start must be after the supplied current time.
 * AC2: Reject bookings longer than 120 minutes.
 * AC3: Reject when the selected room is blocked.
 * AC4: Reject intervals that overlap an existing booking. Touching endpoints are allowed.
 */
export function checkAvailability(
  start: number,
  end: number,
  currentTime: number,
  room: Room,
): ValidationResult {
  // --- AC1: basic interval validity ---
  if (
    !Number.isFinite(start) || !Number.isInteger(start) ||
    !Number.isFinite(end) || !Number.isInteger(end)
  ) {
    return { valid: false, reason: 'Start and end times must be finite integer minutes.' };
  }
  if (start < 0) {
    return { valid: false, reason: 'Start time cannot be before 00:00.' };
  }
  if (end > 1440) {
    return { valid: false, reason: 'End time cannot be after 24:00 (1440 minutes).' };
  }
  if (start >= end) {
    return { valid: false, reason: 'Start time must be earlier than end time.' };
  }
  if (start <= currentTime) {
    return {
      valid: false,
      reason: `Start time must be after the simulated current time (${minutesToTime(currentTime)}).`,
    };
  }

  // --- AC2: max duration 120 minutes ---
  const duration = end - start;
  if (duration > 120) {
    return {
      valid: false,
      reason: `Booking duration is ${duration} minutes. The maximum allowed is 120 minutes (2 hours).`,
    };
  }

  // --- AC3: room blocked ---
  if (room.blocked) {
    return {
      valid: false,
      reason: room.blockedReason ?? 'This room is currently blocked and cannot be booked.',
    };
  }

  // --- AC4: no overlap with existing bookings (touching endpoints allowed) ---
  for (const booking of room.bookings) {
    // Overlap exists when start < bookingEnd AND end > bookingStart.
    // Equality (touching) does not trigger the condition, so touching is allowed.
    if (start < booking.end && end > booking.start) {
      return {
        valid: false,
        reason: `Overlaps with an existing booking: "${booking.title}" (${minutesToTime(booking.start)}\u2013${minutesToTime(booking.end)}). Touching endpoints are allowed.`,
      };
    }
  }

  return { valid: true };
}
