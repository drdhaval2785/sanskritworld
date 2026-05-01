import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const { getPayload } = await import('payload')
const mysql = (await import('mysql2/promise')).default
const config = (await import('../src/payload.config')).default

const MYSQL = {
  host: '127.0.0.1',
  user: 'root',
  password: '',
  database: 'sanskritworld',
  charset: 'utf8mb4',
}

const stripTags = (html: string | null | undefined): string => {
  if (!html) return ''
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
}

const toRichText = (html: string | null | undefined) => {
  const text = stripTags(html)
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: text
        ? [
            {
              type: 'paragraph',
              format: '' as const,
              indent: 0,
              version: 1,
              direction: 'ltr' as const,
              textFormat: 0,
              textStyle: '',
              children: [
                {
                  type: 'text',
                  format: 0,
                  style: '',
                  mode: 'normal',
                  text,
                  detail: 0,
                  version: 1,
                },
              ],
            },
          ]
        : [],
    },
  }
}

const uniqueSlug = (() => {
  const seen = new Set<string>()
  return (base: string, fallback: string): string => {
    let slug = (base || fallback || 'item').toLowerCase().trim()
    if (!slug) slug = fallback
    let candidate = slug
    let i = 2
    while (seen.has(candidate)) {
      candidate = `${slug}-${i++}`
    }
    seen.add(candidate)
    return candidate
  }
})()

