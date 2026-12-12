import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`

const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;
  uniform float uHigh;
  uniform float uPlaying;
  uniform vec2 uMouse;

  float lineGlow(float y, float center, float width) {
    float d = abs(y - center);
    return exp(-d * d / max(width * width, 0.00001));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = vUv;
    vec2 p = uv;
    p.x *= uResolution.x / max(uResolution.y, 1.0);

    float t = uTime;
    float active = smoothstep(0.0, 1.0, uPlaying);
    float bass = uBass * active;
    float mid = uMid * active;
    float high = uHigh * active;

    vec3 color = mix(vec3(0.012, 0.012, 0.014), vec3(0.055, 0.032, 0.022), uv.y);
    color += vec3(0.025, 0.018, 0.014) * exp(-length((uv - vec2(0.52, 0.52)) * vec2(1.0, 1.5)) * 3.2);

    float idle = 0.006 + 0.008 * sin(t * 0.35);
    float waveA = 0.50 + sin(p.x * 4.0 + t * 0.55) * (idle + bass * 0.12)
      + sin(p.x * 11.0 - t * 1.3) * (0.003 + bass * 0.025);
    float waveB = 0.49 + sin(p.x * 5.0 - t * 0.42) * (idle + mid * 0.085)
      + sin(p.x * 17.0 + t * 1.1) * (0.003 + mid * 0.018);
    float waveC = 0.51 + sin(p.x * 6.5 + t * 0.3) * (idle + high * 0.055)
      + sin(p.x * 22.0 - t * 1.8) * (0.002 + high * 0.014);

    float a = lineGlow(uv.y, waveA, 0.0025 + bass * 0.006);
    float b = lineGlow(uv.y, waveB, 0.0020 + mid * 0.005);
    float c = lineGlow(uv.y, waveC, 0.0018 + high * 0.004);

    float ballX1 = fract(0.18 + t * 0.018);
    float ballX2 = fract(0.76 - t * 0.012);
    float ball1 = exp(-length((uv - vec2(ballX1, waveA)) * vec2(1.0, 1.6)) * 38.0);
    float ball2 = exp(-length((uv - vec2(ballX2, waveB)) * vec2(1.0, 1.6)) * 42.0);

    vec3 warm = vec3(1.0, 0.48, 0.12);
    vec3 rose = vec3(0.96, 0.28, 0.24);
    vec3 amber = vec3(1.0, 0.72, 0.30);
    color += warm * (a * 0.72 + ball1 * (0.35 + bass));
    color += rose * (b * 0.62);
    color += amber * (c * 0.55 + ball2 * (0.25 + mid * 0.7));

    float halo = exp(-abs(uv.y - 0.5) * 5.5) * (0.025 + active * (bass + mid) * 0.035);
    color += vec3(0.8, 0.34, 0.12) * halo;

    float grain = (hash(gl_FragCoord.xy + t * 40.0) - 0.5) * 0.035;
    color += grain;
    float vignette = 1.0 - smoothstep(0.18, 0.95, length((uv - 0.5) * vec2(0.9, 1.05)));
    color *= 0.68 + vignette * 0.32;

    gl_FragColor = vec4(color, 1.0);
  }
`

export default function AudioReactiveScene({ audioRef, playing, trackKey }) {
  const hostRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const contextRef = useRef(null)
  const playingRef = useRef(playing)
  const frequencyDataRef = useRef(null)

  useEffect(() => { playingRef.current = playing }, [playing])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer
    let frame = 0
    let resizeObserver
    let disposed = false
    const clock = new THREE.Clock()
    const audio = audioRef.current

    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
      renderer.setSize(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      host.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const camera = new THREE.Camera()
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uResolution: { value: new THREE.Vector2(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight) },
          uTime: { value: 0 },
          uBass: { value: 0 },
          uMid: { value: 0 },
          uHigh: { value: 0 },
          uPlaying: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        },
      })
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material)
      scene.add(plane)

      const resize = () => {
        if (!renderer || disposed) return
        const width = host.clientWidth || window.innerWidth
        const height = host.clientHeight || window.innerHeight
        renderer.setSize(width, height, false)
        material.uniforms.uResolution.value.set(width, height)
      }
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(host)
      window.addEventListener('resize', resize)

      const connectAudio = async () => {
        if (!audio || disposed) return
        const AudioContextClass = window.AudioContext || window.webkitAudioContext
        if (!AudioContextClass) return
        if (!contextRef.current) contextRef.current = new AudioContextClass()
        if (!sourceRef.current) {
          const analyser = contextRef.current.createAnalyser()
          analyser.fftSize = 1024
          analyser.smoothingTimeConstant = 0.82
          sourceRef.current = contextRef.current.createMediaElementSource(audio)
          sourceRef.current.connect(analyser)
          analyser.connect(contextRef.current.destination)
          analyserRef.current = analyser
          frequencyDataRef.current = new Uint8Array(analyser.frequencyBinCount)
        }
        await contextRef.current.resume()
      }

      const onPlay = () => { connectAudio().catch(() => {}) }
      if (audio) audio.addEventListener('play', onPlay)

      const average = (data, start, end) => {
        if (!data) return 0
        let sum = 0
        let count = 0
        for (let i = start; i < Math.min(end, data.length); i++) {
          sum += data[i] / 255
          count++
        }
        return count ? sum / count : 0
      }

      const render = () => {
        if (disposed) return
        const elapsed = clock.getElapsedTime()
        material.uniforms.uTime.value = elapsed
        material.uniforms.uPlaying.value += ((playingRef.current ? 1 : 0) - material.uniforms.uPlaying.value) * 0.035

        const currentAnalyser = analyserRef.current
        const frequencyData = frequencyDataRef.current
        if (currentAnalyser && frequencyData && audio && !audio.paused) {
          currentAnalyser.getByteFrequencyData(frequencyData)
          const bass = average(frequencyData, 1, 22)
          const mid = average(frequencyData, 22, 105)
          const high = average(frequencyData, 105, 300)
          material.uniforms.uBass.value += (bass - material.uniforms.uBass.value) * 0.2
          material.uniforms.uMid.value += (mid - material.uniforms.uMid.value) * 0.16
          material.uniforms.uHigh.value += (high - material.uniforms.uHigh.value) * 0.13
        } else {
          material.uniforms.uBass.value *= 0.96
          material.uniforms.uMid.value *= 0.96
          material.uniforms.uHigh.value *= 0.96
        }

        renderer.render(scene, camera)
        frame = requestAnimationFrame(render)
      }
      render()

      return () => {
        disposed = true
        cancelAnimationFrame(frame)
        window.removeEventListener('resize', resize)
        if (audio) audio.removeEventListener('play', onPlay)
        resizeObserver?.disconnect()
        plane.geometry.dispose()
        material.dispose()
        renderer?.dispose()
        renderer?.domElement.remove()
      }
    } catch (error) {
      console.warn('Audio visualizer could not initialize:', error)
      renderer?.dispose()
      return undefined
    }
  }, [audioRef, trackKey])

  useEffect(() => {
    const audio = audioRef.current
    if (playing && audio && contextRef.current?.state === 'suspended') {
      contextRef.current.resume().catch(() => {})
    }
  }, [playing, audioRef])

  return <div className="audio-reactive-scene" ref={hostRef} aria-hidden="true" />
}
