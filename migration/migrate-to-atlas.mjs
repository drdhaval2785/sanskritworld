#!/usr/bin/env node
/**
 * Copy every collection from a source MongoDB to a destination MongoDB.
 *
 * Usage:
 *   node migration/migrate-to-atlas.mjs \
 *     --src "mongodb://127.0.0.1:27017/sanskritworld-next" \
 *     --dst "mongodb+srv://USER:PASS@host/sanskritworld-next" \
 *     [--drop]    # drop each destination collection before copying
 *     [--dry-run] # print plan without writing
 *
 * Credentials are read from CLI flags only — do not hard-code them.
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

const SRC = args.src
const DST = args.dst
const DROP = !!args.drop
const DRY = !!args['dry-run']
const BATCH = 500

if (!SRC || !DST) {
  console.error('Missing --src or --dst. See header for usage.')
  process.exit(1)
}

function dbNameFromUri(uri) {
  const m = uri.match(/\/([^/?]+)(\?|$)/)
  return m ? m[1] : null
}

const srcDbName = dbNameFromUri(SRC)
const dstDbName = dbNameFromUri(DST)
if (!srcDbName || !dstDbName) {
  console.error('Both URIs must include a database name (e.g. ".../sanskritworld-next").')
  process.exit(1)
}

console.log(`Source:      ${SRC.replace(/:\/\/[^@]+@/, '://***@')}  (db: ${srcDbName})`)
console.log(`Destination: ${DST.replace(/:\/\/[^@]+@/, '://***@')}  (db: ${dstDbName})`)
console.log(`Drop existing destination collections: ${DROP}`)
console.log(`Dry run: ${DRY}`)
console.log('')

const srcClient = new MongoClient(SRC)
const dstClient = new MongoClient(DST, { serverSelectionTimeoutMS: 15000 })

try {
  await Promise.all([srcClient.connect(), dstClient.connect()])
  const srcDb = srcClient.db(srcDbName)
  const dstDb = dstClient.db(dstDbName)

  const collections = (await srcDb.listCollections({}, { nameOnly: true }).toArray())
    .map((c) => c.name)
    .filter((n) => !n.startsWith('system.'))
    .sort()

  console.log(`Found ${collections.length} collections on source.`)

  let totalCopied = 0
  for (const name of collections) {
    const srcCol = srcDb.collection(name)
    const dstCol = dstDb.collection(name)
    const srcCount = await srcCol.estimatedDocumentCount()

    if (DRY) {
      console.log(`[dry-run] ${name}: would copy ${srcCount} docs${DROP ? ' (after drop)' : ''}`)
      continue
    }

    if (DROP) {
      try {
        await dstCol.drop()
      } catch {
        // ignore — collection may not exist on destination
      }
    }

    let copied = 0
    if (srcCount > 0) {
      const cursor = srcCol.find({})
      let batch = []
      for await (const doc of cursor) {
        batch.push(doc)
        if (batch.length >= BATCH) {
          await dstCol.insertMany(batch, { ordered: false })
          copied += batch.length
          batch = []
        }
      }
      if (batch.length) {
        await dstCol.insertMany(batch, { ordered: false })
        copied += batch.length
      }
    }

    // copy non-default indexes
    const idx = await srcCol.indexes()
    const toCreate = idx.filter((i) => i.name !== '_id_')
    for (const i of toCreate) {
      const { v, ns, key, name: indexName, ...opts } = i
      try {
        await dstCol.createIndex(key, { ...opts, name: indexName })
      } catch (e) {
        console.warn(`  ! index ${indexName} on ${name} failed: ${e.message}`)
      }
    }

    totalCopied += copied
    console.log(`  ${name.padEnd(28)} ${String(copied).padStart(6)} docs  ${toCreate.length} idx`)
  }

  console.log('')
  console.log(`Done. Total docs copied: ${totalCopied}`)
} catch (e) {
  console.error('Migration failed:', e)
  process.exit(2)
} finally {
  await srcClient.close().catch(() => {})
  await dstClient.close().catch(() => {})
}
