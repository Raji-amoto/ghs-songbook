import { useState, type FormEvent } from 'react'
import SearchBox from '../components/SearchBox'
import SongRow from '../components/SongRow'
import { usePageMeta } from '../meta'
import { go } from '../router'
import { useSongs } from '../songs'
import { useStored } from '../store'

export default function Home() {
  usePageMeta('')
  const songs = useSongs()
  const [recent] = useStored<number[]>('ghs:recent', [])
  const [favourites] = useStored<number[]>('ghs:favourites', [])
  const [number, setNumber] = useState('')
  const [problem, setProblem] = useState('')

  const open = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(number)
    if (songs && songs.some((s) => s.number === n)) go(`/song/${n}`)
    else setProblem(songs ? `There is no song ${number || 'with that number'}. The book runs from 1 to ${songs.length}.` : '')
  }
  const pick = (list: number[]) => (songs ? list.map((n) => songs.find((s) => s.number === n)).filter((s) => s !== undefined) : [])

  const recents = pick(recent)
  const saved = pick(favourites)
  return (
    <div className="mx-auto max-w-2xl px-4 pb-16">
      <div className="flex flex-col items-center pb-6 pt-6 text-center sm:pb-8 sm:pt-8">
        <img src="/logo.webp" alt="Deeper Life Bible Church" width="160" height="160" className="h-32 w-32 object-contain sm:h-40 sm:w-40" />
        <h1 className="mt-5 text-2xl font-semibold tracking-wide">GHS Songbook</h1>
        <p className="mt-1 text-mute">Find the song, then sing.</p>
      </div>
      <SearchBox variant="hero" />
      <form onSubmit={open} className="mt-6 flex items-end gap-3 border-t border-line pt-6">
        <div className="flex-1">
          <label htmlFor="go-number" className="mb-2 block text-sm text-mute">Go to number</label>
          <input
            id="go-number"
            type="number"
            inputMode="numeric"
            min={1}
            value={number}
            onChange={(e) => { setNumber(e.target.value); setProblem('') }}
            className="h-12 w-full rounded-sm border border-line bg-surface px-4 text-lg text-ink focus:border-blue"
          />
        </div>
        <button type="submit" className="touch h-12 rounded-sm bg-deep px-6 font-semibold text-ink hover:bg-blue">Open</button>
      </form>
      {problem && <p role="alert" className="mt-3 text-soft">{problem}</p>}

      {recents.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 text-sm uppercase tracking-widest text-mute">Recently opened</h2>
          {recents.slice(0, 6).map((s) => <SongRow key={s.number} song={s} />)}
        </section>
      )}
      {saved.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 text-sm uppercase tracking-widest text-mute">Favourites</h2>
          {saved.map((s) => <SongRow key={s.number} song={s} />)}
        </section>
      )}
    </div>
  )
}
