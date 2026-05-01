import Link from 'next/link'
import { payload } from '@/lib/payload'
import { BookLetterSearch } from '@/components/legacy/BookLetterSearch'
import { getCoverUrl, getFileUrl, limitText } from '@/lib/bookHelpers'
import { parseFilterSegments, buildListviewUrl, bookDetailUrl } from '@/lib/legacyUrl'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ filter?: string[] }> }

export default async function ListViewPage({ params }: Props) {
  const { filter } = await params
  const sp = parseFilterSegments(filter)
  const p = await payload()
  const pageNum = Number(sp.page || 1)
  const limit = 20

  const where: any = { active: { equals: true } }
  const breadcrumbs: { name: string; slug: string }[] = []

  if (sp.category_id) {
    const catRes = await p.find({ collection: 'categories', where: { slug: { equals: sp.category_id } }, limit: 1 })
    const cat = catRes.docs[0] as any
    if (cat) {
      // recursively collect child category ids
      const allCats = await p.find({ collection: 'categories', limit: 500 })
      const idToChildren = new Map<string, string[]>()
      for (const c of allCats.docs as any[]) {
        const pid = typeof c.parent === 'string' ? c.parent : c.parent?.id
        if (pid) {
          if (!idToChildren.has(pid)) idToChildren.set(pid, [])
          idToChildren.get(pid)!.push(c.id)
        }
      }
      const ids = [cat.id]
      const stack = [cat.id]
      while (stack.length) {
        const id = stack.pop()!
        for (const child of idToChildren.get(id) || []) {
          ids.push(child)
          stack.push(child)
        }
      }
      where.category = { in: ids }
      breadcrumbs.push({ name: cat.name, slug: cat.slug })
    }
  }

  if (sp.author_id) {
    const authRes = await p.find({ collection: 'authors', where: { slug: { equals: sp.author_id } }, limit: 1 })
    const author = authRes.docs[0] as any
    if (author) {
      where.author = { equals: author.id }
      breadcrumbs.push({ name: author.name, slug: author.slug })
    }
  }

  if (sp.book_name) {
    where.name = { like: sp.book_name }
  }
  if (sp.book_name_hindi) {
    where.nameHindi = { like: sp.book_name_hindi }
  }

  const result = await p.find({
    collection: 'books',
    where,
    sort: 'name',
    limit,
    page: pageNum,
    depth: 2,
  })

  // Pass current category/author down so the alphabet widget keeps the filter
  const baseFilters = {
    category_id: sp.category_id,
    author_id: sp.author_id,
  }

  return (
    <div id="rightpart">
      <div className="adbannerinside" />

      <BookLetterSearch
        baseFilters={baseFilters}
        currentEnglish={sp.book_name}
        currentHindi={sp.book_name_hindi}
      />

      <div className="clear" />

      {breadcrumbs.length > 0 && (
        <h1 className="maintitle">
          {breadcrumbs.map((b, i) => (
            <span key={i}>
              {i > 0 && '  >>  '}
              <Link href={buildListviewUrl({ category_id: b.slug })}>{b.name}</Link>
            </span>
          ))}
        </h1>
      )}

      {result.docs.length > 0 ? (
        <>
          <div className="showingcontrol">
            <div className="left">
              Showing {(pageNum - 1) * limit + 1}–{Math.min(pageNum * limit, result.totalDocs)} of {result.totalDocs}
            </div>
          </div>
          <div className="listingpane">
            <ul className="listcontrol">
              {(result.docs as any[]).map((book) => {
                const author = typeof book.author === 'object' ? book.author : null
                const category = typeof book.category === 'object' ? book.category : null
                const website = typeof book.website === 'object' ? book.website : null
                const fileUrl = getFileUrl(book)
                return (
                  <li key={book.id} className="item">
                    <div className="listcol1"></div>
                    <div className="listcol2">
                      <Link href={bookDetailUrl(book.slug)}>
                        <img src={getCoverUrl(book)} className="thumbimg" alt="" />
                      </Link>
                    </div>
                    <div className="listcol3">
                      <blockquote className="producttt">
                        <Link href={bookDetailUrl(book.slug)}>
                          {book.nameHindi} {author?.nameHindi && `- ${author.nameHindi}`}
                        </Link>
                      </blockquote>
                      <blockquote>
                        {book.name} {author?.name && `- ${author.name}`}
                      </blockquote>
                      <blockquote className="prohighlight">
                        <p><span className="bold">Category :</span> {category?.name}</p>
                        <p><span className="bold">Source site :</span> {website?.name}</p>
                      </blockquote>
                      <blockquote className="prohighlight">
                        {fileUrl && (
                          <>
                            <a href={fileUrl} className="btnlink">Download</a>{' '}
                            <a href={fileUrl} target="_blank" rel="noreferrer" className="btnlink">Read Online</a>
                          </>
                        )}
                      </blockquote>
                    </div>
                    <div className="listcol4">
                      {limitText(
                        typeof book.description === 'object'
                          ? JSON.stringify(book.description).replace(/[{}"\\:,\[\]]/g, ' ')
                          : book.description,
                        400,
                      )}{' '}
                      <Link href={bookDetailUrl(book.slug)} className="link bold">More »</Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
          <div className="btmpagination" style={{ marginTop: 20, textAlign: 'center' }}>
            {result.hasPrevPage && (
              <Link href={buildListviewUrl({ ...sp, page: pageNum - 1 })}>← Previous</Link>
            )}
            {' '}Page {result.page} of {result.totalPages}{' '}
            {result.hasNextPage && (
              <Link href={buildListviewUrl({ ...sp, page: pageNum + 1 })}>Next →</Link>
            )}
          </div>
        </>
      ) : (
        <div className="btmpagination">No records Found.</div>
      )}
    </div>
  )
}
