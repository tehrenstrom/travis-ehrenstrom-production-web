import React from 'react'
import Link from 'next/link'

export type ReleaseCard = {
  id: string
  title: string
  slug: string
  project?: 'teb' | 'travis' | null
  year: string
  coverUrl: string
  coverAlt: string
}

/** Cover grid. Each cover and title links to the release page, which has the player. */
export const Discography: React.FC<{ releases: ReleaseCard[] }> = ({ releases }) => (
  <ul className="container grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3">
    {releases.map((release) => (
      <li key={release.id}>
        <Link className="group block" href={`/music/${release.slug}`}>
          <span className="block aspect-square overflow-hidden bg-secondary">
            {release.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                alt={release.coverAlt}
                className="h-full w-full object-cover transition-opacity group-hover:opacity-85"
                loading="lazy"
                src={release.coverUrl}
              />
            ) : (
              <span className="flex h-full items-center justify-center p-3 text-center">
                {release.title}
              </span>
            )}
          </span>
          <span className="mt-2 block leading-snug">{release.title}</span>
          <span className="block text-sm text-muted-foreground">
            {[release.year, release.project === 'teb' && 'TEB'].filter(Boolean).join(' · ')}
          </span>
        </Link>
      </li>
    ))}
  </ul>
)
