#!/usr/bin/env node
/**
 * Import legacy page content from the PHP site's `public/assets/pages/*.txt`
 * files. The legacy controller (PagesController::detailAction) read each
 * page's body straight from disk — the DB only held id/title/short-desc.
 *
 * Behavior:
 *   - For each .txt file, derive slug = filename (sans .txt), and title
 *     = humanized slug.
 *   - If a Pages doc with that slug exists, set its `htmlContent` to the
 *     file contents (does not overwrite title).
 *   - If no doc exists, insert a new one with sensible defaults.
 *
 * Usage:
 *   node migration/import-pages-from-txt.mjs \
 *     --uri "mongodb://127.0.0.1:27017/sanskritworld-next" \
 *     --dir "D:/p9-dev/sanskritworld.in/public/assets/pages" \
 *     [--dry-run]
 */
import { MongoClient } from 'mongodb'
import fs from 'node:fs'
import path from 'node:path'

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
const DIR = args.dir || 'D:/p9-dev/sanskritworld.in/public/assets/pages'
const DRY = !!args['dry-run']

if (!fs.existsSync(DIR)) {
  console.error(`Pages dir not found: ${DIR}`)
  process.exit(1)
}

console.log(`URI:  ${URI.replace(/:\/\/[^@]+@/, '://***@')}`)
console.log(`Dir:  ${DIR}`)
console.log(`Dry:  ${DRY}`)
console.log('')

function humanize(slug) {
  return slug
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

// Skip Lorem ipsum placeholder pages (page1.txt … page9.txt)
const SKIP_RE = /^page\d+\.txt$/i

const files = fs
  .readdirSync(DIR)
  .filter((f) => f.toLowerCase().endsWith('.txt'))
  .filter((f) => !SKIP_RE.test(f))
  .sort()

console.log(`Found ${files.length} .txt files.`)

const client = new MongoClient(URI)
try {
  await client.connect()
  const db = client.db()
  const pages = db.collection('pages')

  let inserted = 0
  let updated = 0
  let skipped = 0

  for (const file of files) {
    const slug = path.basename(file, '.txt') // keep original casing/spaces
    const filePath = path.join(DIR, file)
    const html = fs.readFileSync(filePath, 'utf8')
    if (!html.trim()) {
      skipped++
      console.log(`  - ${file} → empty, skipped`)
      continue
    }

    // Match slug case-insensitively (legacy "Home" → DB "home", etc.)
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const slugRegex = new RegExp('^' + escape(slug) + '$', 'i')
    const existing = await pages.findOne({ slug: slugRegex })

    if (DRY) {
      console.log(`  ${existing ? 'UPDATE' : 'INSERT'} ${slug.padEnd(40)} ${html.length}b`)
      continue
    }

    if (existing) {
      const res = await pages.updateOne(
        { _id: existing._id },
        { $set: { htmlContent: html } },
      )
      if (res.modifiedCount > 0) {
        updated++
        console.log(`  UPDATE ${slug.padEnd(40)} ${html.length}b`)
      }
    } else {
      const now = new Date()
      const doc = {
        title: humanize(slug),
        slug,
        type: 'page',
        htmlContent: html,
        active: true,
        createdAt: now,
        updatedAt: now,
      }
      await pages.insertOne(doc)
      inserted++
      console.log(`  INSERT ${slug.padEnd(40)} ${html.length}b`)
    }
  }

  console.log('')
  console.log(`Done. inserted=${inserted} updated=${updated} skipped=${skipped}`)
} catch (e) {
  console.error('Failed:', e)
  process.exit(2)
} finally {
  await client.close().catch(() => {})
}
