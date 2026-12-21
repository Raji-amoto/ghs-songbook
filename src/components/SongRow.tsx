import { Link } from '../router'
import { niceTitle, type Song } from '../songs'

export default function SongRow({ song, showCategory = false }: { song: Song; showCategory?: boolean }) {
  return (
    <Link to={`/song/${song.number}`} className="touch flex items-baseline gap-4 border-b border-line py-3 hover:bg-surface">
      <span className="w-12 shrink-0 text-right text-2xl font-semibold tabular-nums text-soft">{song.number}</span>
      <span className="min-w-0">
        <span className="block text-base text-ink">{niceTitle(song.title)}</span>
        {showCategory && <span className="block text-sm text-mute">{niceTitle(song.category)}</span>}
      </span>
    </Link>
  )
}
