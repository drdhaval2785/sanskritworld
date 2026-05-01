import { payload } from '@/lib/payload'
import { notFound } from 'next/navigation'
import { formatDate } from '@/lib/bookHelpers'

export const dynamic = 'force-dynamic'

function richTextToHtml(doc: any): string {
  if (!doc?.root?.children) return ''
  const walk = (nodes: any[]): string =>
    nodes
      .map((n) => {
        if (n.type === 'text') return n.text || ''
        if (n.type === 'paragraph') return `<p>${walk(n.children || [])}</p>`
        if (n.type === 'heading') return `<h${n.tag || 2}>${walk(n.children || [])}</h${n.tag || 2}>`
        if (n.type === 'list') return `<ul>${walk(n.children || [])}</ul>`
        if (n.type === 'listitem') return `<li>${walk(n.children || [])}</li>`
        if (n.type === 'link') return `<a href="${n.fields?.url || '#'}">${walk(n.children || [])}</a>`
        if (n.children) return walk(n.children)
        return ''
      })
      .join('')
  return walk(doc.root.children)
}

type Props = { params: Promise<{ slug: string }> }

export default async function PageDetail({ params }: Props) {
  const { slug } = await params
  const p = await payload()
  const result = await p.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  const page = result.docs[0] as any
  if (!page) notFound()

  const commentsRes = await p.find({
    collection: 'comments',
    where: {
      page: { equals: page.id },
      approved: { equals: true },
    },
    sort: '-createdAt',
    limit: 50,
  })

  // Prefer the legacy raw-HTML field when present; fall back to Lexical conversion
  // for pages authored in the new admin UI.
  const html = page.htmlContent && String(page.htmlContent).trim().length > 0
    ? String(page.htmlContent)
    : richTextToHtml(page.content)

  return (
    <div id="rightpart">
      <h1> {page.title} </h1>
      <div dangerouslySetInnerHTML={{ __html: html }} />

      <div id="commentarea">
        <div className="commentlist">
          <ul>
            {(commentsRes.docs as any[]).map((c) => (
              <li key={c.id}>
                <img src="/legacy/images/userimg.jpg" width={45} height={45} alt="" />
                <blockquote>
                  <p>By <a href="#">{c.name}</a>, {formatDate(c.createdAt)}</p>
                  <p>{c.comment}</p>
                </blockquote>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
