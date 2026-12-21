import { usePageMeta } from '../meta'
import { Link } from '../router'

export default function NotFound() {
  usePageMeta('Page not found', 'This page is not in the songbook.')
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <p className="text-5xl font-semibold text-soft">404</p>
      <h1 className="mt-4 text-2xl font-semibold">This page is not in the book</h1>
      <p className="mt-3 text-mute">The address may be wrong, or the song number may be outside the book.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="touch flex items-center rounded-sm bg-deep px-5 font-semibold hover:bg-blue">Search for a song</Link>
        <Link to="/browse" className="touch flex items-center rounded-sm border border-line px-5 text-soft hover:text-ink">Browse all songs</Link>
      </div>
    </div>
  )
}
