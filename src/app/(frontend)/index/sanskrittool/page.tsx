export const dynamic = 'force-dynamic'

// These resolve under the same Vercel domain via the rewrite in next.config.ts,
// which proxies /sanskrittool/* to the PHP tools running on Hostinger.
const tools: { href: string; label: string }[] = [
  { href: '/sanskrittool/sandhi.html', label: 'sandhi generator' },
  { href: '/sanskrittool/subanta.html', label: 'subanta generator' },
  { href: '/sanskrittool/SanskritVerb/tiGanta.html', label: 'tiGanta generator' },
  { href: '/sanskrittool/SanskritAccent/accent.html', label: 'accent generator' },
  { href: '/sanskrittool/kosha-search/kosha.html', label: 'Kosha Search' },
]

export default function SanskritToolPage() {
  return (
    <div id="rightpart">
      <div style={{ margin: '30px', marginLeft: '80px' }}>
        {tools.map((t) => (
          <div key={t.href}>
            <h1 className="maintitle">
              <a href={t.href}>{t.label}</a>
            </h1>
            <br />
          </div>
        ))}
      </div>
    </div>
  )
}
