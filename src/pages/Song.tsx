import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { usePageMeta } from '../meta'
import { go, Link } from '../router'
import { niceTitle, songText, useSongs } from '../songs'
import { readingDefaults, useStored } from '../store'
import NotFound from './NotFound'

export default function SongPage({ number }: { number: number }) {
  const songs = useSongs()
  const [reading, setReading] = useStored('ghs:reading', readingDefaults)
  const [favourites, setFavourites] = useStored<number[]>('ghs:favourites', [])
  const [, setRecent] = useStored<number[]>('ghs:recent', [])
  const [panelOpen, setPanelOpen] = useState(false)
  const [note, setNote] = useState('')
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const song = songs?.find((s) => s.number === number)
  const total = songs?.length ?? 0
  const title = song ? `${song.number}. ${niceTitle(song.title)}` : null
  const firstLine = song?.verses[0]?.split('\n')[0] ?? ''
  usePageMeta(title, song ? `Song ${song.number} in the GHS songbook, ${niceTitle(song.title)}. ${firstLine}` : undefined)

  useEffect(() => {
    if (!song) return
    let list: number[] = []
    try { list = JSON.parse(localStorage.getItem('ghs:recent') ?? '[]') } catch { /* ignore */ }
    setRecent([song.number, ...list.filter((n) => n !== song.number)].slice(0, 12))
  }, [song?.number])

  useEffect(() => {
    if (!reading.wakeLock || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    const ask = () => navigator.wakeLock.request('screen').then((l) => { lock = l }).catch(() => {})
    const again = () => { if (document.visibilityState === 'visible') ask() }
    ask()
    document.addEventListener('visibilitychange', again)
    return () => { document.removeEventListener('visibilitychange', again); lock?.release() }
  }, [reading.wakeLock])

  const step = (by: number) => {
    const next = number + by
    if (next >= 1 && next <= total) go(`/song/${next}`)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!songs) return <p className="mx-auto max-w-2xl px-4 py-10 text-mute">Loading the song.</p>
  if (!song) return <NotFound />

  const isFavourite = favourites.includes(song.number)
  const toggleFavourite = () =>
    setFavourites(isFavourite ? favourites.filter((n) => n !== song.number) : [...favourites, song.number])

  const link = `${location.origin}/song/${song.number}`
  const message = `${songText(song)}\n\n${link}`
  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setNote('Song copied') } catch { setNote('Could not copy on this device') }
  }
  const whatsapp = () => window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener')

  const onTouchStart = (e: TouchEvent) => {
    touchStart.current = (e.target as HTMLElement).closest('input') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStart.current
    if (!start) return
    const dx = e.changedTouches[0].clientX - start.x
    const dy = e.changedTouches[0].clientY - start.y
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50) step(dx < 0 ? 1 : -1)
  }

  const action = 'touch rounded-sm border border-line px-3 text-sm sm:px-4 text-soft hover:text-ink'
  return (
    <div className="mx-auto max-w-2xl px-4 pb-32 pt-6" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <p className="text-sm text-mute">{niceTitle(song.category)}</p>
      <div className="mt-1 flex items-baseline gap-3 sm:gap-4">
        <span className="shrink-0 text-4xl font-semibold tabular-nums text-soft sm:text-5xl">{song.number}</span>
        <h1 className="min-w-0 text-xl font-semibold leading-snug sm:text-2xl">{niceTitle(song.title)}</h1>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-y border-line py-3">
        <button type="button" onClick={toggleFavourite} aria-pressed={isFavourite} className={`${action} ${isFavourite ? 'border-blue bg-deep text-ink' : ''}`}>
          {isFavourite ? 'Saved' : 'Save'}
        </button>
        <button type="button" onClick={copy} className={action}>Copy</button>
        <button type="button" onClick={whatsapp} className={action}>WhatsApp</button>
        <button type="button" onClick={() => setPanelOpen(!panelOpen)} aria-expanded={panelOpen} className={action}>Text</button>
      </div>
      <p role="status" className="min-h-6 pt-1 text-sm text-mute">{note}</p>

      {panelOpen && (
        <div className="mb-6 space-y-3 border border-line bg-surface p-4">
          <label className="block text-sm text-mute">
            Text size, {reading.fontSize}
            <input type="range" min={18} max={34} step={1} value={reading.fontSize} onChange={(e) => setReading({ ...reading, fontSize: Number(e.target.value) })} />
          </label>
          <label className="block text-sm text-mute">
            Line spacing, {reading.lineHeight.toFixed(1)}
            <input type="range" min={1.4} max={2.3} step={0.1} value={reading.lineHeight} onChange={(e) => setReading({ ...reading, lineHeight: Number(e.target.value) })} />
          </label>
          {'wakeLock' in navigator && (
            <label className="touch flex items-center gap-3 text-ink">
              <input type="checkbox" className="h-5 w-5 accent-blue" checked={reading.wakeLock} onChange={(e) => setReading({ ...reading, wakeLock: e.target.checked })} />
              Keep the screen on while I sing
            </label>
          )}
        </div>
      )}

      <article className="lyric mt-6" style={{ fontSize: reading.fontSize, lineHeight: reading.lineHeight }}>
        {song.verses.map((verse, i) => (
          <section key={i} className="mb-9">
            <p className="mb-1 font-sans text-sm text-soft" style={{ lineHeight: 1.4 }}>{i + 1}</p>
            <p>{verse}</p>
            {song.chorus && song.chorusRepeats && (
              <div className="mt-5 border-l border-blue pl-4 italic">
                <span className="mb-1 block font-sans text-xs uppercase not-italic tracking-widest text-mute" style={{ lineHeight: 1.4 }}>Chorus</span>
                <p>{song.chorus}</p>
              </div>
            )}
          </section>
        ))}
      </article>

      <nav aria-label="Song navigation" className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-line bg-night">
        <div className="mx-auto flex max-w-2xl justify-between px-4 py-2">
          {number > 1 ? (
            <Link to={`/song/${number - 1}`} className="touch flex items-center px-3 text-soft">Previous, {number - 1}</Link>
          ) : <span />}
          {number < total && <Link to={`/song/${number + 1}`} className="touch flex items-center px-3 text-soft">Next, {number + 1}</Link>}
        </div>
      </nav>
    </div>
  )
}
