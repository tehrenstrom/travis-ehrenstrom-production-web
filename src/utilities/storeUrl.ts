/**
 * The online store (Fourthwall). The header's Store link points here, and /store
 * redirects here (see redirects.js).
 *
 * NEXT_PUBLIC_STORE_URL overrides the address. Set it to an empty string to turn off
 * both the link and the redirect. It is read at build time, so a change needs a
 * redeploy. Unset, the default below is used and no Vercel setting is needed.
 *
 * redirects.js imports this file from next.config.js, where Node loads it by stripping
 * the types. Keep it free of imports and of TypeScript-only syntax such as enums.
 */
export const DEFAULT_STORE_URL = 'https://tehrenstrom-shop.fourthwall.com'

export const storeUrlFrom = (value: string | undefined): string =>
  value === undefined ? DEFAULT_STORE_URL : value.trim()

// Written out in full so Next can inline it into the browser bundle.
export const STORE_URL: string = storeUrlFrom(process.env.NEXT_PUBLIC_STORE_URL)
