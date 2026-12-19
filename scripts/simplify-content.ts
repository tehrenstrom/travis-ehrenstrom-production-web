/**
 * Rewrites the site's page copy for the minimal redesign: short, plain, first person
 * on the personal pages, third person in the press kits (bookers paste those bios).
 * No new facts: everything here is condensed from the copy it replaces.
 *
 * Touches: pages home, about, contact, booking, booking-solo, booking-teb,
 * house-concerts, mailing-list; the header nav; the Contact and House Concert forms'
 * button label and thank-you message. Leaves everything else (shows, releases, media,
 * store, posts) alone. Reuses each page's existing form, hero photo and SEO image.
 *
 *   pnpm simplify:content           dry run: prints what would change, writes nothing
 *   pnpm simplify:content --apply   saves a snapshot to tmp/, then writes
 *   --only contact,booking          rewrite just these pages; forms and nav untouched
 *
 * Revalidation hooks can't run outside Next, so run this BEFORE deploying the
 * redesign; the deploy's build then renders the new copy.
 */
import 'dotenv/config'

import configPromise from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'

import type { Form, Page } from '../src/payload-types'

const APPLY = process.argv.includes('--apply')
const onlyArg = process.argv[process.argv.indexOf('--only') + 1]
const ONLY = process.argv.includes('--only') ? (onlyArg ?? '').split(',').filter(Boolean) : null
const EMAIL = 'travisehrenstrom@gmail.com'

// ---------------------------------------------------------------------------
// Lexical builders. A paragraph is a list of parts: plain text, italic text
// ({ i }) for record titles, or a link ({ a, href }).
// ---------------------------------------------------------------------------

type Part = string | { i: string } | { a: string; href: string }

const text = (value: string, format = 0) => ({
  type: 'text',
  detail: 0,
  format,
  mode: 'normal',
  style: '',
  text: value,
  version: 1,
})

const inline = (part: Part) => {
  if (typeof part === 'string') return text(part)
  if ('i' in part) return text(part.i, 2)
  return {
    type: 'link',
    children: [text(part.a)],
    direction: 'ltr',
    fields: { linkType: 'custom', newTab: false, url: part.href },
    format: '',
    indent: 0,
    version: 3,
  }
}

const p = (...parts: Part[]) => ({
  type: 'paragraph',
  children: parts.map(inline),
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
})

const h1 = (value: string) => ({
  type: 'heading',
  children: [text(value)],
  direction: 'ltr',
  format: '',
  indent: 0,
  tag: 'h1',
  version: 1,
})

const doc = (...children: Array<ReturnType<typeof p> | ReturnType<typeof h1>>) => ({
  root: { type: 'root', children, direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 },
})

const hero = (richText: ReturnType<typeof doc>, media?: Page['hero']['media']): Page['hero'] => ({
  type: 'lowImpact',
  kicker: null,
  note: null,
  links: [],
  media: media ?? null,
  richText,
})

const content = (...paragraphs: ReturnType<typeof p>[]) => ({
  blockType: 'content' as const,
  columns: [{ size: 'full' as const, enableLink: false, richText: doc(...paragraphs) }],
})

const formBlock = (form: Form | string | null | undefined) => {
  if (!form) throw new Error('Expected the page to already have a form block to reuse')
  return { blockType: 'formBlock' as const, form, enableIntro: false }
}

const LICENSING = p(
  'Looking for music to license? Every song is one-stop: master and publishing cleared with one signature.',
)

// ---------------------------------------------------------------------------
// The new copy, per page slug. `current` is the page as it is now, so the
// rewrite can carry over its form, hero photo and SEO image.
// ---------------------------------------------------------------------------

type Rewrite = (current: Page) => Pick<Page, 'title' | 'hero' | 'layout'> & {
  meta: { title: string; description: string }
}

type Block = Page['layout'][number]
const findBlock = <T extends Block['blockType']>(page: Page, type: T) =>
  page.layout?.find((block): block is Extract<Block, { blockType: T }> => block.blockType === type)

const existingForm = (page: Page) => findBlock(page, 'formBlock')?.form
const existingFacts = (page: Page) => findBlock(page, 'fastFacts')

