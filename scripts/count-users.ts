/**
 * Read-only: prints how many documents the `users` collection holds, and nothing else
 * (no names, no emails). Zero means /admin offers "create first user" to anyone.
 *
 *   pnpm exec tsx scripts/count-users.ts
 *
 * Exits 1 when there are no users, so a workflow step that runs it fails visibly.
 */
import 'dotenv/config'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config: configPromise })
const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
console.log(`users: ${totalDocs}`)
await payload.destroy()
process.exit(totalDocs > 0 ? 0 : 1)
