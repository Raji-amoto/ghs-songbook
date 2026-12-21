# GHS Songbook

A fast, offline songbook for the GHS used in Deeper Life Bible Church. React, Vite, TypeScript, Tailwind CSS, Fuse.js. No backend. The songs are bundled as static JSON.

## Run it

    npm install
    npm run dev        # local site on http://localhost:5173
    npm run build      # production build in dist/
    npm run preview    # serve the build to test offline mode

Offline mode only works on the built site (npm run preview or a deployed site), not on npm run dev. Open it once online, then switch the phone to airplane mode and reload.

## Update the songs

All songs live in src/data/songs.json. Each song looks like this:

    {
      "number": 1,
      "title": "ALL YOUR ANXIETY",
      "category": "ADMONITION",
      "verses": ["first verse, lines separated by \n", "second verse"],
      "chorus": "chorus text or null",
      "chorusRepeats": true,
      "page": 5
    }

Rules to keep in mind:
- Numbers must run 1 to the last song with no gaps. The site reads the total from the file.
- Keep wording and line breaks exactly as printed. Do not retype lyrics from memory.
- chorusRepeats true shows the chorus after every verse. Use false to hide it.
- Titles stay in capitals as printed. The site softens them for display.

To rebuild the file from the PDF:

    pip install pdfplumber
    python3 scripts/extract_songs.py path/to/ghs.pdf

It reads PDF pages 3 to 191 (printed pages 5 to 193) and writes src/data/songs.raw.json. Check it, then copy the fields you need into songs.json. After any change, run npm run build and deploy again. Phones pick up the new songs the next time they open the site online.

## Settings you can change

- src/config.ts: set contactEmail to show an email on the About page.
- tailwind.config.js: the colour palette.
- vite.config.ts: app name and colours used when the site is installed on a phone.

## Logo

public/logo.webp is the church logo with its background removed so it sits on the dark theme. The mark itself is untouched. To use a better file, replace public/logo.webp, then regenerate public/icon-192.png, icon-512.png and apple-touch-icon.png from it.

## Deploy

Vercel: import the repository. Build command npm run build, output directory dist. vercel.json already sends every address to the app.

Netlify: build command npm run build, publish directory dist. public/_redirects already handles song addresses like /song/245.

Use HTTPS (both hosts do). The offline service worker and screen wake lock need it.