const REWRITES: Record<string, Rewrite> = {
  home: (current) => ({
    title: 'Home',
    hero: hero(
      doc(p("I'm a songwriter in Bend, Oregon. I play on my own and with my band, TEB.")),
      current.hero?.media,
    ),
    layout: [
      {
        blockType: 'showsPreview',
        heading: 'Shows',
        introContent: null,
        project: 'all',
        limit: 4,
        includePast: false,
        ctaLink: { type: 'custom', url: '/shows', label: 'All shows' },
      },
      {
        blockType: 'captureForm',
        heading: 'Mailing list',
        intro: "I send an email when there's a new show or new music.",
        placement: 'home',
        background: 'plain',
      },
    ],
    meta: {
      title: 'Travis Ehrenstrom',
      description:
        'Travis Ehrenstrom is a songwriter in Bend, Oregon, who plays on his own and with his band, TEB. Shows, records, and booking.',
    },
  }),

  about: () => ({
    title: 'About',
    hero: hero(doc(h1('About'))),
    layout: [
      content(
        p(
          'I grew up in Sisters, Oregon, and started playing guitar at fourteen. Before I finished high school I was opening for the Blind Boys of Alabama at Les Schwab Amphitheater.',
        ),
        p(
          "After that I toured the country, solo and as a multi-instrumentalist, and spent a stretch in Seattle playing in Noah Gundersen's band, The Courage. I shared stages with Josh Ritter, The Head and the Heart, and Portugal. The Man. My 2013 record, ",
          { i: 'Remain A Mystery' },
          ", was one of Central Oregon's top releases that year.",
        ),
        p(
          'In 2017 I came home to Bend and started TEB with friends: Patrick Pearsall on bass, Conner Bennett on guitar, Patrick Ondrozeck on keys, and Kyle Pickard on drums. We made ',
          { i: 'Something on the Surface' },
          ' (2018), ',
          { i: 'Hollinshead' },
          ' (2023), and ',
          { i: 'Lady Luck' },
          ' (2024), which we recorded live in a living room. We play around the Northwest, including Sisters Folk Festival, 4 Peaks, and Cascade Equinox.',
        ),
      ),
    ],
    meta: {
      title: 'About',
      description:
        'Travis Ehrenstrom grew up in Sisters, Oregon, and plays solo and with his Bend band, TEB.',
    },
  }),

  contact: (current) => ({
    title: 'Contact',
    hero: hero(doc(h1('Contact'))),
    layout: [
      content(
        p('Email me at ', { a: EMAIL, href: `mailto:${EMAIL}` }, ', or use the form below.'),
        p(
          'For booking, here are the press kits for ',
          { a: 'solo shows', href: '/booking/solo' },
          ' and ',
          { a: 'TEB', href: '/booking/teb' },
          '.',
        ),
        p("If you'd like to host a house concert, ", { a: 'start here', href: '/house-concerts' }, '.'),
      ),
      formBlock(existingForm(current)),
    ],
    meta: {
      title: 'Contact',
      description: 'Get in touch with Travis Ehrenstrom about booking, press, or anything else.',
    },
  }),

  booking: () => ({
    title: 'Booking',
    hero: hero(doc(h1('Booking'))),
    layout: [
      content(
        p('For booking and press, email ', { a: EMAIL, href: `mailto:${EMAIL}` }, '.'),
        p(
          'There are press kits for ',
          { a: 'solo shows', href: '/booking/solo' },
          ' and for ',
          { a: 'TEB', href: '/booking/teb' },
          '.',
        ),
        LICENSING,
      ),
    ],
    meta: {
      title: 'Booking',
      description: 'Booking and press for Travis Ehrenstrom, solo and with TEB.',
    },
  }),

  'booking-solo': (current) => ({
    title: 'Solo press kit',
    hero: hero(doc(h1('Travis Ehrenstrom'), p('Press kit for solo shows'))),
    layout: [
      content(
        p(
          'Travis Ehrenstrom is a singer-songwriter from Sisters, Oregon, who has written songs about connection and nature for two decades. He learned at folk festivals and from players like Kelly Joe Phelps, Meg Hutchinson, and Willy Porter, and grew up on John Prine, Jackson Browne, Joni Mitchell, and Bob Dylan.',
        ),
        p(
          'Solo, it is his tenor voice and a guitar, in rooms quiet enough to hear the words. He has played house concerts, Sisters Folk Festival, 4 Peaks, and Cascade Equinox. In 2022 he opened for David Ramirez at The Belfry in Sisters. His song "Arrival" earned an honorable mention in the 2026 Telluride Troubadour contest.',
        ),
        p(
          'Private events. I play a few private events a year: house concerts, wedding ceremonies and receptions, company gatherings. Send the date, the place and what you have in mind through the ',
          { a: 'contact page', href: '/contact' },
          " and I'll write back.",
        ),
      ),
      {
        blockType: 'fastFacts',
        heading: 'Details',
        facts: [
          { label: 'Format', value: 'Solo acoustic, guitar and voice. Duo on request.' },
          { label: 'Genre', value: 'Folk, Americana' },
          { label: 'Based in', value: 'Bend, Oregon' },
          { label: 'Rooms', value: 'Listening rooms, theatres, house concerts, festival side stages' },
          {
            label: 'Listen',
            links: [
              { label: 'Spotify', url: 'https://open.spotify.com/artist/4cNI32lE8kJmcc1c0ofuhx' },
              { label: 'Bandcamp', url: 'https://travisehrenstrom.bandcamp.com' },
            ],
          },
          {
            label: 'Video',
            links: [
              { label: 'Nothing To It (Live)', url: 'https://www.youtube.com/watch?v=rGZGFFtIvUA' },
            ],
          },
          { label: 'Stage', value: 'One DI for acoustic guitar, one XLR for a vocal mic.' },
        ],
        downloads: existingFacts(current)?.downloads ?? [],
        contactEmail: EMAIL,
      },
    ],
    meta: {
      title: 'Solo press kit',
      description:
        'Press kit for Travis Ehrenstrom, singer-songwriter from Sisters, Oregon: solo acoustic shows for listening rooms, theatres, house concerts and festivals.',
    },
  }),

  'booking-teb': (current) => ({
    title: 'TEB press kit',
    hero: hero(doc(h1('TEB'), p('Press kit for the band'))),
    layout: [
      content(
        p(
          'TEB is a five-piece band from Bend, Oregon. Travis Ehrenstrom writes the songs, rooted in folk, and the band stretches them out with funk and jam-rock, a little differently every night.',
        ),
        p(
          'The lineup is Travis Ehrenstrom (vocals, guitar), Patrick Pearsall (bass, vocals), Conner Bennett (lead guitar), Patrick Ondrozeck (keys), and Kyle Pickard (drums).',
        ),
        p(
          "The band started out playing breweries around Central Oregon and has since played Sisters Folk Festival, 4 Peaks, Cascade Equinox, Bend's Fall Festival, and Cruxapalooza. Records include ",
          { i: 'Something on the Surface' },
          ' (2018), ',
          { i: 'Hollinshead' },
          ' (2023), and ',
          { i: 'Lady Luck' },
          ' (2024), recorded live in a living room.',
        ),
      ),
      {
        blockType: 'fastFacts',
        heading: 'Details',
        facts: [
          { label: 'Format', value: 'Five-piece: vocals and guitar, lead guitar, bass, keys, drums' },
          { label: 'Genre', value: 'Americana, jam-rock, funk' },
          { label: 'Based in', value: 'Bend, Oregon' },
          { label: 'Rooms', value: 'Festivals, breweries, clubs, theatres, after-parties' },
        ],
        downloads: existingFacts(current)?.downloads ?? [],
        contactEmail: EMAIL,
      },
    ],
    meta: {
      title: 'TEB press kit',
      description:
        'Press kit for TEB, a five-piece band from Bend, Oregon, led by songwriter Travis Ehrenstrom.',
    },
  }),

  'house-concerts': (current) => ({
    title: 'House concerts',
    hero: hero(doc(h1('House concerts'))),
    layout: [
      content(
        p(
          'Some of my favorite shows have been in living rooms and backyards: twenty or thirty people, no stage, often no PA.',
        ),
        p(
          'You provide the space and invite your friends and neighbors. I bring the songs, and we work out the rest together.',
        ),
        p(
          "I'm glad to play anywhere in Oregon or the Northwest. Tell me where you are and what you have in mind.",
        ),
      ),
      formBlock(existingForm(current)),
    ],
    meta: {
      title: 'House concerts',
      description: 'Host a Travis Ehrenstrom house concert in Oregon or the Northwest.',
    },
  }),

  'mailing-list': () => ({
    title: 'Mailing list',
    hero: hero(doc(h1('Mailing list'))),
    layout: [
      content(
        p("Thanks for coming out. Leave your email and I'll let you know when I'm playing next."),
      ),
      {
        blockType: 'captureForm',
        heading: '',
        intro: '',
        // Keep: GTM reports signups from the QR landing page under this placement.
        placement: 'list_page',
        background: 'plain',
      },
    ],
    meta: {
      title: 'Mailing list',
      description: 'Get an email when Travis Ehrenstrom has a new show or new music.',
    },
  }),
}

