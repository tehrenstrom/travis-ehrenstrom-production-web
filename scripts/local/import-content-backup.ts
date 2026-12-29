/**
 * Local checks only: loads content-backup/ (forms, pages, releases, header, footer) into an EMPTY
 * throwaway database, so the site can be built and browsed without touching production.
 * Refuses to run unless DATABASE_URL points at this machine. See docs/production.md.
 *
 * Images are dropped (the files live in R2) and ids are new, so this is for checking
 * pages, not for restoring production.
 *
 *   DATABASE_URL=mongodb://127.0.0.1:27018/teb PAYLOAD_SECRET=localsecret \
 *     pnpm exec tsx scripts/local/import-content-backup.ts
 */
import configPromise from '@payload-config'
import fs from 'node:fs'
import { getPayload } from 'payload'

type Doc = Record<string, unknown>

const host = (() => {
  try {
    return new URL(process.env.DATABASE_URL ?? '').hostname
  } catch {
    return ''
  }
})()
if (!['127.0.0.1', 'localhost'].includes(host)) {
  console.error('Refusing to run: DATABASE_URL must point at 127.0.0.1 or localhost.')
  process.exit(1)
}

const read = (name: string): Doc[] =>
  JSON.parse(fs.readFileSync(`content-backup/${name}.json`, 'utf8'))
const strip = ({ id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...rest }: Doc): Doc => rest
const idOf = (value: unknown) =>
  value && typeof value === 'object' ? (value as { id?: string }).id : (value as string)
const context = { disableRevalidate: true }

const payload = await getPayload({ config: configPromise })

const existing = await payload.count({ collection: 'pages' })
if (existing.totalDocs > 0) {
  console.error('Refusing to run: this database already has pages. Start from an empty one.')
  process.exit(1)
}

const formIds = new Map<string, string>()
for (const form of read('forms')) {
  const created = await payload.create({ collection: 'forms', data: strip(form) as never, context })
  formIds.set(String(form.id), created.id)
}

for (const page of read('pages')) {
  const data = strip(page)
  data.hero = { ...(data.hero as Doc), media: null }
  data.meta = { ...(data.meta as Doc), image: null }
  data.layout = ((data.layout as Doc[]) ?? []).map((block) =>
    block.blockType === 'formBlock'
      ? { ...block, form: formIds.get(String(idOf(block.form))) }
      : block,
  )
  await payload.create({ collection: 'pages', data: data as never, context })
  console.log('imported page', page.slug)
}

for (const release of read('releases')) {
  const data = strip(release)
  data.coverArt = null
  await payload.create({ collection: 'releases', data: data as never, context })
  console.log('imported release', release.slug)
}

for (const slug of ['header', 'footer'] as const) {
  const doc: Doc = JSON.parse(fs.readFileSync(`content-backup/global-${slug}.json`, 'utf8'))
  await payload.updateGlobal({ slug, data: strip(doc) as never, context })
  console.log('imported global', slug)
}

// The e2e suite expects the QR alias /list -> /mailing-list, which lives in the database.
await payload.create({
  collection: 'redirects',
  data: { from: '/list', to: { type: 'custom', url: '/mailing-list' } },
  context,
})

console.log('Done.')
process.exit(0)
