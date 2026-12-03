import type { Config } from 'src/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'

type Global = keyof Config['globals']

async function getGlobal(slug: Global, depth = 0) {
  const payload = await getPayload({ config: configPromise })

  const global = await payload.findGlobal({
    slug,
    depth,
  })

  return global
}

/**
 * Bump when globals are changed outside the admin (e.g. by a script in scripts/),
 * where the revalidateTag hooks can't run. The Data Cache survives deploys, so a
 * new key is what makes the next deploy read fresh data.
 */
const CACHE_VERSION = '2'

/**
 * Returns a unstable_cache function mapped with the cache tag for the slug
 */
export const getCachedGlobal = (slug: Global, depth = 0) =>
  unstable_cache(async () => getGlobal(slug, depth), [slug, CACHE_VERSION], {
    tags: [`global_${slug}`],
  })
