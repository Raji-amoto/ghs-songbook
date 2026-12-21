import { Link, usePath } from '../router'
import SearchBox from './SearchBox'

const links = [
  { to: '/', label: 'Search' },
  { to: '/browse', label: 'Browse' },
  { to: '/about', label: 'About' },
]

export default function Header() {
  const path = usePath()
  return (
    <header className="safe-top sticky top-0 z-30 border-b border-line bg-night">
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link to="/" className="touch flex shrink-0 items-center gap-2 py-2 sm:gap-3" aria-label="GHS Songbook home">
          <img src="/logo.webp" alt="" width="36" height="36" className="h-9 w-9 object-contain" />
          <span className="font-semibold tracking-wide">GHS</span>
        </Link>
        <nav aria-label="Main" className="flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              aria-current={path === l.to ? 'page' : undefined}
              className={`touch flex items-center px-2 text-sm sm:px-3 ${path === l.to ? 'text-soft underline underline-offset-8 decoration-blue' : 'text-mute hover:text-ink'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      {path !== '/' && (
        <div className="mx-auto hidden max-w-2xl px-4 pb-3 md:block">
          <SearchBox variant="bar" />
        </div>
      )}
    </header>
  )
}
