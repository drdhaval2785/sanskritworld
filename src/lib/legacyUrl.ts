/**
 * Build URLs that match the legacy Zend Framework site:
 *   /index/listview/key1/value1/key2/value2/...
 *   /index/detailview/book_id/<slug>
 *   /pages/detail/pagename/<slug>
 */

export type ListviewFilters = {
  category_id?: string
  author_id?: string
  book_name?: string
  book_name_hindi?: string
  page?: string | number
}

/**
 * Parse a Next.js catch-all `params.filter` array (e.g.
 * `['category_id', 'vedic-literature', 'page', '2']`) into a typed object.
 * Tolerates trailing odd-length arrays (last unpaired key is ignored).
 */
export function parseFilterSegments(segments: string[] | undefined): ListviewFilters {
  if (!segments || !segments.length) return {}
  const out: Record<string, string> = {}
  for (let i = 0; i + 1 < segments.length; i += 2) {
    out[segments[i]] = decodeURIComponent(segments[i + 1])
  }
  return out
}

/**
 * Build a `/index/listview/...` URL from a filter object. Only includes
 * non-empty values; preserves key order matching the legacy site.
 */
export function buildListviewUrl(filters: ListviewFilters): string {
  const order: (keyof ListviewFilters)[] = [
    'category_id',
    'author_id',
    'book_name',
    'book_name_hindi',
    'page',
  ]
  const parts: string[] = ['/index/listview']
  for (const k of order) {
    const v = filters[k]
    if (v === undefined || v === null || v === '') continue
    parts.push(k, encodeURIComponent(String(v)))
  }
  return parts.join('/')
}

/** /index/detailview/book_id/<slug> */
export function bookDetailUrl(slug: string): string {
  return `/index/detailview/book_id/${encodeURIComponent(slug)}`
}

/** /pages/detail/pagename/<slug> */
export function pageDetailUrl(slug: string): string {
  return `/pages/detail/pagename/${encodeURIComponent(slug)}`
}
