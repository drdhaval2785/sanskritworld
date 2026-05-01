import Link from 'next/link'
import { payload } from '@/lib/payload'
import { buildListviewUrl } from '@/lib/legacyUrl'

async function getSidebarData() {
  const p = await payload()
  const [categoriesRes, authorsRes, allBooksRes] = await Promise.all([
    p.find({ collection: 'categories', where: { active: { equals: true } }, limit: 500, sort: 'name' }),
    p.find({ collection: 'authors', where: { active: { equals: true } }, limit: 500, sort: 'name' }),
    p.find({ collection: 'books', where: { active: { equals: true } }, limit: 10000, depth: 0 }),
  ])

  // Count books per author
  const authorBookCount = new Map<string, number>()
  for (const b of allBooksRes.docs as any[]) {
    const aid = typeof b.author === 'string' ? b.author : b.author?.id
    if (aid) authorBookCount.set(aid, (authorBookCount.get(aid) || 0) + 1)
  }

  // Build category tree — top-level only (parent == null)
  const categories = categoriesRes.docs as any[]
  const topLevel = categories.filter((c) => !c.parent)
  const childrenByParent = new Map<string, any[]>()
  for (const c of categories) {
    const pid = typeof c.parent === 'string' ? c.parent : c.parent?.id
    if (pid) {
      if (!childrenByParent.has(pid)) childrenByParent.set(pid, [])
      childrenByParent.get(pid)!.push(c)
    }
  }

  // Count books per category (including children recursively)
  const bookCountByCat = new Map<string, number>()
  for (const b of allBooksRes.docs as any[]) {
    const cid = typeof b.category === 'string' ? b.category : b.category?.id
    if (cid) bookCountByCat.set(cid, (bookCountByCat.get(cid) || 0) + 1)
  }
  const countRecursive = (catId: string): number => {
    let total = bookCountByCat.get(catId) || 0
    for (const child of childrenByParent.get(catId) || []) {
      total += countRecursive(child.id)
    }
    return total
  }

  return {
    topLevel,
    childrenByParent,
    countRecursive,
    authors: authorsRes.docs as any[],
    authorBookCount,
  }
}

export async function LeftSidebar() {
  const { topLevel, childrenByParent, countRecursive, authors, authorBookCount } =
    await getSidebarData()

  return (
    <div id="leftpart">
      <div className="newbox">
        <div className="hdttl"><span>Book Categories</span></div>
        <div className="bxcontent">
          <ul className="sf-menu">
            {topLevel.map((cat) => {
              const children = childrenByParent.get(cat.id) || []
              const count = countRecursive(cat.id)
              return (
                <li key={cat.id}>
                  <Link href={buildListviewUrl({ category_id: cat.slug })}>
                    {cat.name} <span>({cat.nameHindi || ''}) ({count})</span>
                  </Link>
                  {children.length > 0 && (
                    <ul>
                      {children.map((child) => (
                        <li key={child.id}>
                          <Link href={buildListviewUrl({ category_id: child.slug })}>
                            {child.name}{' '}
                            <span>({child.nameHindi || ''}) ({countRecursive(child.id)})</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="newbox">
        <div className="hdttl"><span>Author</span></div>
        <div className="bxcontent">
          <ul className="sf-menu">
            {authors
              .filter((a) => authorBookCount.get(a.id))
              .slice(0, 10)
              .map((a) => (
                <li key={a.id}>
                  <Link href={buildListviewUrl({ author_id: a.slug })}>
                    {a.name}{' '}
                    <span>
                      ({a.nameHindi || ''}) ({authorBookCount.get(a.id) || 0})
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className="newbox">
        <div className="hdttl"><span>Newsletter Subscription</span></div>
        <div className="bxcontent">
          <div className="newsletter">
            <p>Know what is happening at Sanskritworld. Subscribe here.!</p>
            <form action="/api/newsletter-subscribe" method="post">
              <input type="email" name="email" placeholder="email address" required style={{ width: '95%' }} />
              <div className="clear">
                <input type="submit" value="Subscribe" className="button" />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
