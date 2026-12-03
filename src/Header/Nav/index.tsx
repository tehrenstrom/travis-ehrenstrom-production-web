import React from 'react'

import type { Header as HeaderType } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { cn } from '@/utilities/ui'

type HeaderNavProps = {
  data: HeaderType
  pathname?: string | null
}

const isActive = (pathname: string | null | undefined, url: string | null | undefined) =>
  Boolean(pathname && url && url.startsWith('/') && url !== '/' && pathname.startsWith(url))

export const HeaderNav: React.FC<HeaderNavProps> = ({ data, pathname }) => {
  const navItems = data?.navItems || []

  return (
    <nav className="flex flex-wrap gap-x-5 gap-y-1">
      {navItems.map(({ link }, i) => (
        <CMSLink
          {...link}
          appearance="inline"
          className={cn(
            'no-underline transition-colors hover:text-foreground',
            isActive(pathname, link.url) ? 'text-foreground' : 'text-muted-foreground',
          )}
          key={i}
        />
      ))}
    </nav>
  )
}
