import React from 'react'

import type { ShowsPreviewBlock as ShowsPreviewBlockProps } from '@/payload-types'

import RichText from '@/components/RichText'
import { CMSLink } from '@/components/Link'
import { BandsintownCalendar } from '@/components/BandsintownCalendar'

export const ShowsPreviewBlock: React.FC<
  ShowsPreviewBlockProps & {
    id?: string
  }
> = ({ ctaLink, heading, includePast, introContent, limit, project }) => {
  const defaultArtist = project === 'teb' ? 'teb' : project === 'travis' ? 'travis' : 'all'

  return (
    <section className="container my-16">
      {heading && <h2 className="mb-4 text-xl">{heading}</h2>}
      {introContent && (
        <div className="mb-6 text-muted-foreground">
          <RichText data={introContent} enableGutter={false} />
        </div>
      )}

      <BandsintownCalendar
        defaultArtist={defaultArtist}
        includePast={Boolean(includePast)}
        limit={limit || 6}
      />

      {ctaLink?.url && (
        <p className="mt-4">
          <CMSLink {...ctaLink} appearance="inline" className="underline" />
        </p>
      )}
    </section>
  )
}
