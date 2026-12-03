import React from 'react'
import RichText from '@/components/RichText'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

import { CMSLink } from '../../components/Link'

/**
 * Columns stack: the site is a single narrow column, so the `size` an editor picks
 * no longer splits text side by side.
 */
export const ContentBlock: React.FC<ContentBlockProps> = ({ columns }) => {
  if (!columns?.length) return null

  return (
    <div className="container my-10 space-y-8">
      {columns.map(({ enableLink, link, richText }, index) => (
        <div key={index}>
          {richText && <RichText data={richText} enableGutter={false} />}
          {enableLink && <CMSLink {...link} appearance="inline" className="underline" />}
        </div>
      ))}
    </div>
  )
}
