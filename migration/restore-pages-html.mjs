#!/usr/bin/env node
/**
 * Restore raw HTML content for `pages` collection from the legacy MySQL dump,
 * and fix the alankara slug.
 *
 * The original sanskritworld.sql contains rows like:
 *   INSERT INTO `pages` (`id`, `title`, `slug`, `description`, `dcreated`, `dmodified`) VALUES
 *     (11, 'Alankara', 'alankara', '<div class="entry">...102 list items...</div>', ...)
 *
 * The Payload migration converted `description` → Lexical `content` and stripped
 * all HTML structure. This script reads the SQL, extracts the original HTML,
 * and writes it to a new `htmlContent` field on each page.
 *
 * Usage:
 *   node migration/restore-pages-html.mjs \
 *     --uri "mongodb://127.0.0.1:27017/sanskritworld-next" \
 *     --sql "migration/sanskritworld.sql" \
 *     [--dry-run]
 */
import { MongoClient } from 'mongodb'
import fs from 'node:fs'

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
const SQL_PATH = args.sql || 'migration/sanskritworld.sql'
const DRY = !!args['dry-run']

if (!fs.existsSync(SQL_PATH)) {
  console.error(`SQL file not found: ${SQL_PATH}`)
  process.exit(1)
}

console.log(`SQL:  ${SQL_PATH}`)
console.log(`URI:  ${URI.replace(/:\/\/[^@]+@/, '://***@')}`)
console.log(`Dry:  ${DRY}`)
console.log('')

/**
 * Walk the SQL file and yield each `INSERT INTO pages ... VALUES (id, title, slug, description, dcreated, dmodified)` row.
 *
 * The dump uses MySQL escaping: \' for inner single quotes, \\ for backslash,
 * \n / \r literally written. We parse value tuples by tracking quote state.
 */
function* parsePagesInserts(sql) {
  // Find the position right after each `INSERT INTO `pages` ... VALUES`
  const headerRe = /INSERT INTO `pages`[^;]*?VALUES\s*/g
  let match
  while ((match = headerRe.exec(sql)) !== null) {
    let pos = match.index + match[0].length
    // Read tuples until we hit a `;`
    while (pos < sql.length && sql[pos] !== ';') {
      // skip whitespace, commas, newlines between tuples
      while (pos < sql.length && /[\s,]/.test(sql[pos])) pos++
      if (sql[pos] !== '(') break
      pos++ // consume (
      const fields = []
      let cur = ''
      let inStr = false
      let escaped = false
      while (pos < sql.length) {
        const ch = sql[pos]
        if (inStr) {
          if (escaped) {
            // Translate the escape
            if (ch === 'n') cur += '\n'
            else if (ch === 'r') cur += '\r'
            else if (ch === 't') cur += '\t'
            else if (ch === '\\') cur += '\\'
            else if (ch === "'") cur += "'"
            else if (ch === '"') cur += '"'
            else if (ch === '0') cur += '\0'
            else cur += ch
            escaped = false
            pos++
            continue
          }
          if (ch === '\\') { escaped = true; pos++; continue }
          if (ch === "'") { inStr = false; pos++; continue }
          cur += ch
          pos++
          continue
        }
        // not in string
        if (ch === "'") { inStr = true; pos++; continue }
        if (ch === ',') {
          fields.push(cur.trim())
          cur = ''
          pos++
          continue
        }
        if (ch === ')') {
          fields.push(cur.trim())
          pos++
          // Decode quoted strings: a quoted field came in via inStr handling, raw value here
          // Quoted strings already accumulated into cur as raw text without surrounding quotes.
          // Numeric/NULL stay as-is.
          if (fields.length >= 4) {
            const id = Number(fields[0])
            const title = fields[1]
            const slug = fields[2]
            const description = fields[3]
            yield { id, title, slug, description }
          }
          break
        }
        cur += ch
        pos++
      }
    }
    if (sql[pos] === ';') pos++
    headerRe.lastIndex = pos
  }
}

const sql = fs.readFileSync(SQL_PATH, 'utf8')
const rows = []
for (const r of parsePagesInserts(sql)) rows.push(r)

console.log(`Parsed ${rows.length} legacy pages rows.`)
for (const r of rows) {
  const len = (r.description || '').length
  console.log(`  id=${String(r.id).padEnd(4)} slug=${(r.slug || '').padEnd(30)} title=${(r.title || '').slice(0, 30).padEnd(30)} html=${len}b`)
}
console.log('')

if (DRY) {
  console.log('Dry run — no DB writes.')
  process.exit(0)
}

const client = new MongoClient(URI)
try {
  await client.connect()
  const db = client.db()
  const pages = db.collection('pages')

  // 1. Rename slug alankara-2 → alankara so /pages/alankara works
  const renameRes = await pages.updateOne(
    { slug: 'alankara-2' },
    { $set: { slug: 'alankara' } },
  )
  console.log(`Slug rename alankara-2 → alankara: matched=${renameRes.matchedCount} modified=${renameRes.modifiedCount}`)

  // 2. For each legacy row, find the corresponding page and write htmlContent
  let updated = 0
  let unmatched = 0
  for (const r of rows) {
    if (!r.description || !r.description.trim()) continue
    const trimmed = (r.slug || '').trim()
    if (!trimmed) continue
    // Match case-insensitively and try the hyphenated variant too — the
    // SQL→Mongo migration lowercased some slugs ("Home" → "home") but kept
    // others verbatim, including ones with embedded spaces.
    const slugCandidates = [trimmed, trimmed.replace(/\s+/g, '-'), trimmed.toLowerCase()]
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regexes = slugCandidates.map((s) => new RegExp('^' + escape(s) + '$', 'i'))
    const doc = await pages.findOne({ slug: { $in: regexes } })
    if (!doc) {
      unmatched++
      console.log(`  ! no page for legacy slug "${trimmed}"`)
      continue
    }
    const res = await pages.updateOne(
      { _id: doc._id },
      { $set: { htmlContent: r.description } },
    )
    if (res.modifiedCount > 0) updated++
  }

  console.log('')
  console.log(`Done. htmlContent set on ${updated} pages, ${unmatched} legacy rows had no matching page.`)
} catch (e) {
  console.error('Failed:', e)
  process.exit(2)
} finally {
  await client.close().catch(() => {})
}
