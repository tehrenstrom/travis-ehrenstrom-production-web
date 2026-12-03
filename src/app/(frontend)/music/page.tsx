import type { Metadata } from 'next'

import { PayloadRedirects } from '@/components/PayloadRedirects'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { RenderHero } from '@/heros/RenderHero'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Discography } from '@/components/Discography'
import type { ReleaseCard } from '@/components/Discography'
import configPromise from '@payload-config'
import { getPayload, type RequiredDataFromCollectionSlug } from 'payload'
import { draftMode } from 'next/headers'
import { cache } from 'react'
import PageClient from './page.client'
import { generateMeta } from '@/utilities/generateMeta'
import { StructuredData } from '@/components/StructuredData'
import type { Release } from '@/payload-types'
import { getMediaUrl } from '@/utilities/getMediaUrl'

export const dynamic = 'force-static'
export const revalidate = 600

const getCover = (release: Release) =>
  release.coverArt && typeof release.coverArt === 'object' ? release.coverArt : null

const getCoverUrl = (release: Release) => {
  const cover = getCover(release)
  return cover?.url ? getMediaUrl(cover.url, cover.updatedAt) : ''
}

const getYear = (release: Release) =>
  release.releaseDate ? String(new Date(release.releaseDate).getFullYear()) : ''

export default async function MusicPage() {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })

  const page = await queryPageBySlug({ draft, slug: 'music' })

  const releases = await payload.find({
    collection: 'releases',
    depth: 1,
    draft,
    limit: 200,
    overrideAccess: draft,
    sort: '-releaseDate',
  })

  const releaseCards: ReleaseCard[] = releases.docs.map((release) => ({
    id: String(release.id),
    title: release.title,
    slug: release.slug ?? '',
    project: release.project ?? null,
    year: getYear(release),
    coverUrl: getCoverUrl(release),
    coverAlt: getCover(release)?.alt || release.title,
  }))

  const hasHero = Boolean(page?.hero?.type && page.hero.type !== 'none')

  return (
    <article>
      <PageClient />
      <PayloadRedirects disableNotFound url="/music" />

      {draft && <LivePreviewListener />}
      <StructuredData doc={page} />

      {hasHero && page?.hero && <RenderHero {...page.hero} />}
      {page?.layout && <RenderBlocks blocks={page.layout} />}

      {/* hero type 'none' means "no hero": fall back to a plain page heading */}
      {!hasHero && (
        <h1 className="container mb-10 text-3xl">Music</h1>
      )}

      <Discography releases={releaseCards} />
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
        equals: 'music',
      },
    },
  })

  return generateMeta({
    doc: result.docs?.[0] || null,
    fallbackTitle: 'Music',
    fallbackDescription: 'Records by Travis Ehrenstrom, solo and with TEB.',
    path: '/music',
  })
}

const queryPageBySlug = cache(
  async ({
    draft,
    slug,
  }: {
    draft: boolean
    slug: string
  }): Promise<RequiredDataFromCollectionSlug<'pages'> | null> => {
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
