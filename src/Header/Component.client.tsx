'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React from 'react'

import type { Header } from '@/payload-types'

import { HeaderNav } from './Nav'

interface HeaderClientProps {
  data: Header
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const SiteName = isHome ? 'h1' : 'p'

  return (
    <header className="container flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-12 pt-8 md:pb-20 md:pt-12">
      {/* On the home page the name is the page's h1. */}
      <SiteName className="text-lg font-normal tracking-normal">
        <Link aria-current={isHome ? 'page' : undefined} className="no-underline" href="/">
          Travis Ehrenstrom
        </Link>
      </SiteName>
      <HeaderNav data={data} pathname={pathname} />
    </header>
  )
}
