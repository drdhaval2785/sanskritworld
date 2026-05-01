import Link from 'next/link'
import { payload } from '@/lib/payload'
import { BookLetterSearch } from '@/components/legacy/BookLetterSearch'
import { getCoverUrl, chunkArray, formatDate } from '@/lib/bookHelpers'
import { bookDetailUrl } from '@/lib/legacyUrl'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const p = await payload()

  const [recent, recommend] = await Promise.all([
    p.find({
      collection: 'books',
      where: { active: { equals: true } },
      sort: '-createdAt',
      limit: 28,
      depth: 1,
    }),
    p.find({
      collection: 'books',
      where: { active: { equals: true }, recommend: { equals: true } },
      sort: '-downloadCount',
      limit: 28,
      depth: 1,
    }),
  ])

  const recentGroups = chunkArray(recent.docs as any[], 4)
  const recommendGroups = chunkArray(recommend.docs as any[], 4)

  return (
    <div id="rightpart">
      <div id="bannerpart">
        <div className="slider-wrapper theme-default">
          <div id="slider" className="nivoSlider">
            <img src="/legacy/images/banner1.jpg" width={745} height={232} alt="" />
            <a
              href="http://www.amazon.com/Upasargamandanam-Mandanamantri-treatise-Sanskrit-prefixes-ebook/dp/B00KK4FB4G/ref=sr_1_1?ie=UTF8&qid=1411984218&sr=8-1&keywords=upasarga"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src="/legacy/images/banner4.jpg" width={745} height={232} alt="" />
            </a>
          </div>
        </div>
      </div>
      <div className="adbannerinside" />

      <div className="mainslider">
        <div className="sliderttl"><h1>Recently Added books</h1></div>
        <div className="sliderbg">
          <div id="brandslider" className="brandslider">
            <div className="slides_container">
              {recentGroups.map((group, i) => (
                <div key={i}>
                  <ul className="slider">
                    {group.map((book: any) => (
                      <li key={book.id}>
                        <blockquote>
                          <Link href={bookDetailUrl(book.slug)}>
                            <img src={getCoverUrl(book)} className="thumbimg" alt="" />
                          </Link>
                        </blockquote>
                        <blockquote>
                          {book.name} <br />
                          {book.nameHindi}
                        </blockquote>
                        <blockquote>Added on {formatDate(book.createdAt)}</blockquote>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mainslider">
        <div className="sliderttl"><h1>We Recommend</h1></div>
        <div className="sliderbg">
          <div id="review_slider" className="review_slider">
            <div className="slides_container">
              {recommendGroups.map((group, i) => (
                <div key={i}>
                  <ul className="slider">
                    {group.map((book: any) => (
                      <li key={book.id}>
                        <blockquote>
                          <Link href={bookDetailUrl(book.slug)}>
                            <img src={getCoverUrl(book)} className="thumbimg" alt="" />
                          </Link>
                        </blockquote>
                        <blockquote>
                          {book.name} <br />
                          {book.nameHindi}
                        </blockquote>
                        <blockquote>Added on {formatDate(book.createdAt)}</blockquote>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <BookLetterSearch />
    </div>
  )
}