const NAV = [
  { label: 'Shows', url: '/shows' },
  { label: 'Music', url: '/music' },
  { label: 'About', url: '/about' },
  { label: 'Contact', url: '/contact' },
]

// Forms are matched by title; only the button label and thank-you message change.
const FORMS: Record<string, { submitButtonLabel: string; confirmation: string }> = {
  'Contact Form': { submitButtonLabel: 'Send', confirmation: "Thanks. I'll get back to you soon." },
  'House Concert Inquiry': {
    submitButtonLabel: 'Send',
    confirmation: "Thanks. I'll be in touch soon.",
  },
}

// ---------------------------------------------------------------------------

const plain = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: string; children?: unknown[]; root?: unknown; type?: string }
  if (n.root) return plain(n.root)
  if (typeof n.text === 'string') return n.text
  const inner = (n.children ?? []).map(plain).join('')
  return n.type === 'paragraph' || n.type === 'heading' ? `${inner}\n` : inner
}

const describeLayout = (layout: Page['layout'] | undefined) =>
  (layout ?? [])
    .map((block) => {
      if (block.blockType === 'content')
        return block.columns?.map((c) => plain(c.richText)).join('') ?? ''
      return `[${block.blockType}]\n`
    })
    .join('')

const run = async () => {
  const payload = await getPayload({ config: configPromise })
  console.log(APPLY ? 'Applying content rewrite.\n' : 'Dry run (pass --apply to write).\n')

  try {
    const unknown = (ONLY ?? []).filter((slug) => !(slug in REWRITES))
    if (ONLY && (ONLY.length === 0 || unknown.length)) {
      throw new Error(`--only takes page slugs from: ${Object.keys(REWRITES).join(', ')}`)
    }
    const slugs = ONLY ?? Object.keys(REWRITES)
    const { docs: pages } = await payload.find({
      collection: 'pages',
      where: { slug: { in: slugs } },
      depth: 0,
      limit: 100,
      pagination: false,
      overrideAccess: true,
    })
    // --only rewrites pages and nothing else.
    const forms: Form[] = ONLY
      ? []
      : (
          await payload.find({
            collection: 'forms',
            where: { title: { in: Object.keys(FORMS) } },
            depth: 0,
            limit: 100,
            pagination: false,
            overrideAccess: true,
          })
        ).docs
    const header = await payload.findGlobal({ slug: 'header', depth: 0, overrideAccess: true })

    const missing = slugs.filter((slug) => !pages.some((page) => page.slug === slug))
    if (missing.length) console.warn(`Skipping pages not found: ${missing.join(', ')}\n`)

    const updates = pages.map((page) => ({ page, next: REWRITES[page.slug as string]!(page) }))

    for (const { page, next } of updates) {
      console.log(`=== /${page.slug}`)
      console.log(`--- now\n${plain(page.hero?.richText)}${describeLayout(page.layout)}`)
      console.log(`--- new\n${plain(next.hero.richText)}${describeLayout(next.layout)}`)
    }
    if (!ONLY) {
      console.log(`=== header nav`)
      console.log(`now: ${(header.navItems ?? []).map((item) => item.link.label).join(', ')}`)
      console.log(`new: ${NAV.map((item) => item.label).join(', ')}\n`)
      console.log(`=== forms: ${forms.map((form) => form.title).join(', ')}\n`)
    }

    if (!APPLY) return

    const snapshotDir = path.resolve('tmp')
    fs.mkdirSync(snapshotDir, { recursive: true })
    const snapshotPath = path.join(
      snapshotDir,
      `simplify-content-snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}.json`,
    )
    fs.writeFileSync(snapshotPath, JSON.stringify({ pages, forms, header }, null, 2))
    console.log(`Snapshot of current content: ${snapshotPath}\n`)

    for (const { page, next } of updates) {
      await payload.update({
        collection: 'pages',
        id: page.id,
        overrideAccess: true,
        context: { disableRevalidate: true },
        data: {
          title: next.title,
          hero: next.hero,
          layout: next.layout,
          meta: { ...page.meta, ...next.meta },
          _status: 'published',
        },
      })
      console.log(`updated /${page.slug}`)
    }

    for (const form of forms) {
      const change = FORMS[form.title]!
      await payload.update({
        collection: 'forms',
        id: form.id,
        overrideAccess: true,
        data: {
          submitButtonLabel: change.submitButtonLabel,
          confirmationMessage: doc(p(change.confirmation)),
        },
      })
      console.log(`updated form "${form.title}"`)
    }

    if (!ONLY) {
      await payload.updateGlobal({
        slug: 'header',
        overrideAccess: true,
        context: { disableRevalidate: true },
        data: { navItems: NAV.map((link) => ({ link: { type: 'custom' as const, ...link } })) },
      })
      console.log('updated header nav')
    }
    console.log('\nDone. Deploy the redesign next so the build renders the new copy.')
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
