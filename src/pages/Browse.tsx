import { useMemo, useState } from 'react'
import SongRow from '../components/SongRow'
import { usePageMeta } from '../meta'
import { niceTitle, useSongs } from '../songs'

const blockSize = 50

export default function Browse() {
  usePageMeta('All songs', 'Every song in the GHS songbook, listed by number, with sections.')
  const songs = useSongs()
  const [section, setSection] = useState<string | null>(null)

  const sections = useMemo(() => [...new Set((songs ?? []).map((s) => s.category))], [songs])
  if (!songs) return <p className="mx-auto max-w-2xl px-4 py-10 text-mute">Loading the songs.</p>

  const shown = section ? songs.filter((s) => s.category === section) : songs
  const starts = Array.from({ length: Math.ceil(songs.length / blockSize) }, (_, i) => i * blockSize + 1)
  const jump = (start: number) => document.getElementById(`block-${start}`)?.scrollIntoView({ block: 'start' })
  const chip = (active: boolean) =>
    `touch mr-2 mb-2 rounded-sm border px-3 text-sm ${active ? 'border-blue text-soft' : 'border-line text-mute hover:text-ink'}`

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <h1 className="text-2xl font-semibold">All songs</h1>
      <p className="mb-6 mt-1 text-mute">{shown.length} {shown.length === 1 ? 'song' : 'songs'}</p>

      <div role="group" aria-label="Filter by section" className="mb-4">
        <button type="button" aria-pressed={section === null} onClick={() => setSection(null)} className={chip(section === null)}>All</button>
        {sections.map((name) => (
          <button key={name} type="button" aria-pressed={section === name} onClick={() => setSection(name)} className={chip(section === name)}>
            {niceTitle(name)}
          </button>
        ))}
      </div>

      {section === null && (
        <nav aria-label="Jump to a number" className="mb-6 border-y border-line py-3">
          <span className="mr-3 text-sm text-mute">Jump to</span>
          {starts.map((start) => (
            <button key={start} type="button" onClick={() => jump(start)} className="touch mr-1 px-2 text-soft hover:text-ink">{start}</button>
          ))}
        </nav>
      )}

      {section !== null
        ? shown.map((s) => <SongRow key={s.number} song={s} />)
        : starts.map((start) => (
            <section key={start} id={`block-${start}`} className="scroll-mt-16">
              <h2 className="mb-1 mt-8 text-sm uppercase tracking-widest text-mute">{start} to {Math.min(start + blockSize - 1, songs.length)}</h2>
              {songs.filter((s) => s.number >= start && s.number < start + blockSize).map((s) => <SongRow key={s.number} song={s} />)}
            </section>
          ))}
    </div>
  )
}
