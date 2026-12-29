/**
 * Adds a "Vinyl" link (made-to-order vinyl on elasticStage) to two release pages,
 * after their existing links. Releases are matched by slug only: titles are not unique.
 *
 * Touches: the `links` array of releases lady-luck and hollinshead. Nothing else on
 * those releases, and no other release. Safe to run more than once: a release that
 * already has a link with the same URL is left alone.
 *
 *   pnpm exec tsx scripts/add-vinyl-links.ts                     dry run, writes nothing
 *   pnpm exec tsx scripts/add-vinyl-links.ts --apply             saves a snapshot to tmp/, then writes
 *   pnpm exec tsx scripts/add-vinyl-links.ts --only lady-luck    just these slugs
 *
 * Revalidation hooks can't run outside Next, so the change shows on the site only after
 * the next production deploy. See docs/production.md, "Changing page copy".
 */
import 'dotenv/config'

import configPromise from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import type { Release } from '../src/payload-types'

const APPLY = process.argv.includes('--apply')
const onlyArg = process.argv[process.argv.indexOf('--only') + 1]
const ONLY = process.argv.includes('--only') ? (onlyArg ?? '').split(',').filter(Boolean) : null

const LABEL = 'Vinyl'
const VINYL: Record<string, string> = {
  'lady-luck': 'https://elasticstage.com/tebmusic/releases/lady-luck-album',
  hollinshead: 'https://elasticstage.com/tebmusic/releases/hollinshead-album',
}

type Link = NonNullable<Release['links']>[number]

const sameUrl = (a: string, b: string) =>
  a.trim().replace(/\/+$/, '').toLowerCase() === b.trim().replace(/\/+$/, '').toLowerCase()

const describeLinks = (links: Release['links']) =>
  (links ?? []).map((link) => `    ${link.label}  ${link.url}`).join('\n') || '    (none)'

// Key order can differ between reads, so compare with sorted keys.
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v,
  )

// Everything on the release except the fields a save is expected to change.
const unchangedPart = (release: Release) => {
  const { links: _links, updatedAt: _updatedAt, ...rest } = release
  return canonical(rest)
}

const run = async () => {
  const unknown = (ONLY ?? []).filter((slug) => !(slug in VINYL))
  if (ONLY && (ONLY.length === 0 || unknown.length)) {
    throw new Error(`--only takes release slugs from: ${Object.keys(VINYL).join(', ')}`)
  }
  const slugs = ONLY ?? Object.keys(VINYL)

  const payload = await getPayload({ config: configPromise })
  console.log(APPLY ? 'Applying vinyl links.\n' : 'Dry run (pass --apply to write).\n')

  try {
    const planned: Array<{ release: Release; links: Link[] }> = []

    for (const slug of slugs) {
      const url = VINYL[slug]!
      const { docs } = await payload.find({
        collection: 'releases',
        where: { slug: { equals: slug } },
        depth: 0,
        limit: 10,
        pagination: false,
        overrideAccess: true,
      })

      console.log(`=== /music/${slug}`)
      if (docs.length !== 1) {
        console.log(
          `  found ${docs.length} releases with this slug; expected exactly 1. Skipping.\n`,
        )
        continue
      }
      const release = docs[0]!
      const links = release.links ?? []
      console.log(`  id ${release.id}, "${release.title}", ${release._status}`)
      console.log(`  links now:\n${describeLinks(links)}`)

      // A newer unpublished draft would replace these links when someone publishes it.
      const { docs: versions } = await payload.findVersions({
        collection: 'releases',
        where: { parent: { equals: release.id } },
        sort: '-updatedAt',
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (versions[0]?.version?._status === 'draft') {
        console.log(
          `  the newest version is an unpublished draft. Skipping; check it in the admin.\n`,
        )
        continue
      }

      if (links.some((link) => sameUrl(link.url, url))) {
        console.log(`  already has ${url}. Nothing to do.\n`)
        continue
      }
      const otherVinyl = links.find(
        (link) => link.label.trim().toLowerCase() === LABEL.toLowerCase(),
      )
      if (otherVinyl) {
        console.log(`  already has a "${otherVinyl.label}" link to ${otherVinyl.url}. Skipping.\n`)
        continue
      }

      console.log(`  add:\n    ${LABEL}  ${url}\n`)
      planned.push({ release, links: [...links, { label: LABEL, url }] })
    }

    console.log(`${planned.length} link(s) to add.`)
    if (!APPLY || planned.length === 0) return

    const snapshotDir = path.resolve('tmp')
    fs.mkdirSync(snapshotDir, { recursive: true })
    const snapshotPath = path.join(
      snapshotDir,
      `add-vinyl-links-snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}.json`,
    )
    fs.writeFileSync(
      snapshotPath,
      JSON.stringify({ releases: planned.map(({ release }) => release) }, null, 2),
    )
    console.log(`\nSnapshot of current releases: ${snapshotPath}\n`)

    for (const { release, links } of planned) {
      await payload.update({
        collection: 'releases',
        id: release.id,
        depth: 0,
        overrideAccess: true,
        context: { disableRevalidate: true },
        data: { links },
      })

      // Read it back: the new link must be there and nothing else may have moved.
      const saved = await payload.findByID({
        collection: 'releases',
        id: release.id,
        depth: 0,
        overrideAccess: true,
      })
      const savedLinks = (saved.links ?? []).map(({ label, url }) => ({ label, url }))
      const wantLinks = links.map(({ label, url }) => ({ label, url }))
      if (JSON.stringify(savedLinks) !== JSON.stringify(wantLinks)) {
        throw new Error(
          `/music/${release.slug}: links after save do not match. See ${snapshotPath}`,
        )
      }
      if (unchangedPart(saved) !== unchangedPart(release)) {
        throw new Error(
          `/music/${release.slug}: a field other than links changed. See ${snapshotPath}`,
        )
      }
      console.log(`updated /music/${release.slug}: links are now\n${describeLinks(saved.links)}`)
    }
    console.log('\nDone. Deploy next so the build renders the new links.')
  } finally {
    await payload.destroy()
  }
}

// Payload leaves handles open after destroy(), so exit explicitly (as the other scripts do).
run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
