'use client'

import React from 'react'

import { usePlayer } from '@/providers/Player'
import { cn } from '@/utilities/ui'

type DetailTrack = {
  title: string
  duration?: string | null
  /** 1-based Bandcamp track index for deep-linking. */
  trackNum: number
}

type DetailLink = {
  label: string
  url: string
}

type Props = {
  releaseId: string
  title: string
  coverUrl: string
  coverAlt: string
  dateLabel: string
  project?: 'teb' | 'travis' | null
  isLive?: boolean | null
  bandcampId?: string | null
  links: DetailLink[]
  tracklist: DetailTrack[]
}

export const ReleaseDetailClient: React.FC<Props> = ({
  releaseId,
  title,
  coverUrl,
  coverAlt,
  dateLabel,
  project,
  isLive,
  bandcampId,
  links,
  tracklist,
}) => {
  const { play } = usePlayer()
  const canPlay = Boolean(bandcampId)

  const playTrack = (trackNum: number, trackTitle?: string) => {
    if (!bandcampId) return
    play({
      releaseId,
      title: trackTitle ?? title,
      releaseTitle: title,
      coverUrl,
      bandcampId,
      trackNum,
    })
  }

  const meta = [dateLabel, project === 'teb' && 'TEB', isLive && 'Live'].filter(Boolean)

  return (
    <>
      <div className="aspect-square w-full max-w-xs overflow-hidden bg-secondary">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={coverAlt} className="h-full w-full object-cover" src={coverUrl} />
        ) : null}
      </div>

      <h1 className="mt-8 text-3xl">{title}</h1>
      {meta.length > 0 && <p className="mt-1 text-muted-foreground">{meta.join(' · ')}</p>}

      <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
        {canPlay && (
          <button className="underline hover:text-muted-foreground" onClick={() => playTrack(1)} type="button">
            Play
          </button>
        )}
        {links.map((link) => (
          <a
            className="underline hover:text-muted-foreground"
            href={link.url}
            key={`${link.label}-${link.url}`}
            rel="noreferrer"
            target="_blank"
          >
            {link.label}
          </a>
        ))}
      </p>

      {tracklist.length > 0 && (
        <ol className="mt-10 border-t border-border">
          {tracklist.map((track, index) => (
            <li className="border-b border-border" key={`${track.title}-${index}`}>
              <button
                className={cn(
                  'flex w-full items-baseline gap-4 py-2.5 text-left',
                  canPlay ? 'hover:text-muted-foreground' : 'cursor-default',
                )}
                disabled={!canPlay}
                onClick={() => playTrack(track.trackNum, track.title)}
                type="button"
              >
                <span className="w-6 flex-none tabular-nums text-muted-foreground">{index + 1}</span>
                <span className="min-w-0 flex-1">{track.title}</span>
                {track.duration && (
                  <span className="flex-none tabular-nums text-sm text-muted-foreground">
                    {track.duration}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

export default ReleaseDetailClient
