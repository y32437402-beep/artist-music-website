import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import AudioReactiveScene from './components/AudioReactiveScene.jsx'
import { Swiper, SwiperSlide } from 'swiper/react'
import { EffectCoverflow } from 'swiper/modules'
import 'swiper/css'

const songs = [
  { slug: 'track-01', title: 'TRACK 01', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/d3ca28bf-e1b7-467e-a00b-c7785be8e397', audio: '', links: [] },
  { slug: 'track-02', title: 'TRACK 02', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/1afe4c6a-0287-43f0-9076-92f8be49d9dc', audio: '', links: [] },
  { slug: 'track-03', title: 'SLOW MOTION', releaseDate: 'CodePen audio reference', duration: '--:--', description: 'The original KOSIKK — Slow Motion audio used by the Music Reactive Shader experience.', lyrics: 'Instrumental track.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/abaa23bd-8c93-4219-a3ef-0d0cb6f12566', audio: 'https://assets.codepen.io/7558/kosikk-slow-motion.ogg', links: [] },
  { slug: 'track-04', title: 'TRACK 04', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/bd9bcc80-a9ab-4d54-a460-ffdb77f22a72', audio: '', links: [] },
  { slug: 'track-05', title: 'MIDNIGHT ECHO', releaseDate: 'Release date', duration: '--:--', description: 'A sample release added to test the audio player and reactive visualizer.', lyrics: 'Sample lyrics will be added when the final release is ready.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/18bc2436-740b-44c4-9dd8-fd7be51a07ad', audio: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', links: [] },
  { slug: 'track-06', title: 'TRACK 06', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/4c5c1727-8b32-48c1-91de-b0496ccf10f6', audio: '', links: [] },
  { slug: 'track-07', title: 'TRACK 07', releaseDate: 'Release date', duration: '--:--', description: 'Details for this track will be added soon.', lyrics: 'Lyrics will be added soon.', cover: 'https://github.com/ecemgo/mini-samples-great-tricks/assets/13468728/23e440e5-a0fa-4a85-8175-bcc485a20ee6', audio: '', links: [] },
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
      {!song && <span className="header-index">INDEPENDENT ARTIST</span>}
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
  const navigate=useNavigate()
  const [query,setQuery]=useState('')
  const [activeIndex,setActiveIndex]=useState(0)
  const [notFound,setNotFound]=useState(false)
  const [playing,setPlaying]=useState(false)
  const [currentTime,setCurrentTime]=useState(0)
  const [duration,setDuration]=useState(0)
  const swiperRef=useRef(null),audioRef=useRef(null),playingRef=useRef(false),musicSectionRef=useRef(null),albumCoverRef=useRef(null),searchTimerRef=useRef(null),scrollTimerRef=useRef(null)
  const activeSong=songs[activeIndex]||songs[0]
  useEffect(()=>{playingRef.current=playing},[playing])
  useEffect(()=>{
    const audio=audioRef.current;if(!audio)return
    const onTime=()=>setCurrentTime(audio.currentTime||0)
    const onMeta=()=>setDuration(Number.isFinite(audio.duration)?audio.duration:0)
    const onEnded=()=>{const next=(activeIndex+1)%songs.length;setPlaying(false);setActiveIndex(next);swiperRef.current?.slideTo(next)}
    audio.addEventListener('timeupdate',onTime);audio.addEventListener('loadedmetadata',onMeta);audio.addEventListener('durationchange',onMeta);audio.addEventListener('ended',onEnded)
    return()=>{audio.removeEventListener('timeupdate',onTime);audio.removeEventListener('loadedmetadata',onMeta);audio.removeEventListener('durationchange',onMeta);audio.removeEventListener('ended',onEnded)}
  },[activeIndex])
  const format=v=>`${Math.floor((v||0)/60).toString().padStart(2,'0')}:${Math.floor((v||0)%60).toString().padStart(2,'0')}`
  const changeTrack=index=>{
    if(index===activeIndex)return
    const keepPlaying=playingRef.current
    if(audioRef.current){audioRef.current.pause();audioRef.current.currentTime=0}
    setCurrentTime(0);setDuration(0);setActiveIndex(index);setPlaying(false)
    if(swiperRef.current&&swiperRef.current.realIndex!==index)swiperRef.current.slideToLoop(index)
    if(keepPlaying){window.setTimeout(async()=>{const audio=audioRef.current;if(audio&&songs[index]?.audio){try{await audio.play();setPlaying(true)}catch{setPlaying(false)}}},80)}
  }
  useEffect(()=>()=>{if(searchTimerRef.current)window.clearTimeout(searchTimerRef.current);if(scrollTimerRef.current)window.clearTimeout(scrollTimerRef.current)},[])
  const search=value=>{
    setQuery(value)
    if(searchTimerRef.current)window.clearTimeout(searchTimerRef.current)
    setNotFound(false)
    if(!value.trim())return
    searchTimerRef.current=window.setTimeout(()=>{
      const term=value.trim().toLowerCase()
      const found=songs.findIndex(s=>s.title.toLowerCase().includes(term)||s.slug.toLowerCase().includes(term))
      if(found<0){setNotFound(true);return}
      setNotFound(false)
      const target=albumCoverRef.current
      // Dismiss the mobile keyboard first, then use native smooth scrolling.
      if(document.activeElement instanceof HTMLElement) document.activeElement.blur()
      if(scrollTimerRef.current) window.clearTimeout(scrollTimerRef.current)
      scrollTimerRef.current=window.setTimeout(()=>{
        if(target) target.scrollIntoView({behavior:'smooth',block:'start'})
        window.setTimeout(()=>{
          if(!swiperRef.current)return
          swiperRef.current.slideToLoop(found,700)
          changeTrack(found)
        },750)
      },260)
    },1000)
  }

  const toggle=async()=>{
    const audio=audioRef.current;if(!audio||!activeSong.audio)return
    try{if(audio.paused){await audio.play();setPlaying(true)}else{audio.pause();setPlaying(false)}}catch{setPlaying(false)}
  }
  const step=direction=>changeTrack((activeIndex+direction+songs.length)%songs.length)
  return <main className="music-page page-shell">
    <SiteHeader/>
    <section className="music-intro" dir="ltr">
      <p className="eyebrow">MUSIC COLLECTION / {String(songs.length).padStart(3,'0')}</p>
      <h1>MUSIC<span className="heading-dot">.</span></h1>
      <div className="intro-bottom"><p>A collection of independent releases.<br/>Listen closely.</p></div>
    </section>
    <section ref={musicSectionRef} className="music-reference-layout" aria-label="Music player">
      <div className="album-cover" ref={albumCoverRef}>
        <Swiper className="music-swiper" modules={[EffectCoverflow]} effect="coverflow" centeredSlides initialSlide={3} slidesPerView="auto" grabCursor spaceBetween={40} speed={650} loop={songs.length>2}
          coverflowEffect={{rotate:25,stretch:0,depth:50,modifier:1,slideShadows:false}}
          onSwiper={swiper=>{swiperRef.current=swiper;swiper.slideToLoop(activeIndex,0)}}
          onSlideChange={swiper=>{const index=swiper.realIndex;if(index!==activeIndex){const keep=playingRef.current;if(audioRef.current){audioRef.current.pause();audioRef.current.currentTime=0}setCurrentTime(0);setDuration(0);setActiveIndex(index);setPlaying(false);if(keep&&songs[index]?.audio){const audio=audioRef.current;window.setTimeout(()=>audio?.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false)),100)}}}}>
          {songs.map((song,index)=><SwiperSlide className="music-swiper-slide" key={song.slug}>
            <button className="music-cover-button" type="button" onClick={()=>{if(index===activeIndex)navigate(`/music/${song.slug}`);else changeTrack(index)}} aria-label={index===activeIndex?`Open ${song.title}`:`Select ${song.title}`}>
              <span className={`music-cover-art music-cover-art-${index%3}`}>
                {song.cover?<img src={song.cover} alt=""/>:<span className="music-cover-monogram">A<span>.</span></span>}
                <span className="music-cover-overlay"><span className="music-cover-open">↗</span></span>
                <span className="music-cover-number">{String(index+1).padStart(2,'0')}</span>
              </span>
            </button>
          </SwiperSlide>)}
        </Swiper>
      </div>
      <div className="music-player music-reference-player" dir="ltr">
        <h2>{activeSong.title}</h2><p>Independent release</p>
        <audio ref={audioRef} src={activeSong.audio||undefined} preload="metadata"/>
        <input className="music-reference-progress" type="range" min="0" max={duration||0} step=".1" value={Math.min(currentTime,duration||0)} disabled={!duration} onChange={e=>{if(audioRef.current){audioRef.current.currentTime=Number(e.target.value);setCurrentTime(Number(e.target.value))}}} aria-label="Track progress"/>
        <div className="music-reference-time"><span>{format(currentTime)}</span><span>{duration?format(duration):activeSong.duration}</span></div>
        <div className="controls">
          <button className="backward" type="button" onClick={()=>step(-1)} aria-label="Previous track">‹</button>
          <button className="play-pause-btn" type="button" onClick={toggle} disabled={!activeSong.audio} aria-label={playing?'Pause':'Play'}>{playing?'Ⅱ':'▶'}</button>
          <button className="forward" type="button" onClick={()=>step(1)} aria-label="Next track">›</button>
        </div>
      </div>
      <label className="coverflow-search"><span>SEARCH TRACKS</span><input value={query} onChange={e=>search(e.target.value)} placeholder="Search by title..." aria-label="Search tracks"/><span className="coverflow-search-icon">⌕</span></label>
      {notFound&&<p className="coverflow-not-found" role="status">پیدا نشد</p>}
    </section>
    <footer className="page-footer"><span>© {new Date().getFullYear()} ARTIST</span><span>MADE TO BE HEARD</span></footer>
  </main>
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
          <p className="hero-kicker">FIND BEAUTY IN THE SPACE BETWEEN SOUND</p>
          <h1 className="track-name-title" dir="ltr">{song.title}<span className="heading-dot">.</span></h1>
          <p className="hero-artist">MUSIC BY KOSIKK · AUDIO REACTIVE EXPERIENCE</p>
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
        <div className="hero-bottom-note"><span className="scroll-line" /><span>SCROLL TO EXPLORE</span></div>
      </section>
      <audio ref={audioRef} src={song.audio || undefined} crossOrigin="anonymous" preload="auto" loop={song.slug === "track-03"} />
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
  const location = useLocation()
  return <>
    <ScrollToTop />
    <div key={location.pathname} className="route-transition">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/music" element={<MusicPage />} />
        <Route path="/music/:slug" element={<SongDetailPage />} />
        <Route path="/about" element={<PlaceholderPage title="ABOUT THE ARTIST" />} />
        <Route path="/contact" element={<PlaceholderPage title="CONTACT" />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </div>
  </>
}
