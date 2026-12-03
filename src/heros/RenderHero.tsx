import React from 'react'

import type { Page } from '@/payload-types'

import { MinimalHero } from '@/heros/Minimal'

export const RenderHero: React.FC<Page['hero']> = (props) => {
  if (!props?.type || props.type === 'none') return null

  return <MinimalHero {...props} />
}
