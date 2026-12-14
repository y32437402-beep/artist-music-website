import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import AudioReactiveScene from './components/AudioReactiveScene.jsx'

const songs = [
  {
    slug: 'track-01',
    title: 'قطعه ۰۱',
    releaseDate: 'تاریخ انتشار',
    duration: '--:--',
    description: 'توضیحات این آهنگ به‌زودی اضافه می‌شود.',
    lyrics: 'متن این آهنگ به‌زودی اضافه می‌شود.',
    cover: '',
    audio: 'https://assets.codepen.io/7558/kosikk-slow-motion.ogg',
    links: [],
  },
  {
    slug: 'track-02',
    title: 'قطعه ۰۲',
    releaseDate: 'تاریخ انتشار',
    duration: '--:--',
    description: 'توضیحات این آهنگ به‌زودی اضافه می‌شود.',
    lyrics: 'متن این آهنگ به‌زودی اضافه می‌شود.',
    cover: '',
    audio: 'https://assets.codepen.io/7558/kosikk-slow-motion.ogg',
    links: [],
  },
  {
    slug: 'track-03',
    title: 'قطعه ۰۳',
    releaseDate: 'تاریخ انتشار',
    duration: '--:--',
    description: 'توضیحات این آهنگ به‌زودی اضافه می‌شود.',
    lyrics: 'متن این آهنگ به‌زودی اضافه می‌شود.',
    cover: '',
    audio: 'https://assets.codepen.io/7558/kosikk-slow-motion.ogg',
    links: [],
  },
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
  const videoRef = useRef(null)
  const [videoReady, setVideoReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const play = video.play()
    if (play?.catch) play.catch(() => {})
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause()
      setVideoReady(true)
    }
  }, [])

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-media" aria-hidden="true">
          <video
            ref={videoRef}
            className={`home-video ${videoReady ? 'is-ready' : ''}`}
            src="/hero-loop.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            onCanPlay={() => setVideoReady(true)}
          />
          <div className="home-scrim" />
        </div>

        <SiteHeader />

        <div className="home-content">
          <p className="home-eyebrow"><span /> OFFICIAL WEBSITE · MUSIC & STORIES</p>
          <h1 className="home-title">
            MUSIC<br />
            THAT MOVES<br />
            <em>THE SOUL.</em>
          </h1>
          <p className="home-description">
            Enter the world of sound, emotion, and stories.
            Discover the latest releases and explore the music.
          </p>
          <p className="home-persian-line" dir="rtl">
            اینجا خانه‌ی صداها، روایت‌ها و لحظه‌های موسیقی است.
          </p>
          <Link className="home-music-cta" to="/music" dir="rtl">
            <span>رفتن به سمت آهنگ‌ها</span>
            <span className="home-cta-arrow" aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="home-bottom-meta">
          <span>ARTIST — OFFICIAL MUSIC SPACE</span>
          <span>SCROLL TO EXPLORE <i aria-hidden="true">↓</i></span>
        </div>
      </section>
    </main>
  )
}

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [location.pathname, location.search, location.hash])
  return null
}

