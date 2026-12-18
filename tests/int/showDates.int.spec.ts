import { describe, expect, it } from 'vitest'

import { isUpcoming, pacificToday } from '@/utilities/showDates'

// A 6 PM show on Dec 11, as Bandsintown sends it: venue-local time, no zone.
const show = { datetime: '2026-12-11T18:00:00' }

describe('shows: upcoming/past split', () => {
  it('reads the calendar date in Pacific time', () => {
    // 3 PM PST on Dec 11
    expect(pacificToday(new Date('2026-12-11T23:00:00Z'))).toBe('2026-12-11')
    // 11:30 PM PST on Dec 11 is already Dec 12 in UTC
    expect(pacificToday(new Date('2026-12-12T07:30:00Z'))).toBe('2026-12-11')
    // 12:30 AM PST on Dec 12
    expect(pacificToday(new Date('2026-12-12T08:30:00Z'))).toBe('2026-12-12')
    // Daylight time: 11:30 PM PDT on Jul 4
    expect(pacificToday(new Date('2026-07-05T06:30:00Z'))).toBe('2026-07-04')
  })

  it('keeps a show upcoming on show day at 3 PM Pacific', () => {
    expect(isUpcoming(show, pacificToday(new Date('2026-12-11T23:00:00Z')))).toBe(true)
  })

  it('keeps a show upcoming after it has started, until the end of its date', () => {
    // 11:30 PM PST on show day
    expect(isUpcoming(show, pacificToday(new Date('2026-12-12T07:30:00Z')))).toBe(true)
  })

  it('moves a show to past the next morning', () => {
    // 8 AM PST on Dec 12
    expect(isUpcoming(show, pacificToday(new Date('2026-12-12T16:00:00Z')))).toBe(false)
  })

  it('lists a show as upcoming the day before', () => {
    expect(isUpcoming(show, pacificToday(new Date('2026-12-10T20:00:00Z')))).toBe(true)
  })
})
