'use client'

import React, { useEffect, useMemo, useState } from 'react'

import { isInAnotherYear, isUpcoming, pacificToday } from '@/utilities/showDates'
import { cn } from '@/utilities/ui'

export type ArtistFilter = 'all' | 'teb' | 'travis'

export type BandsintownCalendarEvent = {
  artistKey: ArtistFilter
  artistLabel: string
  datetime: string
  id: string
  isFree?: boolean
  isSoldOut?: boolean
  location: string
  ticketUrl?: string
  timestamp: number
  title: string
  url: string
  venueName: string
}

type Props = {
  className?: string
  defaultArtist?: ArtistFilter
  events: BandsintownCalendarEvent[]
  includePast?: boolean
  limit?: number
  pastPageSize?: number
  /** Today's date in Pacific time ("YYYY-MM-DD") when the page was rendered. */
  today: string
}

// Bandsintown datetimes are venue-local wall-clock times with no offset, so format
// them in UTC to print exactly what the venue posted, whatever the server's zone.
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})
// Upcoming shows in another year carry the year: "Fri, Jan 8, 2027".
const dateWithYearFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const pastDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})

const venueLocalTimestamp = (datetime: string) => Date.parse(`${datetime.slice(0, 19)}Z`)

export const BandsintownCalendarClient: React.FC<Props> = ({
  className,
  defaultArtist = 'all',
  events,
  includePast = false,
  limit,
  pastPageSize = 10,
  today: renderedToday,
}) => {
  const [pastShown, setPastShown] = useState(pastPageSize)

  // The page is static and re-rendered on a timer, so the date it was rendered
  // with can be behind. Check again in the browser.
  const [today, setToday] = useState(renderedToday)
  useEffect(() => {
    setToday(pacificToday())
  }, [])

  const { upcoming, past } = useMemo(() => {
    const filtered = events.filter(
      (event) => defaultArtist === 'all' || event.artistKey === defaultArtist,
    )
    const upcoming = filtered
      .filter((event) => isUpcoming(event, today))
      .sort((a, b) => a.timestamp - b.timestamp)
    const past = filtered
      .filter((event) => !isUpcoming(event, today))
      .sort((a, b) => b.timestamp - a.timestamp)

    return {
      upcoming: typeof limit === 'number' && limit > 0 ? upcoming.slice(0, limit) : upcoming,
      past,
    }
  }, [events, defaultArtist, limit, today])

  return (
    <div className={cn(className)}>
      {upcoming.length === 0 ? (
        <p className="text-muted-foreground">No shows announced right now.</p>
      ) : (
        <ul className="border-t border-border">
          {upcoming.map((event) => (
            <EventRow event={event} key={event.id} showYear={isInAnotherYear(event, today)} />
          ))}
        </ul>
      )}

      {includePast && past.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-xl">Past shows</h2>
          <ul className="border-t border-border">
            {past.slice(0, pastShown).map((event) => (
              <EventRow event={event} isPast key={event.id} />
            ))}
          </ul>
          {pastShown < past.length && (
            <button
              className="mt-4 text-muted-foreground underline hover:text-foreground"
              onClick={() => setPastShown((n) => n + pastPageSize)}
              type="button"
            >
              More
            </button>
          )}
        </section>
      )}
    </div>
  )
}

const EventRow: React.FC<{
  event: BandsintownCalendarEvent
  isPast?: boolean
  showYear?: boolean
}> = ({ event, isPast = false, showYear = false }) => {
  const title = event.title?.trim() || event.venueName
  const local = venueLocalTimestamp(event.datetime)
  const date = Number.isNaN(local) ? new Date(event.timestamp) : new Date(local)
  const details = [
    event.location,
    !isPast && timeFormatter.format(date),
    event.artistKey === 'teb' && 'with TEB',
    event.isFree && 'free',
  ].filter(Boolean)

  const link = isPast
    ? null
    : event.isSoldOut
      ? { label: 'Sold out', href: null }
      : { label: 'Tickets', href: event.ticketUrl || event.url }

  return (
    <li
      className={cn(
        // 9.5rem holds the longest date with a year ("Mon, May 10, 2027") on one line.
        'grid grid-cols-[1fr_auto] gap-x-6 border-b border-border py-4 sm:grid-cols-[9.5rem_1fr_auto]',
        isPast && 'text-muted-foreground',
      )}
    >
      <p className="col-span-2 tabular-nums text-muted-foreground sm:col-span-1">
        {isPast
          ? pastDateFormatter.format(date)
          : (showYear ? dateWithYearFormatter : dateFormatter).format(date)}
      </p>
      <div className="min-w-0">
        <p>{title}</p>
        <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>
      </div>
      {link && (
        <div className="self-start">
          {link.href ? (
            <a
              className="underline hover:text-muted-foreground"
              href={link.href}
              rel="noreferrer"
              target="_blank"
            >
              {link.label}
            </a>
          ) : (
            <span className="text-muted-foreground">{link.label}</span>
          )}
        </div>
      )}
    </li>
  )
}
