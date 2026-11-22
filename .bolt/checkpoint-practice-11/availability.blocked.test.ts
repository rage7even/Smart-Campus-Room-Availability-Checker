import { describe, it, expect } from 'vitest'
import { checkAvailability, BLOCKED, NOW, EXISTING_BOOKINGS, MAX_DURATION, MINUTES_IN_DAY } from './availability'
import { evaluateAvailability } from './availability.rules'

describe('checkAvailability — AC3: blocked room (current observable state)', () => {
  it('exports BLOCKED = false in the current production baseline', () => {
    expect(BLOCKED).toBe(false)
  })

  it('returns available for an otherwise-valid slot (blocked branch not taken)', () => {
    // 15:00-16:00 is after NOW and free of existing bookings.
    const r = checkAvailability(900, 960)
    expect(r.available).toBe(true)
    expect(r.reason).toMatch(/no conflicts/i)
  })

  it('returns available for a touching-endpoint slot (blocked branch not taken)', () => {
    const r = checkAvailability(660, 720) // would be available normally
    expect(r.available).toBe(true)
  })

  // AC3 — active: evaluateAvailability takes `blocked` as an explicit input,
  // so the blocked branch can now be exercised directly with the production
  // fixtures and defaults. 15:00-16:00 (900-960) is after NOW (540) and does
  // not overlap either existing booking (600-660, 780-870), so the only thing
  // being exercised is the blocked flag.
  it('rejects an otherwise-valid request when the room is blocked', () => {
    const r = evaluateAvailability(
      900,
      960,
      NOW,
      true,
      EXISTING_BOOKINGS,
      MAX_DURATION,
      MINUTES_IN_DAY,
    )
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/blocked/i)
  })

  it('rejects an otherwise-valid request through checkAvailability when blocked (R-01 regression)', () => {
    const r = checkAvailability(900, 960, true)
    expect(r.available).toBe(false)
    expect(r.reason).toMatch(/blocked/i)
  })

  it('returns available for the same slot when the room is not blocked', () => {
    const r = evaluateAvailability(
      900,
      960,
      NOW,
      false,
      EXISTING_BOOKINGS,
      MAX_DURATION,
      MINUTES_IN_DAY,
    )
    expect(r.available).toBe(true)
    expect(r.reason).toMatch(/no conflicts/i)
  })
})

// Sanity guard: NOW is the fixed fictional clock used across these tests.
describe('checkAvailability — fixed clock sanity', () => {
  it('NOW is 540 (09:00) in the baseline', () => {
    expect(NOW).toBe(540)
  })
})
