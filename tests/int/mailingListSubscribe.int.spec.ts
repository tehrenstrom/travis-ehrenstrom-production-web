// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/(frontend)/mailing-list/subscribe/route'

// The sign-up route with the Google Sheets webhook mocked: nothing leaves the
// test. The Apps Script writes the payload's `source` into the Source column.

const WEBHOOK_URL = 'https://sheet-webhook.test/exec'

const signUp = (body: Record<string, unknown>) =>
  POST(
    new Request('http://localhost/mailing-list/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  )

describe('mailing list: sign-up route', () => {
  const webhook = vi.fn()

  // What the route sent to the sheet webhook on its last call.
  const sentToSheet = () => {
    const [url, init] = webhook.mock.calls.at(-1) as [string, RequestInit]
    expect(url).toBe(WEBHOOK_URL)
    return JSON.parse(init.body as string) as Record<string, unknown>
  }

  beforeEach(() => {
    vi.stubEnv('GOOGLE_SHEETS_WEBHOOK_URL', WEBHOOK_URL)
    webhook.mockImplementation(async () => Response.json({ ok: true }))
    vi.stubGlobal('fetch', webhook)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    webhook.mockReset()
  })

  it('writes the src tag to the sheet as the source', async () => {
    const response = await signUp({
      email: 'fan@example.com',
      location: 'Portland',
      src: 'pdx-apr',
    })

    expect(response.status).toBe(200)
    expect(sentToSheet()).toMatchObject({
      email: 'fan@example.com',
      location: 'Portland',
      source: 'pdx-apr',
    })
  })

  it('writes "website" when there is no tag', async () => {
    await signUp({ email: 'fan@example.com' })

    expect(sentToSheet().source).toBe('website')
  })

  it('writes "website" when the tag is not a short run of letters, digits and hyphens', async () => {
    for (const src of ['x'.repeat(31), 'pdx apr', '=HYPERLINK("http://x")', 42, ['pdx-apr']]) {
      await signUp({ email: 'fan@example.com', src })

      expect(sentToSheet().source).toBe('website')
    }
  })

  it('does not call the sheet for an invalid email', async () => {
    const response = await signUp({ email: 'not-an-email', src: 'pdx-apr' })

    expect(response.status).toBe(400)
    expect(webhook).not.toHaveBeenCalled()
  })
})
