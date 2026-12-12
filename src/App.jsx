import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'
import AudioReactiveScene from './components/AudioReactiveScene.jsx'

const songs = [
  {
    slug: 'track-01',
    title: 'Track 01',
    artist: 'Artist Name',
    releaseDate: 'Release date',
    duration: '--:--',
    description: 'Add the official description for this single in the song data.',
    lyrics: 'Lyrics will appear here when they are added.',
    cover: '',
    audio: '/audio/track-01.mp3',
    links: [],
  },
  {
    slug: 'track-02',
    title: 'Track 02',
    artist: 'Artist Name',
    releaseDate: 'Release date',
    duration: '--:--',
    description: 'Add the official description for this single in the song data.',
    lyrics: 'Lyrics will appear here when they are added.',
    cover: '',
    audio: '/audio/track-02.mp3',
    links: [],
  },
  {
    slug: 'track-03',
    title: 'Track 03',
    artist: 'Artist Name',
    releaseDate: 'Release date',
    duration: '--:--',
    description: 'Add the official description for this single in the song data.',
    lyrics: 'Lyrics will appear here when they are added.',
    cover: '',
    audio: '/audio/track-03.mp3',
    links: [],
  },
]

function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="wordmark" to="/">ARTIST<span>®</span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
        <Link className="active" to="/music">Music</Link>
        <Link to="/contact">Contact</Link>
      </nav>
      <span className="header-index">INDEPENDENT MUSIC</span>
    </header>
  )
}

