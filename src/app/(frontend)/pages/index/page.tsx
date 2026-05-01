import Link from 'next/link'
import { payload } from '@/lib/payload'
import { pageDetailUrl } from '@/lib/legacyUrl'

export const dynamic = 'force-dynamic'

export default async function PagesIndex() {
  const p = await payload()
  const result = await p.find({
    collection: 'pages',
    where: { active: { equals: true } },
    sort: 'title',
    limit: 200,
  })
  return (
    <div id="rightpart">
      <h1>Pages</h1>
      <ul className="booksbyauthor">
        {(result.docs as any[]).map((page) => (
          <li key={page.id}>
            <blockquote>
              <Link href={pageDetailUrl(page.slug)}>{page.title}</Link>
            </blockquote>
          </li>
        ))}
      </ul>
    </div>
  )
}
