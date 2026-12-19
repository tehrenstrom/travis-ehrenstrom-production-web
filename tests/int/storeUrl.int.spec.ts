import { describe, expect, it } from 'vitest'

import { DEFAULT_STORE_URL, parseStoreUrl } from '@/utilities/storeUrl'

describe('store address', () => {
  it('is off when unset or blank', () => {
    expect(parseStoreUrl(undefined)).toBeNull()
    expect(parseStoreUrl('')).toBeNull()
    expect(parseStoreUrl('   ')).toBeNull()
  })

  it('takes an https address', () => {
    expect(parseStoreUrl(' https://tehrenstrom-shop.fourthwall.com ')).toBe(
      'https://tehrenstrom-shop.fourthwall.com/',
    )
  })

  it('ignores anything that is not an https address', () => {
    expect(parseStoreUrl('tehrenstrom-shop.fourthwall.com')).toBeNull()
    expect(parseStoreUrl('http://tehrenstrom-shop.fourthwall.com')).toBeNull()
    expect(parseStoreUrl('javascript:alert(1)')).toBeNull()
  })

  it('defaults to the Fourthwall shop', () => {
    expect(parseStoreUrl(DEFAULT_STORE_URL)).toBe('https://tehrenstrom-shop.fourthwall.com/')
  })
})
