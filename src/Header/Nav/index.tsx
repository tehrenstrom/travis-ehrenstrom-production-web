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

// The store lives off-site (see src/utilities/storeUrl.ts); STORE_URL is '' when it is off.
const STORE = { label: 'Store', url: STORE_URL }

const linkClass = (active: boolean) =>
  cn(
    'no-underline transition-colors hover:text-foreground',
    active ? 'text-foreground' : 'text-muted-foreground',
  )

export const HeaderNav: React.FC<HeaderNavProps> = ({ data, pathname }) => {
  const navItems = data?.navItems || []
  const hasMailingList = navItems.some(({ link }) => link.url === MAILING_LIST.url)
  const hasStore = navItems.some(({ link }) => link.url === STORE.url || link.url === '/store')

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
      {STORE.url && !hasStore && (
        <a className={linkClass(false)} href={STORE.url}>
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
