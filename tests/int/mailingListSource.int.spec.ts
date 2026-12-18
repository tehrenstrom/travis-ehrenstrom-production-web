import { describe, expect, it } from 'vitest'

import { mailingListSource } from '@/utilities/mailingListSource'

describe('mailing list: source tag', () => {
  it('uses a short tag of letters, digits and hyphens', () => {
    expect(mailingListSource('pdx-apr')).toBe('pdx-apr')
    expect(mailingListSource('Belfry2027')).toBe('Belfry2027')
    expect(mailingListSource('a'.repeat(30))).toBe('a'.repeat(30))
  })

  it('falls back to "website" when there is no tag', () => {
    expect(mailingListSource(undefined)).toBe('website')
    expect(mailingListSource(null)).toBe('website')
    expect(mailingListSource('')).toBe('website')
  })

  it('falls back to "website" for anything else', () => {
    expect(mailingListSource('a'.repeat(31))).toBe('website')
    expect(mailingListSource('pdx apr')).toBe('website')
    expect(mailingListSource('pdx_apr')).toBe('website')
    expect(mailingListSource('=HYPERLINK("x")')).toBe('website')
    expect(mailingListSource('pdx-apr\n')).toBe('website')
    expect(mailingListSource(['pdx-apr'])).toBe('website')
    expect(mailingListSource(42)).toBe('website')
  })
})
