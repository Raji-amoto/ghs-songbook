import Header from './components/Header'
import About from './pages/About'
import Browse from './pages/Browse'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import SongPage from './pages/Song'
import { usePath } from './router'

function Page({ path }: { path: string }) {
  if (path === '/') return <Home />
  if (path === '/browse' || path === '/browse/') return <Browse />
  if (path === '/about' || path === '/about/') return <About />
  const song = path.match(/^\/song\/(\d{1,3})\/?$/)
  if (song) return <SongPage key={song[1]} number={Number(song[1])} />
  return <NotFound />
}

export default function App() {
  const path = usePath()
  return (
    <>
      <Header />
      <main><Page path={path} /></main>
    </>
  )
}
