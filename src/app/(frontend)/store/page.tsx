import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import React, { cache } from 'react'
import PageClient from './page.client'
import { generateMeta } from '@/utilities/generateMeta'
import { StructuredData } from '@/components/StructuredData'
import { cn } from '@/utilities/ui'
import { buttonVariants } from '@/components/ui/button'
import { STORE_URL } from '@/utilities/storeUrl'

export const dynamic = 'force-static'
export const revalidate = 600

export default async function StorePage() {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const page = await queryPageBySlug({ draft, slug: 'store' })

  const products = await payload.find({
    collection: 'products',
    depth: 1,
    draft,
    limit: 200,
    overrideAccess: draft,
    sort: '-createdAt',
  })

  // Hidden until there is something to sell: no store address and no products
  // means no page. Drafts still preview.
  if (!draft && !STORE_URL && products.docs.length === 0) notFound()

  return (
    <article className="pt-16 pb-24">
      <PageClient />
      <PayloadRedirects disableNotFound url="/store" />

      {draft && <LivePreviewListener />}
      <StructuredData doc={page} />

      {Boolean(page?.hero?.type && page.hero.type !== 'none') && page?.hero && (
        <RenderHero {...page.hero} />
      )}
      {page?.layout && <RenderBlocks blocks={page.layout} />}

      {/* Page header (hero type 'none' means "no hero" — use the built-in head) */}
      <div className="container mt-12">
        {!(page?.hero?.type && page.hero.type !== 'none') && (
          <div className="max-w-3xl">
            <h1 className="text-3xl">Store</h1>
            <p className="mt-4 text-muted-foreground">
              Shirts, posters and stickers. Each one is printed when you order it and shipped
              by Fourthwall.
            </p>
          </div>
        )}
        {/* Always shown when the address is set, whatever the CMS page holds. */}
        {STORE_URL && (
          <p className="mt-4">
            <a
              className="underline hover:text-muted-foreground"
              href={STORE_URL}
              rel="noreferrer"
              target="_blank"
            >
              Go to the store
            </a>
          </p>
        )}
      </div>

      {/* Products grid */}
      <section className="container mt-10">
        {products.docs.length === 0 ? (
          <p className="text-muted-foreground">
            The music is on{' '}
            <a
              className="underline hover:text-foreground"
              href="https://travisehrenstrom.bandcamp.com"
              rel="noreferrer"
              target="_blank"
            >
              Bandcamp
            </a>
            .
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.docs.map((product, index) => {
              const price =
                typeof product.price === 'number'
                  ? new Intl.NumberFormat(undefined, {
                      style: 'currency',
                      currency: product.currency || 'USD',
                    }).format(product.price)
                  : null

              const firstImage =
                product.images && product.images.length > 0 ? product.images[0] : undefined

              return (
                <article
                  className={cn(
                    'group overflow-hidden rounded-md border border-border bg-card',
                    'transition-colors duration-base ease-teb-out hover:bg-secondary hover:border-foreground/35',
                    'opacity-0 animate-fade-up',
                  )}
                  key={product.id}
                  style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'forwards' }}
                >
                  {/* Product image */}
                  {firstImage && typeof firstImage !== 'string' && (
                    <div className="relative aspect-square w-full overflow-hidden border-b border-border">
                      <Media fill imgClassName="object-cover" resource={firstImage} />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-5">
                    {/* Title */}
                    <h3 className="font-display text-xl">
                      <Link
                        className="transition-colors duration-fast ease-teb-out hover:text-primary"
                        href={`/store/${product.slug}`}
                      >
                        {product.title}
                      </Link>
                    </h3>

                    {/* Price */}
                    {price && <p className="mt-2 font-mono text-lg text-primary">{price}</p>}

                    {/* Buy button */}
                    {product.purchaseUrl && (
                      <div className="mt-4">
                        <a
                          className={buttonVariants({ size: 'default', variant: 'outline' })}
                          href={product.purchaseUrl}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Buy
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="container mt-14">
        <p className="text-muted-foreground">
          Questions about an order?{' '}
          <a className="underline hover:text-foreground" href="mailto:travisehrenstrom@gmail.com">
            Email me
          </a>
          .
        </p>
      </section>
    </article>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'pages',
    draft: false,
    limit: 1,
    overrideAccess: false,
    pagination: false,
    where: {
      slug: {
        equals: 'store',
      },
    },
  })

  return generateMeta({
    doc: result.docs?.[0] || null,
    fallbackTitle: 'Store',
    fallbackDescription: 'Shirts, posters and stickers from Travis Ehrenstrom.',
    path: '/store',
  })
}

const queryPageBySlug = cache(
  async ({ draft, slug }: { draft: boolean; slug: string }): Promise<RequiredDataFromCollectionSlug<'pages'> | null> => {
    const payload = await getPayload({ config: configPromise })

    const result = await payload.find({
      collection: 'pages',
      draft,
      limit: 1,
      overrideAccess: draft,
      pagination: false,
      where: {
        slug: {
          equals: slug,
        },
      },
    })

    return result.docs?.[0] || null
  },
)
