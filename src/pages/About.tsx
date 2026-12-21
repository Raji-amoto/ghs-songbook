import { contactEmail } from '../config'
import { usePageMeta } from '../meta'

export default function About() {
  usePageMeta('About', 'What the GHS Songbook site is, how it works offline, and how to report a correction.')
  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <h1 className="mb-6 text-2xl font-semibold">About</h1>
      <div className="space-y-5 text-lg leading-relaxed text-ink">
        <p>This is the GHS songbook used in Deeper Life Bible Church, kept on your phone so it is ready when the service begins.</p>
        <p>After your first visit, every song is saved on your device. You can open any song again with no data and no signal.</p>
        <p>The songs are set as printed in the book. Titles are shown in ordinary capitals instead of all capitals, to be easier on the eye. Your favourites and recent songs stay on this device and are never sent anywhere.</p>
        <p className="border-t border-line pt-5 text-mute">
          {contactEmail ? (
            <>To report a mistake in a song, write to <a className="text-soft underline" href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>
          ) : (
            <>To report a mistake in a song, tell the church media team so it can be checked against the book.</>
          )}
        </p>
      </div>
    </div>
  )
}
