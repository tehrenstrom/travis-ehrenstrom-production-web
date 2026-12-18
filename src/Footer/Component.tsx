import Link from 'next/link'
import React from 'react'

const CONTACT_EMAIL = 'travisehrenstrom@gmail.com'

const socialLinks = [
  { label: 'Instagram', href: 'https://www.instagram.com/tehrenstrom/' },
  { label: 'YouTube', href: 'https://www.youtube.com/@travisehrenstrom' },
  { label: 'Spotify', href: 'https://open.spotify.com/artist/4cNI32lE8kJmcc1c0ofuhx' },
  { label: 'Apple Music', href: 'https://music.apple.com/us/artist/travis-ehrenstrom/274869822' },
  { label: 'Bandcamp', href: 'https://travisehrenstrom.bandcamp.com' },
  { label: 'Bandsintown', href: 'https://www.bandsintown.com/a/2359898' },
  { label: 'Facebook', href: 'https://www.facebook.com/TravisEhrenstrom/' },
]

export function Footer() {
  return (
    <footer className="container mt-auto pb-16 pt-24 text-sm text-muted-foreground">
      <div className="space-y-2 border-t border-border pt-6">
        <p>
          <a className="hover:text-foreground" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
        </p>
        <p className="flex flex-wrap gap-x-4 gap-y-1">
          {socialLinks.map((link) => (
            <a
              className="hover:text-foreground"
              href={link.href}
              key={link.label}
              rel="noopener noreferrer"
              target="_blank"
            >
              {link.label}
            </a>
          ))}
          <Link className="hover:text-foreground" href="/mailing-list">
            Mailing list
          </Link>
        </p>
      </div>
    </footer>
  )
}
