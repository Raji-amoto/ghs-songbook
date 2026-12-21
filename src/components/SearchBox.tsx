import { useEffect, useRef, useState, type FormEvent } from 'react'
import { go } from '../router'
import { searchSongs, useSongs, type Song } from '../songs'
import SongRow from './SongRow'

export default function SearchBox({ variant }: { variant: 'hero' | 'bar' }) {
  const songs = useSongs()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Song[]>([])
  const latest = useRef(0)

  useEffect(() => {
    if (!songs) return
    const ticket = ++latest.current
    searchSongs(songs, query).then((found) => { if (ticket === latest.current) setResults(found) })
  }, [query, songs])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const exact = /^\d{1,3}$/.test(query.trim()) ? songs?.find((s) => s.number === Number(query)) : undefined
    const target = exact ?? results[0]
    if (target) go(`/song/${target.number}`)
  }

  const hero = variant === 'hero'
  const showList = query.trim().length > 0
  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <label htmlFor={`search-${variant}`} className={hero ? 'mb-2 block text-sm text-mute' : 'sr-only'}>
        Song number, title or words from the song
      </label>
      <input
        id={`search-${variant}`}
        type="search"
        inputMode="search"
        autoComplete="off"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={hero ? 'For example 245, or "burden to the Lord"' : 'Search songs'}
        className={`w-full rounded-sm border border-line bg-surface px-4 text-ink placeholder:text-mute focus:border-blue ${hero ? 'h-14 text-lg' : 'h-11 text-base'}`}
      />
      {showList && (
        <div
          aria-live="polite"
          className={hero ? 'mt-2' : 'absolute left-0 right-0 top-full z-20 mt-1 max-h-[70vh] overflow-y-auto border border-line bg-surface px-3'}
        >
          {results.length === 0 && songs ? (
            <p className="py-4 text-mute">No song matches that. Try fewer words or check the number.</p>
          ) : (
            results.map((s) => <SongRow key={s.number} song={s} />)
          )}
        </div>
      )}
    </form>
  )
}
