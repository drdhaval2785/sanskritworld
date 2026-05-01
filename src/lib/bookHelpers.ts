export function getCoverUrl(book: any): string {
  const url = typeof book.cover === 'object' && book.cover?.url ? book.cover.url : null
  return url || '/legacy/images/no_imamge.jpg'
}

export function getFileUrl(book: any): string | null {
  return typeof book.pdfFile === 'object' && book.pdfFile?.url ? book.pdfFile.url : null
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}-${mm}-${yyyy}`
}

export function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size))
  return chunks
}

export function limitText(text: string | null | undefined, max: number): string {
  if (!text) return ''
  const stripped = String(text).replace(/<[^>]*>/g, '').trim()
  if (stripped.length <= max) return stripped
  return stripped.slice(0, max) + '...'
}