function MusicPage() {
  const [query, setQuery] = useState('')
  const filtered = songs.filter(song => song.title.toLowerCase().includes(query.toLowerCase()))
  return (
    <main className="music-page page-shell">
      <SiteHeader />
      <section className="music-intro">
        <p className="eyebrow">THE DISCOGRAPHY / 001—003</p>
        <h1>Music<span className="heading-dot">.</span></h1>
        <div className="intro-bottom">
          <p>A collection of singles.<br />Listen closely.</p>
          <label className="search-box">
            <span>SEARCH TRACKS</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by title..." />
            <span className="search-mark">↗</span>
          </label>
        </div>
      </section>
      <section className="track-list" aria-label="Singles">
        <div className="list-heading"><span>TRACK</span><span>RELEASE</span><span>TYPE</span><span>OPEN</span></div>
        {filtered.map((song, index) => (
          <Link className="track-row" to={`/music/${song.slug}`} key={song.slug}>
            <span className="track-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="track-title-wrap">
              <span className="track-title">{song.title}</span>
              <span className="track-artist">{song.artist}</span>
            </span>
            <span className="track-release">{song.releaseDate}</span>
            <span className="track-type">SINGLE</span>
            <span className="track-open">↗</span>
          </Link>
        ))}
        {filtered.length === 0 && <p className="empty-state">No tracks match that search.</p>}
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
  const [error, setError] = useState('')

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => setCurrentTime(audio.currentTime || 0)
    const loaded = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => setPlaying(false)
    const failed = () => setError('This track is not available yet. Add its audio file to the music library.')
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', loaded)
    audio.addEventListener('durationchange', loaded)
    audio.addEventListener('ended', ended)
    audio.addEventListener('error', failed)
    return () => {
      audio.removeEventListener('timeupdate', update)
      audio.removeEventListener('loadedmetadata', loaded)
      audio.removeEventListener('durationchange', loaded)
      audio.removeEventListener('ended', ended)
      audio.removeEventListener('error', failed)
    }
  }, [song])

  useEffect(() => {
    setPlaying(false)
    setCurrentTime(0)
    setDuration(0)
    setError('')
  }, [slug])

  if (!song) return <main className="not-found"><SiteHeader /><h1>Track not found.</h1><Link to="/music">Back to music ↗</Link></main>

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return
    setError('')
    if (!audio.paused) {
      audio.pause()
      setPlaying(false)
    } else {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setError('Audio file not found. Add the MP3 file at ' + song.audio + '.')
      }
    }
  }

  const format = value => {
    if (!Number.isFinite(value)) return '00:00'
    return `${Math.floor(value / 60).toString().padStart(2, '0')}:${Math.floor(value % 60).toString().padStart(2, '0')}`
  }

  return (
    <main className="song-page">
      <section className="song-hero">
        <AudioReactiveScene audioRef={audioRef} playing={playing} trackKey={song.slug} />
        <div className="hero-shade" />
        <SiteHeader />
        <div className="hero-control-row">
          <span className="eyebrow">NOW IN FOCUS / SINGLE</span>
          <span className="hero-track-index">01 — 03</span>
        </div>
        <div className="hero-title-block">
          <p className="hero-kicker">AN IMMERSIVE LISTENING EXPERIENCE</p>
          <h1>{song.title}<span className="heading-dot">.</span></h1>
          <p className="hero-artist">{song.artist}</p>
        </div>
        <div className="hero-player-wrap">
          <div className="hero-player">
            <button className="play-button" onClick={togglePlayback} aria-label={playing ? 'Pause song' : 'Play song'}>
              {playing ? 'Ⅱ' : '▶'}
            </button>
            <div className="player-track">
              <div className="player-times"><span>{format(currentTime)}</span><span>{duration ? format(duration) : song.duration}</span></div>
              <input
                aria-label="Song progress"
                type="range"
                min="0"
                max={duration || 100}
                value={duration ? Math.min(currentTime, duration) : 0}
                onChange={event => {
                  if (audioRef.current && duration) audioRef.current.currentTime = Number(event.target.value)
                }}
              />
            </div>
            <span className="player-state">{playing ? 'PLAYING' : 'PLAY'}</span>
            <a className="download-button" href={song.audio} download aria-label="Download track">↓ <span>DOWNLOAD</span></a>
          </div>
          {error && <p className="audio-error" role="status">{error}</p>}
        </div>
        <div className="hero-bottom-note"><span>SCROLL TO EXPLORE</span><span className="scroll-line" /></div>
      </section>

      <audio key={song.slug} ref={audioRef} src={song.audio} preload="metadata" />

      <div className="song-lower-content">
        <section className="song-details-section">
          <div className="song-description-block">
            <p className="eyebrow">THE STORY / 01</p>
            <h2>Behind<br />the sound<span className="heading-dot">.</span></h2>
            <p className="song-description">{song.description}</p>
            <div className="song-meta">
              <div><span>RELEASE DATE</span><strong>{song.releaseDate}</strong></div>
              <div><span>FORMAT</span><strong>Single</strong></div>
              <div><span>DURATION</span><strong>{duration ? format(duration) : song.duration}</strong></div>
            </div>
            <div className="song-actions">
              {song.links.map(link => <a href={link.url} target="_blank" rel="noreferrer" key={link.label}>{link.label.toUpperCase()} ↗</a>)}
            </div>
          </div>

          <figure className="song-cover-card">
            <div className="song-cover-frame">
              {song.cover ? (
                <img src={song.cover} alt={`${song.title} cover artwork`} />
              ) : (
                <div className="cover-placeholder">
                  <span className="cover-monogram">A.</span>
                  <span className="cover-title">{song.title}</span>
                  <span className="cover-subtitle">ORIGINAL SINGLE / ARTWORK</span>
                </div>
              )}
            </div>
            <figcaption><span>OFFICIAL ARTWORK</span><span>{song.title.toUpperCase()}</span></figcaption>
          </figure>
        </section>

        <section className="lyrics-section">
          <div className="lyrics-heading">
            <p className="eyebrow">WORDS & MEANING / 02</p>
            <h2>Lyrics<span className="heading-dot">.</span></h2>
          </div>
          <div className="lyrics-copy">
            <p>{song.lyrics}</p>
          </div>
        </section>
      </div>

      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>{playing ? 'SOUND IN MOTION' : 'MADE TO BE HEARD'}</span></footer>
    </main>
  )
}

function PlaceholderPage({ title }) {
  return <main className="not-found"><SiteHeader /><p className="eyebrow">ARTIST WEBSITE</p><h1>{title}</h1><Link to="/music">Explore music ↗</Link></main>
}

export default function App() {
  return (
    <Routes>
      <Route path="/music" element={<MusicPage />} />
      <Route path="/music/:slug" element={<SongDetailPage />} />
      <Route path="/about" element={<PlaceholderPage title="About." />} />
      <Route path="/contact" element={<PlaceholderPage title="Contact." />} />
      <Route path="*" element={<MusicPage />} />
    </Routes>
  )
}
