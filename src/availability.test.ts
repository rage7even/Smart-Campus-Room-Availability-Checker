import { describe, it, expect } from 'vitest'
import {
  checkAvailability,
  EXISTING_BOOKINGS,
  NOW,
  MAX_DURATION,
  minutesToHHMM,
  type Booking,
} from './availability'

describe('checkAvailability — reason codes', () => {
  it.each([
    ['fractional input', 900.5, 960, false, 'invalid_input', 'Times must be whole minutes.'],
    ['start out of range', -1, 960, false, 'out_of_range', 'Start time must be between 00:00 and 23:59.'],
    ['midnight end', 1380, 1440, false, 'out_of_range', 'End time must be between 00:01 and 23:59.'],
    ['end out of range', 1380, 1441, false, 'out_of_range', 'End time must be between 00:01 and 23:59.'],
    ['reversed interval', 960, 900, false, 'invalid_interval', 'End time must be after the start time.'],
    ['start at the clock', 540, 570, false, 'past_time', 'Start time must be after the current time (09:00).'],
    ['over the duration limit', 900, 1021, false, 'duration_exceeded', 'Booking duration must be between 1 and 120 minutes.'],
    ['blocked room', 900, 960, true, 'blocked', 'This room is currently blocked and cannot be booked.'],
    ['overlap', 610, 650, false, 'overlap', 'Overlaps an existing booking (10:00–11:00).'],
    ['free slot', 900, 960, false, 'available', 'No conflicts with existing bookings.'],
  ] as const)('reports the code and message for %s', (_name, start, end, blocked, reasonCode, reason) => {
    expect(checkAvailability(start, end, blocked)).toEqual({
      available: reasonCode === 'available',
      reason,
      reasonCode,
    })
  })
})

describe('checkAvailability — AC1: reject start >= end', () => {
  it('rejects start equal to end', () => {
    const r = checkAvailability(700, 700)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/after the start time/i)
  })

  it('rejects start after end', () => {
    const r = checkAvailability(800, 700)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/after the start time/i)
  })
})

describe('checkAvailability — AC1: reject requests in the past', () => {
  it(`rejects a start at NOW (${minutesToHHMM(NOW)})`, () => {
    const r = checkAvailability(NOW, NOW + 30)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/after the current time/i)
  })

  it('rejects a start before NOW', () => {
    const r = checkAvailability(NOW - 10, NOW + 20)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/after the current time/i)
  })

  it('rejects a fully-past window', () => {
    const r = checkAvailability(120, 180)
    expect(r.available).toBe(false)
  })
})

describe('checkAvailability — AC2: maximum duration 120 minutes', () => {
  // Use a clean slot (after the last existing booking at 870) so duration is
  // the only constraint being exercised.
  const CLEAN_START = 900

  it('accepts a booking of exactly 120 minutes', () => {
    const r = checkAvailability(CLEAN_START, CLEAN_START + MAX_DURATION)
    expect(r.available).toBe(true)
  })

  it('rejects a booking of 121 minutes', () => {
    const r = checkAvailability(CLEAN_START, CLEAN_START + MAX_DURATION + 1)
    expect(r.available).toBe(false)
    expect(r.reason).toBe(`Booking duration must be between 1 and ${MAX_DURATION} minutes.`)
  })

  it('rejects a long booking far in the future', () => {
    const r = checkAvailability(1000, 1200)
    expect(r.available).toBe(false)
    expect(r.reason).toBe(`Booking duration must be between 1 and ${MAX_DURATION} minutes.`)
  })
})

describe('checkAvailability — AC4: overlapping bookings', () => {
  // Existing bookings: {600,660} 10:00-11:00, {780,870} 13:00-14:30
  it('rejects a request fully inside an existing booking', () => {
    const r = checkAvailability(610, 650)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/overlaps an existing booking/i)
  })

  it('rejects a request that starts before and ends inside an existing booking', () => {
    const r = checkAvailability(580, 620)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/overlaps an existing booking/i)
  })

  it('rejects a request that starts inside and ends after an existing booking', () => {
    const r = checkAvailability(640, 700)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/overlaps an existing booking/i)
  })

  it('rejects a request that fully contains an existing booking', () => {
    const r = checkAvailability(590, 670)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/overlaps an existing booking/i)
  })
})

describe('checkAvailability — AC4: touching endpoints are available', () => {
  it('allows a request ending exactly when an existing booking starts', () => {
    // ends at 600 == start of 10:00 booking
    const r = checkAvailability(570, 600)
    expect(r.available).toBe(true)
  })

  it('allows a request starting exactly when an existing booking ends', () => {
    // starts at 660 == end of 10:00 booking, ends before 13:00 booking
    const r = checkAvailability(660, 720)
    expect(r.available).toBe(true)
  })

  it('allows a request in the gap between two existing bookings, touching both', () => {
    // starts at 660 (end of booking 1), ends at 780 (start of booking 2)
    const r = checkAvailability(660, 780)
    expect(r.available).toBe(true)
  })

  it('allows a request after the last existing booking, touching its end', () => {
    const r = checkAvailability(870, 930)
    expect(r.available).toBe(true)
  })
})

describe('checkAvailability — AC5: no mutation of original bookings array', () => {
  it('does not modify EXISTING_BOOKINGS after an available result', () => {
    const snapshot: Booking[] = EXISTING_BOOKINGS.map((b) => ({ ...b }))
    const lenBefore = EXISTING_BOOKINGS.length
    checkAvailability(660, 720) // available
    expect(EXISTING_BOOKINGS.length).toBe(lenBefore)
    expect(EXISTING_BOOKINGS).toEqual(snapshot)
  })

  it('does not modify EXISTING_BOOKINGS after an unavailable result', () => {
    const snapshot: Booking[] = EXISTING_BOOKINGS.map((b) => ({ ...b }))
    const lenBefore = EXISTING_BOOKINGS.length
    checkAvailability(610, 650) // overlaps
    expect(EXISTING_BOOKINGS.length).toBe(lenBefore)
    expect(EXISTING_BOOKINGS).toEqual(snapshot)
  })

  it('does not mutate a booking object inside EXISTING_BOOKINGS', () => {
    const snapshot: Booking[] = EXISTING_BOOKINGS.map((b) => ({ ...b }))
    checkAvailability(580, 620)
    expect(EXISTING_BOOKINGS[0]).toEqual(snapshot[0])
    expect(EXISTING_BOOKINGS[1]).toEqual(snapshot[1])
  })
})

describe('checkAvailability — normal available booking', () => {
  it('returns available for a clean slot after NOW with no conflicts', () => {
    const r = checkAvailability(900, 960) // 15:00-16:00
    expect(r.available).toBe(true)
    expect(r.reason).toMatch(/no conflicts/i)
  })

  it('returns available for a short booking in the gap between existing bookings', () => {
    const r = checkAvailability(680, 720) // 11:20-12:00, between 11:00 and 13:00
    expect(r.available).toBe(true)
  })
})
