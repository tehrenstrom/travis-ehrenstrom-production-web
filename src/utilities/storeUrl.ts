/**
 * The store lives off-site, on Fourthwall. tebmusic.com/store redirects there
 * (see redirects.js) and the header shows a Store link.
 *
 * NEXT_PUBLIC_STORE_URL overrides the address. Set it to an empty string to
 * turn the Store link and the /store redirect off.
 */
export const DEFAULT_STORE_URL = 'https://tehrenstrom-shop.fourthwall.com'

export const parseStoreUrl = (value: string | undefined | null): string | null => {
  const trimmed = value?.trim()
  if (!trimmed) return null
  try {
    const url = new URL(trimmed)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export const STORE_URL = parseStoreUrl(process.env.NEXT_PUBLIC_STORE_URL ?? DEFAULT_STORE_URL)
