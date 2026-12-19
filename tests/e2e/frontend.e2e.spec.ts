import { test, expect } from '@playwright/test'

const BASE = `http://localhost:${process.env.E2E_PORT || '3000'}`

test.describe('Frontend', () => {
  test('can go on homepage', async ({ page }) => {
    await page.goto(BASE)

    await expect(page).toHaveTitle(/Travis Ehrenstrom/)

    // On the home page the site name in the header is the h1.
    const heading = page.locator('h1').first()

    await expect(heading).toHaveText('Travis Ehrenstrom')
  })

  const pages: { path: string; h1: string | RegExp }[] = [
    { path: '/mailing-list', h1: 'Mailing list' },
    { path: '/about', h1: 'About' },
    { path: '/booking', h1: 'Booking' },
    { path: '/booking/solo', h1: 'Travis Ehrenstrom' },
    { path: '/booking/teb', h1: 'TEB' },
    { path: '/house-concerts', h1: 'House concerts' },
    { path: '/contact', h1: 'Contact' },
    { path: '/shows', h1: 'Shows' },
    { path: '/music', h1: 'Music' },
  ]

  for (const { path, h1 } of pages) {
    test(`renders ${path}`, async ({ page }) => {
      await page.goto(`${BASE}${path}`)
      await expect(page.locator('h1').first()).toHaveText(h1)
    })
  }

  test('/list redirects to /mailing-list (QR alias)', async ({ page }) => {
    await page.goto(`${BASE}/list`)
    await expect(page).toHaveURL(`${BASE}/mailing-list`)
    await expect(page.locator('h1').first()).toHaveText('Mailing list')
  })

  test('/store redirects to the online store', async ({ request }) => {
    const response = await request.get(`${BASE}/store`, { maxRedirects: 0 })
    expect(response.status()).toBe(307)
    expect(response.headers()['location']).toMatch(
      /^https:\/\/tehrenstrom-shop\.fourthwall\.com\/?$/,
    )
  })

  test('flat press-kit slugs redirect to nested paths', async ({ page }) => {
    await page.goto(`${BASE}/booking-solo`)
    await expect(page).toHaveURL(`${BASE}/booking/solo`)
  })

  test('home shows the shows list and the mailing list form', async ({ page }) => {
    await page.goto(BASE)
    await expect(page.getByRole('heading', { name: 'Shows' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Mailing list' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Join' })).toBeVisible()
  })

  test('header nav is the four plain links, Store and Mailing list', async ({ page }) => {
    await page.goto(BASE)
    await expect(page.locator('header nav a')).toHaveText([
      'Shows',
      'Music',
      'About',
      'Contact',
      'Store',
      'Mailing list',
    ])
    await expect(page.getByRole('link', { name: 'Store' })).toHaveAttribute(
      'href',
      'https://tehrenstrom-shop.fourthwall.com',
    )
  })
})
