/**
 * Value for the mailing-list sheet's Source column.
 *
 * Sign-up links can carry a short tag (e.g. /mailing-list?src=pdx-apr). Only
 * letters, digits and hyphens, 30 characters at most, are accepted; anything
 * else, or no tag at all, is recorded as "website".
 */
export const DEFAULT_MAILING_LIST_SOURCE = 'website'

const SOURCE_RE = /^[A-Za-z0-9-]{1,30}$/

export const mailingListSource = (src: unknown): string =>
  typeof src === 'string' && SOURCE_RE.test(src) ? src : DEFAULT_MAILING_LIST_SOURCE
