'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { pageDetailUrl } from '@/lib/legacyUrl'

const navItems: { href: string; label: string }[] = [
  { href: '/', label: 'Home' },
  { href: '/index/listview', label: 'Sanskrit Books' },
  { href: '/index/sanskrittool', label: 'Sanskrit Tool' },
  { href: pageDetailUrl('alankara'), label: 'Alankara' },
  { href: pageDetailUrl('samasa'), label: 'Samasa' },
  { href: pageDetailUrl('m-phil-thesis'), label: 'M.Phil Thesis' },
  { href: pageDetailUrl('articles'), label: 'Articles' },
  { href: pageDetailUrl('volunteers'), label: 'Volunteers' },
  { href: pageDetailUrl('about-us'), label: 'About Us' },
  { href: '/pages/index', label: 'Pages' },
]

function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/'
  // /pages/index should not light up for /pages/detail/pagename/<x>
  if (href === '/pages/index') return pathname === '/pages/index' || pathname === '/pages'
  // Otherwise match the path or any sub-path under it
  return pathname === href || pathname.startsWith(href + '/')
}

export function Header() {
  const pathname = usePathname()

  return (
    <>
      <div id="headerpart">
        <Link href="/" className="logo" />
        <div className="searcharea">
          <div className="topsearch">
            <form method="get" action="/index/listview">
              <input type="text" name="book_name" />
              <input type="submit" name="search" value="Search" />
            </form>
          </div>
        </div>
      </div>

      <div id="navigationpart">
        <ul className="navi">
          {navItems.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={isActive(href, pathname) ? 'selected' : ''}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
