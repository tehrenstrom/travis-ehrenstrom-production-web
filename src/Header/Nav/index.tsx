import Link from 'next/link'
import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { STORE_URL } from '@/utilities/storeUrl'
import { cn } from '@/utilities/ui'

type HeaderNavProps = {
  data: HeaderType
  pathname?: string | null
}

const isActive = (pathname: string | null | undefined, url: string | null | undefined) =>
  Boolean(pathname && url && url.startsWith('/') && url !== '/' && pathname.startsWith(url))

// The mailing list is the site's main ask, so it is always in the nav,
// whatever the CMS nav items are.
const MAILING_LIST = { label: 'Mailing list', url: '/mailing-list' }

// Shown only once the store's address is set (see utilities/storeUrl).
const STORE = { label: 'Store', url: '/store' }

const linkClass = (active: boolean) =>
  cn(
    'no-underline transition-colors hover:text-foreground',
    active ? 'text-foreground' : 'text-muted-foreground',
  )

export const HeaderNav: React.FC<HeaderNavProps> = ({ data, pathname }) => {
  const navItems = data?.navItems || []
  const hasMailingList = navItems.some(({ link }) => link.url === MAILING_LIST.url)
  const showStore = Boolean(STORE_URL) && !navItems.some(({ link }) => link.url === STORE.url)

  return (
    <nav className="flex flex-wrap gap-x-5 gap-y-1">
      {navItems.map(({ link }, i) => (
        <CMSLink
          {...link}
          appearance="inline"
          className={linkClass(isActive(pathname, link.url))}
          key={i}
        />
      ))}
      {/* A plain link, not next/link: /store redirects off-site, and Next's prefetch and
          client-side navigation fetch it cross-origin, which the browser blocks (a CORS
          error in the console on every page). */}
      {showStore && (
        <a className={linkClass(isActive(pathname, STORE.url))} href={STORE.url}>
          {STORE.label}
        </a>
      )}
      {!hasMailingList && (
        <Link
          className={linkClass(isActive(pathname, MAILING_LIST.url))}
          href={MAILING_LIST.url}
        >
          {MAILING_LIST.label}
        </Link>
      )}
    </nav>
  )
}