function MusicPage() {
  const [query, setQuery] = useState('')
  const filtered = songs.filter(song => song.title.toLowerCase().includes(query.toLowerCase()))
  return (
    <main className="music-page page-shell">
      <SiteHeader />
      <section className="music-intro" dir="rtl">
        <p className="eyebrow">مجموعه آهنگ‌ها / ۰۰۱—۰۰۳</p>
        <h1 dir="rtl">موسیقی<span className="heading-dot">.</span></h1>
        <div className="intro-bottom">
          <p>مجموعه‌ای از تک‌آهنگ‌ها.<br />با دقت گوش کنید.</p>
          <label className="search-box">
            <span>جست‌وجوی آهنگ</span>
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="جست‌وجو بر اساس نام..." />
            <span className="search-mark">↗</span>
          </label>
        </div>
      </section>
      <section className="track-list" aria-label="فهرست آهنگ‌ها">
        <div className="list-heading"><span>آهنگ</span><span>انتشار</span><span>نوع</span><span>مشاهده</span></div>
        {filtered.map((song, index) => (
          <Link className="track-row" to={`/music/${song.slug}`} key={song.slug}>
            <span className="track-number">{String(index + 1).padStart(2, '0')}</span>
            <span className="track-title-wrap">
              <span className="track-title">{song.title}</span>
            </span>
            <span className="track-release">{song.releaseDate}</span>
            <span className="track-type">تک‌آهنگ</span>
            <span className="track-open">↗</span>
          </Link>
        ))}
        {filtered.length === 0 && <p className="empty-state">آهنگی با این عنوان پیدا نشد.</p>}
      </section>
      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>برای شنیده‌شدن</span></footer>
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
  const [lyricsOpen, setLyricsOpen] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => setCurrentTime(audio.currentTime || 0)
    const loaded = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const ended = () => setPlaying(false)
    const failed = () => { setPlaying(false); setError('این آهنگ هنوز در دسترس نیست.') }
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

  if (!song) return <main className="not-found"><SiteHeader /><h1>آهنگ پیدا نشد.</h1><Link to="/music">بازگشت به آهنگ‌ها ↗</Link></main>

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
        setError('فایل صوتی این آهنگ پیدا نشد: ' + song.audio + '.')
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
        <SiteHeader song />
        <AudioReactiveScene audioRef={audioRef} playing={playing} onTogglePlayback={togglePlayback} trackKey={song.slug} />
        <div className="hero-shade" />
        <div className="hero-title-block">
          <p className="hero-kicker">هنرِ شنیدن</p>
          <h1 dir="rtl">{song.title}<span className="heading-dot">.</span></h1>
        </div>
        <div className="hero-player-wrap">
          <div className="hero-player">
            <button
              className="player-play-toggle"
              onClick={togglePlayback}
              aria-label={playing ? 'توقف پخش' : 'پخش آهنگ'}
              title={playing ? 'توقف' : 'پخش'}
            >
              <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
            </button>
            <div className="player-track">
              <div className="player-times"><span>{format(currentTime)}</span><span>{duration ? format(duration) : song.duration}</span></div>
              <input
                className="player-seek"
                type="range"
                min="0"
                max={duration || 0}
                step="0.1"
                value={Math.min(currentTime, duration || 0)}
                disabled={!duration}
                aria-label="جابه‌جایی در آهنگ"
                onChange={event => {
                  const nextTime = Number(event.target.value)
                  if (audioRef.current) {
                    audioRef.current.currentTime = nextTime
                    setCurrentTime(nextTime)
                  }
                }}
              />
            </div>
            <a className="download-button" href={song.audio} download={`${song.slug}.ogg`} aria-label="دانلود آهنگ">↓ <span>دانلود</span></a>
          </div>
          {error && <p className="audio-error" role="status">{error}</p>}
        </div>
        <div className="hero-bottom-note"><span className="scroll-line" /></div>
      </section>

      <audio ref={audioRef} src={song.audio} crossOrigin="anonymous" preload="metadata" />

      <div className="song-lower-content" dir="rtl">
        <figure className="song-cover-card">
          
          <div className="song-cover-frame">
            {song.cover ? (
              <img src={song.cover} alt={`تصویر جلد ${song.title}`} />
            ) : (
              <div className="cover-placeholder">
                <span className="cover-monogram">A.</span>
                <span className="cover-title">{song.title}</span>
              </div>
            )}
          </div>
          <figcaption className="cover-caption-title">{song.title}</figcaption>
        </figure>

        <section className="lyrics-section" aria-label="متن آهنگ">
          <button
            className="lyrics-disclosure-trigger"
            type="button"
            aria-expanded={lyricsOpen}
            onClick={() => setLyricsOpen(open => !open)}
          >
            <span className="lyrics-preview">{song.lyrics.slice(0, 150)}{song.lyrics.length > 150 ? '…' : ''}</span>
            <span className="lyrics-toggle-label">
              {lyricsOpen ? 'بستن متن آهنگ' : 'برای خواندن ادامهٔ متن بزنید'}
              <span className={lyricsOpen ? 'is-open' : ''} aria-hidden="true">⌄</span>
            </span>
          </button>
          <div className={`lyrics-expand ${lyricsOpen ? 'is-open' : ''}`} aria-hidden={!lyricsOpen}>
            <div className="lyrics-full"><p>{song.lyrics}</p></div>
          </div>
        </section>
      </div>

      <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>{playing ? 'صدا در حرکت' : 'برای شنیده‌شدن'}</span></footer>
    </main>
  )
}

function PlaceholderPage({ title }) {
  return <main className="not-found"><SiteHeader /><p className="eyebrow">وب‌سایت هنرمند</p><h1>{title}</h1><Link to="/music">رفتن به آهنگ‌ها ↗</Link></main>
}

export default function App() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/music" element={<MusicPage />} />
      <Route path="/music/:slug" element={<SongDetailPage />} />
      <Route path="/about" element={<PlaceholderPage title="درباره هنرمند" />} />
      <Route path="/contact" element={<PlaceholderPage title="ارتباط با ما" />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
    </>
  )
}
