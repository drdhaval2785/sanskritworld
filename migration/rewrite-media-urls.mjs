#!/usr/bin/env node
/**
 * Rewrite each `media` doc's url field from `/api/media/file/<filename>` to
 * `/media/<filename>` so they're served as static assets from `public/media/`
 * instead of going through Payload's API route.
 *
 * Required because Vercel functions can't include the 307 MB media folder
 * (250 MB function bundle cap) — but `public/` is uploaded as static CDN
 * assets with no per-file size limit.
 *
 * Usage:
 *   node migration/rewrite-media-urls.mjs --uri "<mongo uri>" [--dry-run]
 */
import { MongoClient } from 'mongodb'

const args = Object.fromEntries(
  process.argv.slice(2).flatMap((a, i, arr) => {
    if (!a.startsWith('--')) return []
    const key = a.slice(2)
    const next = arr[i + 1]
    if (next && !next.startsWith('--')) return [[key, next]]
    return [[key, true]]
  }),
)

const URI = args.uri || 'mongodb://127.0.0.1:27017/sanskritworld-next'
const DRY = !!args['dry-run']

console.log(`URI: ${URI.replace(/:\/\/[^@]+@/, '://***@')}`)
console.log(`Dry: ${DRY}`)

const client = new MongoClient(URI)
try {
  await client.connect()
  const media = client.db().collection('media')

  // Match docs whose url begins with /api/media/file/ (or any /api/<slug>/file/)
  const filter = { url: { $regex: '^/api/[^/]+/file/' } }
  const total = await media.countDocuments(filter)
  console.log(`Docs needing url rewrite: ${total}`)

  if (DRY || total === 0) {
    process.exit(0)
  }

  // Sample one to show the change
  const sample = await media.findOne(filter)
  console.log(`  before: ${sample.url}`)
  console.log(`  after:  ${sample.url.replace(/^\/api\/[^/]+\/file\//, '/media/')}`)

  // Pull cursor and rewrite each — atomic $set with computed value isn't trivial,
  // so iterate.
  const cursor = media.find(filter)
  let count = 0
  for await (const doc of cursor) {
    const newUrl = doc.url.replace(/^\/api\/[^/]+\/file\//, '/media/')
    await media.updateOne({ _id: doc._id }, { $set: { url: newUrl } })
    count++
    if (count % 100 === 0) console.log(`  rewrote ${count}/${total}`)
  }
  console.log(`Done. Rewrote ${count} media url fields.`)
} catch (e) {
  console.error('Failed:', e)
  process.exit(2)
} finally {
  await client.close().catch(() => {})
}
