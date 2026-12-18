/**
 * Upcoming/past split for the shows list.
 *
 * Bandsintown start times are venue-local wall-clock times with no zone
 * (e.g. "2027-01-08T19:00:00"), so they can't be compared to the clock as
 * instants: a server in UTC reads a 6 PM show as 6 PM UTC, which is 10 AM
 * Pacific. Compare calendar dates in Pacific time instead, so a show stays
 * upcoming through the end of its date.
 */

/** Today's calendar date in Pacific time, as "YYYY-MM-DD". */
export const pacificToday = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(now)

export const isUpcoming = (event: { datetime: string }, todayPacific: string): boolean =>
  event.datetime.slice(0, 10) >= todayPacific

/** True when the show's year is not the current year in Pacific time. */
export const isInAnotherYear = (event: { datetime: string }, todayPacific: string): boolean =>
  event.datetime.slice(0, 4) !== todayPacific.slice(0, 4)
