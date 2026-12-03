import { describe, it, expect } from 'vitest'
import { checkAvailability, EXISTING_BOOKINGS } from './availability'

// Issue #3: regression coverage for the 121-minute request.
// 15:00 is after the last fixture booking, so duration is the only constraint.
const CLEAN_START = 900

describe('regression: booking duration boundary', () => {
  it('rejects 0 minutes', () => {
    expect(checkAvailability(CLEAN_START, CLEAN_START)).toMatchObject({
      available: false,
      reasonCode: 'invalid_interval',
    })
  })

  it('accepts 120 minutes', () => {
    expect(checkAvailability(CLEAN_START, CLEAN_START + 120)).toMatchObject({
      available: true,
      reasonCode: 'available',
    })
  })

  it('rejects 121 minutes with the exact validation message', () => {
    const result = checkAvailability(CLEAN_START, CLEAN_START + 121)
    expect(result).toMatchObject({ available: false, reasonCode: 'duration_exceeded' })
    expect(result.reason).toBe('Booking duration must be between 1 and 120 minutes.')
  })
})

describe('regression: rules next to the duration check', () => {
  it('rejects an overlapping request', () => {
    expect(checkAvailability(630, 690)).toMatchObject({ available: false, reasonCode: 'overlap' })
  })

  it('rejects a blocked room', () => {
    expect(checkAvailability(CLEAN_START, CLEAN_START + 60, true)).toMatchObject({
      available: false,
      reasonCode: 'blocked',
    })
  })

  it.each([
    ['ends when a booking starts', 570, 600],
    ['starts when a booking ends', 660, 720],
  ])('accepts an adjacent interval that %s', (_name, start, end) => {
    expect(checkAvailability(start, end).available).toBe(true)
  })

  it('leaves the existing bookings unchanged', () => {
    const before = structuredClone(EXISTING_BOOKINGS)
    checkAvailability(CLEAN_START, CLEAN_START + 121)
    expect(EXISTING_BOOKINGS).toEqual(before)
  })
})
