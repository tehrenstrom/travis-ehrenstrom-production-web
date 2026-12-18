import React from 'react'

import type { FastFactsBlock as FastFactsBlockProps } from '@/payload-types'


const downloadHref = (download: NonNullable<FastFactsBlockProps['downloads']>[0]): string | null => {
  if (download.file && typeof download.file === 'object' && download.file.url) {
    return download.file.url
  }
  return download.url || null
}

export const FastFactsBlock: React.FC<FastFactsBlockProps> = ({
  contactEmail,
  downloads,
  facts,
  heading,
}) => {
  const hasFacts = Boolean(facts?.length)
  const hasDownloads = Boolean(downloads?.length)
  const hasContact = Boolean(contactEmail)

  if (!hasFacts && !hasDownloads && !hasContact) return null

  return (
    <section className="container my-12">
      {heading && <h2 className="mb-4 text-xl">{heading}</h2>}

      {hasFacts && (
        <dl className="border-t border-border">
          {facts?.map((fact, i) => (
            <div
              className="grid grid-cols-1 border-b border-border py-3 sm:grid-cols-[10rem_1fr] sm:gap-6"
              key={i}
            >
              <dt className="text-muted-foreground">{fact.label}</dt>
              {fact.links?.length ? (
                <dd className="flex flex-wrap gap-x-4 gap-y-1">
                  {fact.value && <span>{fact.value}</span>}
                  {fact.links.map((link, j) => (
                    <a
                      className="underline"
                      href={link.url}
                      key={j}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      {link.label}
                    </a>
                  ))}
                </dd>
              ) : (
                <dd>{fact.value}</dd>
              )}
            </div>
          ))}
        </dl>
      )}

      {hasDownloads && (
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
          {downloads?.map((download, i) => {
            const href = downloadHref(download)
            if (!href) return null

            return (
              <a className="underline" href={href} key={i} rel="noopener noreferrer" target="_blank">
                {download.label}
              </a>
            )
          })}
        </p>
      )}

      {hasContact && (
        <p className="mt-6">
          <a className="underline" href={`mailto:${contactEmail}`}>
            {contactEmail}
          </a>
        </p>
      )}
    </section>
  )
}
