import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import AudioReactiveScene from './components/AudioReactiveScene.jsx'

const songs = [
  { slug: 'track-01', title: 'TRACK 01', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: '', audio: '', links: [] },
  { slug: 'track-02', title: 'TRACK 02', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: '', audio: '', links: [] },
  { slug: 'track-03', title: 'TRACK 03', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: '', audio: '', links: [] },
]

function SiteHeader({ song = false }) {
  const { pathname } = useLocation()
  const isActive = path => path === '/music' ? pathname.startsWith('/music') : pathname === path
  return (
    <header className={`site-header ${song ? 'song-site-header' : ''}`}>
      <Link className="wordmark" to="/">ARTIST<span>®</span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link className={isActive('/') ? 'active' : ''} to="/">HOME</Link>
        <Link className={isActive('/about') ? 'active' : ''} to="/about">ABOUT</Link>
        <Link className={isActive('/music') ? 'active' : ''} to="/music">MUSIC</Link>
        <Link className={isActive('/contact') ? 'active' : ''} to="/contact">CONTACT</Link>
      </nav>
      <span className="header-index">INDEPENDENT ARTIST</span>
    </header>
  )
}

function HomePage() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-media" aria-hidden="true">
          <div className="home-ambient" />
          <img className="home-portrait" src="/artist-portrait.jpg" alt="" fetchPriority="high" />
          <div className="home-scrim" />
        </div>
        <SiteHeader />
        <div className="home-content">
          <p className="home-eyebrow"><span /> OFFICIAL WEBSITE · MUSIC & STORIES</p>
          <h1 className="home-title">MUSIC<br />THAT MOVES<br /><em>THE SOUL.</em></h1>
          <p className="home-description">Enter the world of sound, emotion, and stories. Discover the latest releases and explore the music.</p>
          <p className="home-persian-line">A space for sound, stories, and moments that stay with you.</p>
          <Link className="home-music-cta" to="/music"><span>EXPLORE THE MUSIC</span><span className="home-cta-arrow" aria-hidden="true">↗</span></Link>
        </div>
        <div className="home-bottom-meta"><span>ARTIST — OFFICIAL MUSIC SPACE</span><span>SCROLL TO EXPLORE <i aria-hidden="true">↓</i></span></div>
      </section>
    </main>
  )
}

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }, [location.pathname, location.search, location.hash])
  return null
}

function MusicPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [notFound, setNotFound] = useState(false)
  const touchStart = useRef(null)
  const dragged = useRef(false)
  const activeSong = songs[activeIndex] || songs[0]

  const move = direction => setActiveIndex(index => (index + direction + songs.length) % songs.length)
  const handleSearch = value => {
    setQuery(value)
    setNotFound(false)
    if (!value.trim()) return
    const matchIndex = songs.findIndex(song => song.title.toLowerCase().includes(value.trim().toLowerCase()) || song.slug.toLowerCase().includes(value.trim().toLowerCase()))
    if (matchIndex >= 0) setActiveIndex(matchIndex)
    else setNotFound(true)
  }

  useEffect(() => {
    const onKey = event => {
      if (event.target instanceof HTMLInputElement) return
      if (event.key === 'ArrowLeft') move(1)
      if (event.key === 'ArrowRight') move(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main className="music-page page-shell">
      <SiteHeader />
      <section className="music-intro" dir="ltr">
        <p className="eyebrow">MUSIC COLLECTION / {String(songs.length).padStart(3, '0')}</p>
        <h1>MUSIC<span className="heading-dot">.</span></h1>
        <div className="intro-bottom">
          <p>A collection of independent releases.<br />Listen closely.</p>
          <div className="music-count"><span>{String(activeIndex + 1).padStart(2, '0')}</span> / {String(songs.length).padStart(2, '0')}</div>
        </div>
      </section>

      <section className="coverflow-section" aria-label="Music collection">
        <div
          className="coverflow-stage"
          onPointerDown={event => {
            if (event.pointerType === 'mouse' && event.button !== 0) return
            dragged.current = false
            touchStart.current = event.clientX
            event.currentTarget.setPointerCapture?.(event.pointerId)
          }}
          onPointerUp={event => {
            if (touchStart.current === null) return
            const delta = event.clientX - touchStart.current
            if (Math.abs(delta) > 42) {
              dragged.current = true
              move(delta < 0 ? 1 : -1)
            }
            touchStart.current = null
          }}
          onPointerCancel={() => { touchStart.current = null }}
        >
          {songs.map((song, index) => {
            const rawOffset = index - activeIndex
            const offset = rawOffset > songs.length / 2 ? rawOffset - songs.length : rawOffset < -songs.length / 2 ? rawOffset + songs.length : rawOffset
            const distance = Math.abs(offset)
            return (
              <button
                type="button"
                className={`coverflow-card ${offset === 0 ? 'is-active' : ''} ${distance > 2 ? 'is-far' : ''}`}
                key={song.slug}
                style={{ '--card-offset': offset, '--card-distance': distance }}
                onClick={() => {
                  if (dragged.current) { dragged.current = false; return }
                  if (offset === 0) navigate(`/music/${song.slug}`)
                  else setActiveIndex(index)
                }}
                aria-label={offset === 0 ? `Open ${song.title}` : `Select ${song.title}`}
                aria-current={offset === 0 ? 'true' : undefined}
              >
                <span className="coverflow-art">
                  {song.cover ? <img src={song.cover} alt="" /> : <span className="coverflow-artwork-mark">A<span>.</span></span>}
                  <span className="coverflow-artwork-grain" />
                  <span className="coverflow-artwork-index">{String(index + 1).padStart(2, '0')} / SINGLE</span>
                </span>
                <span className="coverflow-card-caption"><span>{song.title}</span><small>{song.releaseDate}</small></span>
              </button>
            )
          })}
        </div>
        <div className="coverflow-controls">
          <button type="button" className="coverflow-arrow" onClick={() => move(-1)} aria-label="Previous track">←</button>
          <div className="coverflow-pagination" aria-label="Choose track">
            {songs.map((song, index) => <button key={song.slug} type="button" className={index === activeIndex ? 'active' : ''} onClick={() => setActiveIndex(index)} aria-label={`Go to ${song.title}`} />)}
          </div>
          <button type="button" className="coverflow-arrow" onClick={() => move(1)} aria-label="Next track">→</button>
        </div>
        <div className="coverflow-active-meta">
          <span className="coverflow-meta-label">NOW SELECTED</span>
          <Link to={`/music/${activeSong.slug}`} className="coverflow-open-link">DISCOVER TRACK <span>↗</span></Link>
        </div>
        <label className="coverflow-search">
          <span>SEARCH TRACKS</span>
          <input value={query} onChange={event => handleSearch(event.target.value)} placeholder="Search by title..." aria-label="Search tracks" />
          <span className="coverflow-search-icon">⌕</span>
        </label>
        {notFound && <p className="coverflow-not-found" role="status">Track not found</p>}
      </section>
      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>MADE TO BE HEARD</span></footer>
    </main>
  )
}

function SongDetailPage() {
  const { slug } = useParams()
  const song = songs.find(item => item.slug === slug)
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [lyricsOpen, setLyricsOpen] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => setCurrentTime(audio.currentTime || 0)
    const loaded = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => setPlaying(false)
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', loaded)
    audio.addEventListener('durationchange', loaded)
    audio.addEventListener('ended', ended)
    return () => {
      audio.removeEventListener('timeupdate', update)
      audio.removeEventListener('loadedmetadata', loaded)
      audio.removeEventListener('durationchange', loaded)
      audio.removeEventListener('ended', ended)
    }
  }, [song])

  useEffect(() => { setPlaying(false); setCurrentTime(0); setDuration(0) }, [slug])

  if (!song) return <main className="not-found"><SiteHeader /><h1>TRACK NOT FOUND.</h1><Link to="/music">BACK TO MUSIC ↗</Link></main>

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio || !song.audio) return
    if (!audio.paused) { audio.pause(); setPlaying(false) }
    else {
      try { await audio.play(); setPlaying(true) }
      catch { setPlaying(false) }
    }
  }

  const format = value => {
    if (!Number.isFinite(value)) return '00:00'
    return `${Math.floor(value / 60).toString().padStart(2, '0')}:${Math.floor(value % 60).toString().padStart(2, '0')}`
  }

  return (
    <main className="song-page">
      <section className="song-hero">
        <SiteHeader song />
        <AudioReactiveScene audioRef={audioRef} playing={playing} onTogglePlayback={togglePlayback} trackKey={song.slug} />
        <div className="hero-shade" />
        <div className="hero-title-block">
          <p className="hero-kicker">THE ART OF LISTENING</p>
          <h1 dir="ltr">{song.title}<span className="heading-dot">.</span></h1>
        </div>
        <div className="hero-player-wrap">
          <div className="hero-player">
            <button className="player-play-toggle" onClick={togglePlayback} disabled={!song.audio} aria-label={playing ? 'PAUSE TRACK' : 'PLAY TRACK'} title={playing ? 'PAUSE' : 'PLAY'}>
              <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
            </button>
            <div className="player-track">
              <div className="player-times"><span>{format(currentTime)}</span><span>{duration ? format(duration) : song.duration}</span></div>
              <input className="player-seek" type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} disabled={!duration} aria-label="Seek through track"
                onChange={event => { const nextTime = Number(event.target.value); if (audioRef.current) { audioRef.current.currentTime = nextTime; setCurrentTime(nextTime) } }} />
            </div>
            {song.audio && <a className="download-button" href={song.audio} download={`${song.slug}.audio`} aria-label="DOWNLOAD TRACK">↓ <span>DOWNLOAD</span></a>}
          </div>
        </div>
        <Link className="back-to-music-button" to="/music">← BACK TO MUSIC</Link>
        <div className="hero-bottom-note"><span className="scroll-line" /></div>
      </section>
      <audio ref={audioRef} src={song.audio || undefined} crossOrigin="anonymous" preload="metadata" />
      <div className="song-lower-content" dir="ltr">
        <figure className="song-cover-card">
          <div className="song-cover-frame">
            {song.cover ? <img src={song.cover} alt={`${song.title} cover artwork`} /> : <div className="cover-placeholder"><span className="cover-monogram">A.</span><span className="cover-title">{song.title}</span></div>}
          </div>
          <figcaption className="cover-caption-title">{song.title}</figcaption>
        </figure>
        <section className="lyrics-section" aria-label="Track lyrics">
          <button className="lyrics-disclosure-trigger" type="button" aria-expanded={lyricsOpen} onClick={() => setLyricsOpen(open => !open)}>
            <span className="lyrics-preview">{song.lyrics.slice(0, 150)}{song.lyrics.length > 150 ? '…' : ''}</span>
            <span className="lyrics-toggle-label">{lyricsOpen ? 'CLOSE LYRICS' : 'READ FULL LYRICS'}<span className={lyricsOpen ? 'is-open' : ''} aria-hidden="true">⌄</span></span>
          </button>
          <div className={`lyrics-expand ${lyricsOpen ? 'is-open' : ''}`} aria-hidden={!lyricsOpen}><div className="lyrics-full"><p>{song.lyrics}</p></div></div>
        </section>
      </div>
      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>{playing ? 'SOUND IN MOTION' : 'MADE TO BE HEARD'}</span></footer>
    </main>
  )
}

function PlaceholderPage({ title }) {
  return <main className="not-found"><SiteHeader /><p className="eyebrow">ARTIST WEBSITE</p><h1>{title}</h1><Link to="/music">EXPLORE MUSIC ↗</Link></main>
}

export default function App() {
  return <><ScrollToTop /><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/music" element={<MusicPage />} />
    <Route path="/music/:slug" element={<SongDetailPage />} />
    <Route path="/about" element={<PlaceholderPage title="ABOUT THE ARTIST" />} />
    <Route path="/contact" element={<PlaceholderPage title="CONTACT" />} />
    <Route path="*" element={<HomePage />} />
  </Routes></>
}
