import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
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

const SRC_DIR = 'D:/Xampp/htdocs/sanskritworld.in/public/assets/book'

async function run() {
  const payload = await getPayload({ config })
  const db = await mysql.createConnection(MYSQL)
  console.log('Connected')

  // Build slug → Payload book id map
  const allBooks = await payload.find({ collection: 'books', limit: 10000 })
  const slugToBookId = new Map<string, string>()
  for (const b of allBooks.docs) slugToBookId.set(b.slug as string, b.id as string)

  const [rows] = (await db.query(
    'SELECT book_slug, book_name, book_upload, book_image FROM book',
  )) as any

  let uploadOk = 0, uploadMiss = 0, uploadErr = 0
  let imageOk = 0, imageMiss = 0, imageErr = 0

  for (const r of rows) {
    const bookId = slugToBookId.get(r.book_slug)
    if (!bookId) continue

    const update: any = {}

    // Cover image
    if (r.book_image) {
      const filePath = path.join(SRC_DIR, r.book_image)
      if (!fs.existsSync(filePath)) {
        imageMiss++
      } else {
        try {
          const media = await payload.create({
            collection: 'media',
            data: { alt: `${r.book_name} cover` },
            filePath,
          })
          update.cover = media.id
          imageOk++
        } catch (e: any) {
          console.error(`  image ${r.book_image}: ${e.message}`)
          imageErr++
        }
      }
    }

    // Text file (formerly "pdf")
    if (r.book_upload) {
      const filePath = path.join(SRC_DIR, r.book_upload)
      if (!fs.existsSync(filePath)) {
        uploadMiss++
      } else {
        try {
          const media = await payload.create({
            collection: 'media',
            data: { alt: `${r.book_name} text file` },
            filePath,
          })
          update.pdfFile = media.id
          uploadOk++
        } catch (e: any) {
          console.error(`  upload ${r.book_upload}: ${e.message}`)
          uploadErr++
        }
      }
    }

    if (Object.keys(update).length > 0) {
      try {
        await payload.update({ collection: 'books', id: bookId, data: update })
      } catch (e: any) {
        console.error(`  link ${r.book_slug}: ${e.message}`)
      }
    }
  }

  console.log(`\n✓ Covers: ${imageOk} uploaded, ${imageMiss} missing, ${imageErr} errors`)
  console.log(`✓ Texts:  ${uploadOk} uploaded, ${uploadMiss} missing, ${uploadErr} errors`)

  await db.end()
  process.exit(0)
}

run().catch((e) => { console.error(e); process.exit(1) })
