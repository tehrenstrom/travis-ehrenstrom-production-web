import type { Metadata } from 'next'

import React from 'react'

import PageClient from '../posts/page.client'
import { generateMeta } from '@/utilities/generateMeta'

/**
 * Privacy policy for social-mcp, Travis's private audience-reporting tool.
 * Lives in code (not the Pages collection) so the URL given to Google's
 * OAuth consent screen can't be broken by a CMS edit.
 */

export const dynamic = 'force-static'

const CONTACT_EMAIL = 'travisehrenstrom@gmail.com'

export default function PrivacyPage() {
  return (
    <div className="pt-24 pb-24">
      <PageClient />
      <div className="container">
        <div className="max-w-3xl">
          <p className="mb-4 font-mono text-label uppercase text-primary">Privacy</p>
          <h1 className="font-display font-extrabold tracking-display text-display-lg md:text-display-xl">
            Privacy policy for social-mcp
          </h1>
          <div className="mt-8 space-y-4 text-lg text-muted-foreground">
            <p>
              social-mcp is a private tool used only by Travis Ehrenstrom. It reads his own YouTube
              channel statistics and the TEB Mailing List Google Sheet, read-only, to report
              audience numbers to him. It doesn&apos;t post, change or delete anything. It
              doesn&apos;t sell or share any data, and mailing-list contact details stay private.
            </p>
            <p>
              Questions:{' '}
              <a className="text-primary underline" href={`mailto:${CONTACT_EMAIL}`}>
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  return generateMeta({
    doc: {
      title: 'Privacy policy for social-mcp',
    },
    fallbackDescription:
      'Privacy policy for social-mcp, a private read-only tool used by Travis Ehrenstrom.',
    path: '/privacy',
  })
}
