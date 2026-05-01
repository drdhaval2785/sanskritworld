import Link from 'next/link'
import { notFound } from 'next/navigation'
import { payload } from '@/lib/payload'
import { getCoverUrl, getFileUrl, formatDate, chunkArray } from '@/lib/bookHelpers'
import { bookDetailUrl } from '@/lib/legacyUrl'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

export default async function DetailViewPage({ params }: Props) {
  const { slug } = await params
  const p = await payload()

  const result = await p.find({
    collection: 'books',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })
  const book = result.docs[0] as any
  if (!book) notFound()

  const author = typeof book.author === 'object' ? book.author : null
  const category = typeof book.category === 'object' ? book.category : null
  const website = typeof book.website === 'object' ? book.website : null
  const fileUrl = getFileUrl(book)

  // Top books in same category
  const topCatRes = category
    ? await p.find({
        collection: 'books',
        where: {
          active: { equals: true },
          category: { equals: category.id },
          id: { not_equals: book.id },
        },
        sort: '-downloadCount',
        limit: 3,
        depth: 1,
      })
    : { docs: [] }

  // Recommended books
  const recommendRes = await p.find({
    collection: 'books',
    where: { active: { equals: true }, recommend: { equals: true } },
    sort: '-downloadCount',
    limit: 28,
    depth: 1,
  })
  const recommendGroups = chunkArray(recommendRes.docs as any[], 4)

  // Approved comments
  const commentsRes = await p.find({
    collection: 'comments',
    where: {
      book: { equals: book.id },
      approved: { equals: true },
    },
    sort: '-createdAt',
    limit: 50,
  })

  return (
    <div id="rightpart">
      <div className="adbannerinside" />
      <div className="showingcontrol">
        <div className="left">Showing Result for {book.name}</div>
      </div>
      <div className="listingpane">
        <ul className="listcontrol">
          <li>
            <div className="detailsleft">
              <table width="100%" border={0} cellSpacing={0} cellPadding={0}>
                <tbody>
                  <tr>
                    <td height={310} valign="middle">
                      <img src={getCoverUrl(book)} className="thumbimg" alt="" />
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="socialbar">
                <img src="/legacy/images/facebook.png" width={18} height={18} alt="" />
              </div>
            </div>
            <div className="detailsright">
              <h1 className="productttdetails">
                {book.nameHindi} {author?.nameHindi && `- ${author.nameHindi}`}
              </h1>
              <blockquote>
                {book.name}
                {author?.name && ` - ${author.name}`}
              </blockquote>
              <div className="prohighlight left">
                <blockquote><span className="bold">Category :</span> {category?.name}</blockquote>
                <blockquote><span className="bold">Source site :</span> {website?.name}</blockquote>
              </div>
              <blockquote className="prohighlight">
                {fileUrl && (
                  <>
                    <a href={fileUrl} className="btnlink">Download</a>{' '}
                    <a href={fileUrl} target="_blank" rel="noreferrer" className="btnlink">Read Online</a>
                  </>
                )}
              </blockquote>
              <div className="clear" />

              {topCatRes.docs.length > 0 && (
                <div className="newbox">
                  <div className="hdttl"><span>Books in the same category</span></div>
                  <div className="bxcontent">
                    <ul className="booksbyauthor">
                      {(topCatRes.docs as any[]).map((b) => (
                        <li key={b.id}>
                          <blockquote>
                            <Link href={bookDetailUrl(b.slug)}>
                              <img src={getCoverUrl(b)} alt="" className="thumbimg" />
                            </Link>
                          </blockquote>
                          <blockquote>{b.nameHindi}</blockquote>
                          <blockquote>Added on {formatDate(b.createdAt)}</blockquote>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </li>
        </ul>
      </div>
      <div className="clear" />
      <div className="showingcontrol">
        <h3 className="left">Book Summary of {book.nameHindi}</h3>
      </div>
      <div className="spacer" />
      <p className="bold">{book.name}</p>

      {/* Comments */}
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

      {/* Recommended slider */}
      <div className="mainslider">
        <div className="sliderttl"><h1>Recommended for you</h1></div>
        <div className="sliderbg">
          <div id="review_slider" className="review_slider">
            <div className="slides_container">
              {recommendGroups.map((group, i) => (
                <div key={i}>
                  <ul className="slider">
                    {group.map((b: any) => (
                      <li key={b.id}>
                        <blockquote>
                          <Link href={bookDetailUrl(b.slug)}>
                            <img src={getCoverUrl(b)} className="thumbimg" alt="" />
                          </Link>
                        </blockquote>
                        <blockquote>
                          {b.name} <br />
                          {b.nameHindi}
                        </blockquote>
                        <blockquote>Added on {formatDate(b.createdAt)}</blockquote>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
