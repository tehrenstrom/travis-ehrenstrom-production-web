import { describe, expect, it } from 'vitest'

import { DEFAULT_STORE_URL, storeUrlFrom } from '@/utilities/storeUrl'

describe('store url', () => {
  it('defaults to the Fourthwall shop when NEXT_PUBLIC_STORE_URL is unset', () => {
    expect(DEFAULT_STORE_URL).toBe('https://tehrenstrom-shop.fourthwall.com')
    expect(storeUrlFrom(undefined)).toBe(DEFAULT_STORE_URL)
  })

  it('uses NEXT_PUBLIC_STORE_URL when it is set', () => {
    expect(storeUrlFrom('https://shop.example.com')).toBe('https://shop.example.com')
    expect(storeUrlFrom(' https://shop.example.com\n')).toBe('https://shop.example.com')
  })

  it('is off (empty) when NEXT_PUBLIC_STORE_URL is an empty string', () => {
    expect(storeUrlFrom('')).toBe('')
    expect(storeUrlFrom('  ')).toBe('')
  })
})
