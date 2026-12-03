import React from 'react'

import type { Page } from '@/payload-types'

import { CMSLink } from '@/components/Link'
import { Media } from '@/components/Media'
import RichText from '@/components/RichText'

/**
 * The one hero. Whatever hero type an editor picks in the CMS, the page opens the
 * same quiet way: the text, then an optional photo in the column, then any links
 * as plain text. The `kicker` field is intentionally not rendered.
 */
export const MinimalHero: React.FC<Page['hero']> = ({ links, media, note, richText }) => {
  return (
    <div className="container mb-10">
      {richText && (
        <RichText
          className="prose-h1:mb-0 prose-p:text-lg [&_h1~p]:mt-2 [&_h1~p]:text-muted-foreground"
          data={richText}
          enableGutter={false}
          enableProse
        />
      )}

      {media && typeof media === 'object' && (
        <Media
          imgClassName="h-auto w-full"
          pictureClassName="mt-10 block"
          priority
          resource={media}
          size="(min-width: 46rem) 42rem, 100vw"
        />
      )}

      {Array.isArray(links) && links.length > 0 && (
        <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
          {links.map(({ link }, i) => (
            <CMSLink {...link} appearance="inline" className="underline" key={i} />
          ))}
        </p>
      )}

      {note && <p className="mt-3 text-sm text-muted-foreground">{note}</p>}
    </div>
  )
}
