import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useParams } from 'react-router-dom'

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

function AudioReactiveBackground({ audioRef, playing }) {
  const canvasRef = useRef(null)
  const analyserRef = useRef(null)
  const contextRef = useRef(null)
  const frameRef = useRef(0)
  const dataRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let width = 0
    let height = 0
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.7)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      const data = dataRef.current
      let energy = 0
      if (data && playing) {
        for (let i = 0; i < data.length; i++) energy += data[i]
        energy = energy / data.length / 255
      }
      const pulse = playing ? energy : 0.035
      const cx = width * 0.52
      const cy = height * 0.48
      const base = Math.min(width, height) * (0.19 + pulse * 0.19)
      const glow = ctx.createRadialGradient(cx, cy, base * 0.08, cx, cy, base * 2.8)
      glow.addColorStop(0, `rgba(190,190,190,${0.10 + pulse * 0.25})`)
      glow.addColorStop(.35, `rgba(105,105,105,${0.08 + pulse * 0.18})`)
      glow.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)
      for (let ring = 0; ring < 5; ring++) {
        const radius = base * (0.7 + ring * 0.36 + pulse * 0.8)
        ctx.beginPath()
        ctx.ellipse(cx, cy, radius * (1.1 + ring * .04), radius * .72, ring * .12, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(220,220,220,${(playing ? .12 : .055) * (1 - ring * .13)})`
        ctx.lineWidth = 1
        ctx.stroke()
      }
      if (data && playing) {
        const bars = 72
        for (let i = 0; i < bars; i++) {
          const value = data[Math.floor(i / bars * data.length)] / 255
          const angle = i / bars * Math.PI * 2
          const inner = base * 1.12
          const outer = inner + value * base * 1.1
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner)
          ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer)
          ctx.strokeStyle = `rgba(235,235,235,${.18 + value * .48})`
          ctx.lineWidth = 1.4
          ctx.stroke()
        }
      }
      frameRef.current = requestAnimationFrame(draw)
    }
    draw()
    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [playing])

  const connectAudio = async () => {
    const audio = audioRef.current
    if (!audio || analyserRef.current) return
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const analyser = context.createAnalyser()
    analyser.fftSize = 256
    const source = context.createMediaElementSource(audio)
    source.connect(analyser)
    analyser.connect(context.destination)
    await context.resume()
    contextRef.current = context
    analyserRef.current = analyser
    dataRef.current = new Uint8Array(analyser.frequencyBinCount)
    const update = () => {
      if (!analyserRef.current || !dataRef.current) return
      analyserRef.current.getByteFrequencyData(dataRef.current)
      requestAnimationFrame(update)
    }
    update()
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const onPlay = () => connectAudio().catch(() => {})
    audio.addEventListener('play', onPlay)
    return () => audio.removeEventListener('play', onPlay)
  }, [audioRef])

  return <canvas className="audio-visualizer" ref={canvasRef} aria-hidden="true" />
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
    const loaded = () => setDuration(audio.duration || 0)
    const ended = () => setPlaying(false)
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('loadedmetadata', loaded)
    audio.addEventListener('ended', ended)
    audio.addEventListener('error', () => setError('Add this song audio file to public/audio to enable playback.'))
    return () => {
      audio.removeEventListener('timeupdate', update)
      audio.removeEventListener('loadedmetadata', loaded)
      audio.removeEventListener('ended', ended)
    }
  }, [song])

  if (!song) return <main className="not-found"><SiteHeader /><h1>Track not found.</h1><Link to="/music">Back to music ↗</Link></main>

  const togglePlayback = async () => {
    const audio = audioRef.current
    if (!audio) return
    setError('')
    if (playing) {
      audio.pause()
      setPlaying(false)
    } else {
      try {
        await audio.play()
        setPlaying(true)
      } catch {
        setError('Audio file not found yet. Add the MP3 at ' + song.audio + '.')
      }
    }
  }
  const format = value => {
    if (!Number.isFinite(value)) return '00:00'
    return `${Math.floor(value / 60).toString().padStart(2, '0')}:${Math.floor(value % 60).toString().padStart(2, '0')}`
  }

  return (
    <main className={`song-page ${playing ? 'is-playing' : ''}`}>
      <AudioReactiveBackground audioRef={audioRef} playing={playing} />
      <SiteHeader />
      <div className="song-content">
        <Link className="back-link" to="/music">← ALL SINGLES</Link>
        <section className="song-layout">
          <div className="song-artwork">
            <div className="artwork-orbit orbit-one" />
            <div className="artwork-orbit orbit-two" />
            <div className="artwork-core"><span>{song.title}</span><small>ORIGINAL SINGLE</small></div>
            <span className="artwork-caption">SEY / AUDIO ARCHIVE</span>
          </div>
          <div className="song-info">
            <p className="eyebrow">SINGLE / {song.releaseDate}</p>
            <h1>{song.title}<span className="heading-dot">.</span></h1>
            <p className="song-artist">{song.artist}</p>
            <p className="song-description">{song.description}</p>
            <div className="player-panel">
              <audio ref={audioRef} src={song.audio} preload="metadata" />
              <button className="play-button" onClick={togglePlayback} aria-label={playing ? 'Pause song' : 'Play song'}>
                {playing ? 'Ⅱ' : '▶'}
              </button>
              <div className="player-track">
                <div className="player-times"><span>{format(currentTime)}</span><span>{duration ? format(duration) : song.duration}</span></div>
                <input aria-label="Song progress" type="range" min="0" max={duration || 100} value={duration ? currentTime : 0} onChange={e => { if (audioRef.current && duration) audioRef.current.currentTime = Number(e.target.value) }} />
              </div>
              <span className="player-label">{playing ? 'NOW PLAYING' : 'LISTEN'}</span>
            </div>
            {error && <p className="audio-error" role="status">{error}</p>}
            <div className="song-meta">
              <div><span>RELEASE DATE</span><strong>{song.releaseDate}</strong></div>
              <div><span>FORMAT</span><strong>Single</strong></div>
              <div><span>DURATION</span><strong>{duration ? format(duration) : song.duration}</strong></div>
            </div>
            <div className="song-actions">
              <a href={song.audio} download>DOWNLOAD TRACK ↗</a>
              {song.links.map(link => <a href={link.url} target="_blank" rel="noreferrer" key={link.label}>{link.label.toUpperCase()} ↗</a>)}
            </div>
          </div>
        </section>
        <section className="lyrics-section">
          <div><p className="eyebrow">THE WORDS</p><h2>Lyrics<span className="heading-dot">.</span></h2></div>
          <p>{song.lyrics}</p>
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