async function run() {
  const payload = await getPayload({ config })
  const db = await mysql.createConnection(MYSQL)
  console.log('Connected to MySQL + Payload')

  console.log('\n→ Wiping existing collections')
  for (const slug of ['comments', 'newsletter', 'settings', 'books', 'pages', 'authors', 'categories', 'websites'] as const) {
    await payload.delete({ collection: slug, where: { id: { exists: true } } })
  }

  // Categories — two passes for parent relationships
  console.log('\n→ Migrating categories')
  const [catRows] = (await db.query(
    'SELECT id, category_name, category_name_hindi, category_slug, parent_id, category_order FROM categories',
  )) as any
  const catIdMap = new Map<number, string>()
  for (const r of catRows) {
    const doc = await payload.create({
      collection: 'categories',
      data: {
        name: r.category_name || `category-${r.id}`,
        nameHindi: r.category_name_hindi || undefined,
        slug: uniqueSlug(r.category_slug, `category-${r.id}`),
        active: true,
      },
    })
    catIdMap.set(r.id, doc.id as string)
  }
  // second pass: parent relationships
  for (const r of catRows) {
    if (r.parent_id && catIdMap.has(r.parent_id)) {
      await payload.update({
        collection: 'categories',
        id: catIdMap.get(r.id)!,
        data: { parent: catIdMap.get(r.parent_id)! },
      })
    }
  }
  console.log(`  ${catRows.length} categories`)

  // Authors
  console.log('\n→ Migrating authors')
  const [authorRows] = (await db.query(
    'SELECT id, author_name, author_name_hindi, author_slug FROM author',
  )) as any
  const authorIdMap = new Map<number, string>()
  for (const r of authorRows) {
    const doc = await payload.create({
      collection: 'authors',
      data: {
        name: r.author_name || `author-${r.id}`,
        nameHindi: r.author_name_hindi || undefined,
        slug: uniqueSlug(r.author_slug, `author-${r.id}`),
        active: true,
      },
    })
    authorIdMap.set(r.id, doc.id as string)
  }
  console.log(`  ${authorRows.length} authors`)

  // Websites
  console.log('\n→ Migrating websites')
  const [webRows] = (await db.query('SELECT id, website_name FROM website')) as any
  const webIdMap = new Map<number, string>()
  for (const r of webRows) {
    const doc = await payload.create({
      collection: 'websites',
      data: {
        name: r.website_name || `website-${r.id}`,
        url: r.website_name?.startsWith('http') ? r.website_name : undefined,
      },
    })
    webIdMap.set(r.id, doc.id as string)
  }
  console.log(`  ${webRows.length} websites`)

  // Pages
  console.log('\n→ Migrating pages')
  const [pageRows] = (await db.query('SELECT id, title, slug, description FROM pages')) as any
  for (const r of pageRows) {
    await payload.create({
      collection: 'pages',
      data: {
        title: r.title || `page-${r.id}`,
        slug: uniqueSlug(r.slug, `page-${r.id}`),
        type: 'page',
        content: toRichText(r.description) as any,
        active: true,
      },
    })
  }
  console.log(`  ${pageRows.length} pages`)

  // Books
  console.log('\n→ Migrating books')
  const [bookRows] = (await db.query(
    `SELECT id, book_name, book_name_hindi, book_slug, author_id, category_id, website_id,
     book_upload, book_image, book_description, book_dowanload_count, active, recommend
     FROM book`,
  )) as any
  let ok = 0
  let skipped = 0
  for (const r of bookRows) {
    const authorId = authorIdMap.get(r.author_id)
    const categoryId = catIdMap.get(r.category_id)
    if (!authorId || !categoryId) {
      skipped++
      continue
    }
    try {
      await payload.create({
        collection: 'books',
        data: {
          name: r.book_name || `book-${r.id}`,
          nameHindi: r.book_name_hindi || undefined,
          slug: uniqueSlug(r.book_slug, `book-${r.id}`),
          author: authorId,
          category: categoryId,
          website: webIdMap.get(r.website_id),
          description: toRichText(r.book_description) as any,
          downloadCount: r.book_dowanload_count || 0,
          active: r.active === 'Y',
          recommend: !!r.recommend,
        },
      })
      ok++
    } catch (e: any) {
      console.error(`  book ${r.id} failed:`, e.message)
      skipped++
    }
  }
  console.log(`  ${ok} books imported, ${skipped} skipped`)

  // Pages id map — needed for comments targeting pages
  const pageIdMap = new Map<number, string>()
  const pagesIdLookup = await payload.find({ collection: 'pages', limit: 1000 })
  // We need original MySQL page IDs — re-fetch from MySQL with matching slugs
  const [mysqlPages] = (await db.query('SELECT id, slug FROM pages')) as any
  const slugToPayloadId = new Map<string, string>()
  for (const p of pagesIdLookup.docs) slugToPayloadId.set(p.slug as string, p.id as string)
  for (const p of mysqlPages) {
    const pid = slugToPayloadId.get(p.slug)
    if (pid) pageIdMap.set(p.id, pid)
  }

  // Book id map — reuse the insertion order by fetching via slug
  const bookIdMap = new Map<number, string>()
  const [mysqlBooks] = (await db.query('SELECT id, book_slug FROM book')) as any
  const bookSlugToId = new Map<string, string>()
  const allBooks = await payload.find({ collection: 'books', limit: 10000 })
  for (const b of allBooks.docs) bookSlugToId.set(b.slug as string, b.id as string)
  for (const b of mysqlBooks) {
    const bid = bookSlugToId.get(b.book_slug)
    if (bid) bookIdMap.set(b.id, bid)
  }

  // Comments
  console.log('\n→ Migrating comments')
  const [commentRows] = (await db.query(
    'SELECT id, comment_type, name, email, ipaddress, comment, in_responce_to_id, status FROM comment',
  )) as any
  let cOk = 0, cSkipped = 0
  for (const r of commentRows) {
    const data: any = {
      name: r.name || 'Anonymous',
      email: r.email || undefined,
      comment: r.comment || '',
      commentType: r.comment_type,
      ipAddress: r.ipaddress || undefined,
      approved: r.status === 1,
    }
    if (r.comment_type === 'book') {
      const bid = bookIdMap.get(r.in_responce_to_id)
      if (!bid) { cSkipped++; continue }
      data.book = bid
    } else if (r.comment_type === 'page') {
      const pid = pageIdMap.get(r.in_responce_to_id)
      if (!pid) { cSkipped++; continue }
      data.page = pid
    }
    try {
      await payload.create({ collection: 'comments', data })
      cOk++
    } catch (e: any) {
      cSkipped++
    }
  }
  console.log(`  ${cOk} comments imported, ${cSkipped} skipped`)

  // Newsletter
  console.log('\n→ Migrating newsletter')
  const [nlRows] = (await db.query(
    'SELECT first_name, last_name, email, status, confirmation_key FROM newsletter',
  )) as any
  let nOk = 0, nSkipped = 0
  const seenEmails = new Set<string>()
  for (const r of nlRows) {
    const email = (r.email || '').toLowerCase().trim()
    if (!email || seenEmails.has(email)) { nSkipped++; continue }
    seenEmails.add(email)
    try {
      await payload.create({
        collection: 'newsletter',
        data: {
          email,
          firstName: r.first_name || undefined,
          lastName: r.last_name || undefined,
          status: r.status || 'pending',
          confirmationKey: r.confirmation_key || undefined,
        },
      })
      nOk++
    } catch {
      nSkipped++
    }
  }
  console.log(`  ${nOk} newsletter subscribers imported, ${nSkipped} skipped`)

  // Settings
  console.log('\n→ Migrating settings')
  const [setRows] = (await db.query(
    'SELECT settings_title, settings_varname, settings_description, settings_value, settings_status FROM settings',
  )) as any
  let sOk = 0
  const seenVars = new Set<string>()
  for (const r of setRows) {
    if (!r.settings_varname || seenVars.has(r.settings_varname)) continue
    seenVars.add(r.settings_varname)
    try {
      await payload.create({
        collection: 'settings',
        data: {
          title: r.settings_title || r.settings_varname,
          varName: r.settings_varname,
          value: r.settings_value || undefined,
          description: r.settings_description || undefined,
          status: r.settings_status === 'Yes',
        },
      })
      sOk++
    } catch {}
  }
  console.log(`  ${sOk} settings imported`)

  await db.end()
  console.log('\n✓ Migration complete')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
