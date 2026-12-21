import { useEffect } from 'react'
import { siteName } from './config'

const baseDescription = 'The GHS songbook for Deeper Life Bible Church. Find any song by number, title or words. Works without data after the first visit.'

function setTag(selector: string, content: string) {
  document.querySelector(selector)?.setAttribute('content', content)
}

export function usePageMeta(title: string | null, description = baseDescription) {
  useEffect(() => {
    if (title === null) return
    document.title = title ? `${title} | ${siteName}` : `${siteName} | Deeper Life Bible Church`
    setTag('meta[name="description"]', description)
    setTag('meta[property="og:title"]', title || siteName)
    setTag('meta[property="og:description"]', description)
  }, [title, description])
}
