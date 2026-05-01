import Link from 'next/link'
import { bookDetailUrl } from '@/lib/legacyUrl'

type BookCardProps = {
  book: any
}

export function BookCard({ book }: BookCardProps) {
  const cover = typeof book.cover === 'object' && book.cover?.url ? book.cover.url : null
  return (
    <Link href={bookDetailUrl(book.slug)} className="book-card">
      {cover ? (
        <img src={cover} alt={book.name} className="book-card-cover" />
      ) : (
        <div className="book-card-cover">No cover</div>
      )}
      <div className="book-card-title">{book.name}</div>
      {book.nameHindi && <div className="book-card-hindi">{book.nameHindi}</div>}
    </Link>
  )
}

export function BookGrid({ books }: { books: any[] }) {
  if (!books.length) return <p>No books yet.</p>
  return (
    <div className="book-grid">
      {books.map((b) => (
        <BookCard key={b.id} book={b} />
      ))}
    </div>
  )
}
