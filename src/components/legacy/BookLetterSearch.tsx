import Link from 'next/link'
import { buildListviewUrl, type ListviewFilters } from '@/lib/legacyUrl'

const ENGLISH_LETTERS = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z']
const HINDI_LETTERS = ['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ','क','ख','ग','घ','च','छ','ज','झ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह']

type Props = {
  baseFilters?: Pick<ListviewFilters, 'category_id' | 'author_id'>
  currentEnglish?: string
  currentHindi?: string
}

export function BookLetterSearch({ baseFilters = {}, currentEnglish, currentHindi }: Props) {
  return (
    <>
      <div className="toppaginate">
        <ul>
          <li className="bold"> Books </li>
          <li>
            {ENGLISH_LETTERS.map((letter) => (
              <Link
                key={letter}
                href={buildListviewUrl({ ...baseFilters, book_name: letter })}
                className={currentEnglish === letter ? 'selected' : ''}
              >
                {' '}{letter}{' '}
              </Link>
            ))}
          </li>
        </ul>
      </div>
      <div className="toppaginate">
        <ul>
          <li className="bold left"> ग्रन्थः </li>
          <li className="right">
            {HINDI_LETTERS.map((letter) => (
              <Link
                key={letter}
                href={buildListviewUrl({ ...baseFilters, book_name_hindi: letter })}
                className={currentHindi === letter ? 'selected' : ''}
              >
                {' '}{letter}{' '}
              </Link>
            ))}
          </li>
        </ul>
      </div>
    </>
  )
}
