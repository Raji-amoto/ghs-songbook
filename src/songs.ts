import { useEffect, useState } from 'react'

export type Song = {
  number: number
  title: string
  category: string
  verses: string[]
  chorus: string | null
  chorusRepeats: boolean
  page: number
}

let pending: Promise<Song[]> | null = null
export function loadSongs() {
  pending ??= import('./data/songs.json').then((m) => m.default as Song[])
  return pending
}

export function useSongs() {
  const [songs, setSongs] = useState<Song[] | null>(null)
  useEffect(() => { loadSongs().then(setSongs) }, [])
  return songs
}

const smallWords = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to'])

// The book prints titles in capitals. The data keeps them as printed; this only changes how they look.
export function niceTitle(raw: string) {
  const parts = raw.toLowerCase().split(/(\s+|-)/)
  return parts
    .map((part, i) => {
      if (!/[a-z]/.test(part)) return part
      if (i > 0 && smallWords.has(part)) return part
      return part.replace(/[a-z]/, (c) => c.toUpperCase())
    })
    .join('')
}

export function songText(song: Song) {
  const blocks = song.verses.map((verse, i) => {
    const parts = [`${i + 1}.\n${verse}`]
    if (song.chorus && song.chorusRepeats) parts.push(song.chorus)
    return parts.join('\n\n')
  })
  return `${song.number}. ${niceTitle(song.title)}\n\n${blocks.join('\n\n')}`
}

type Row = { s: Song; title: string; text: string }
let fuse: { search: (q: string, o: { limit: number }) => { item: Row }[] } | null = null

export async function searchSongs(songs: Song[], q: string): Promise<Song[]> {
  const query = q.trim()
  if (!query) return []
  if (/^\d{1,3}$/.test(query)) {
    return songs.filter((s) => String(s.number).startsWith(query)).slice(0, 30)
  }
  if (!fuse) {
    const Fuse = (await import('fuse.js')).default
    const rows: Row[] = songs.map((s) => ({ s, title: s.title, text: [...s.verses, s.chorus ?? ''].join(' ') }))
    fuse = new Fuse(rows, {
      keys: [{ name: 'title', weight: 2 }, { name: 'text', weight: 1 }],
      threshold: 0.32,
      ignoreLocation: true,
      minMatchCharLength: 2,
    })
  }
  return fuse.search(query, { limit: 30 }).map((r) => r.item.s)
}
