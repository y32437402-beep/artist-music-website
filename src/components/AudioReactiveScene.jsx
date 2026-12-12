import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position,1.0); }
`

const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uBass;
uniform float uMid;
uniform float uHigh;
uniform float uKick;
uniform float uBeat;
uniform float uPlaying;

float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123); }
float glowLine(float d,float w){ return exp(-pow(d/max(w,0.0001),2.0)); }
float disc(vec2 p,vec2 c,float r){ return 1.0-smoothstep(r*0.25,r,length(p-c)); }

void main(){
  vec2 uv=vUv;
  vec2 p=uv;
  p.x*=uResolution.x/max(uResolution.y,1.0);
  float t=uTime;
  float active=smoothstep(0.02,0.85,uPlaying);
  float bass=pow(clamp(uBass,0.0,1.0),1.25)*active;
  float mid=pow(clamp(uMid,0.0,1.0),1.2)*active;
  float high=pow(clamp(uHigh,0.0,1.0),1.15)*active;
  float kick=clamp(uKick,0.0,1.0)*active;
  vec3 bg=mix(vec3(40.0,20.0,10.0),vec3(20.0,10.0,5.0),clamp(uv.y*1.65,0.0,1.0))/255.0;
  bg+=vec3(0.045,0.018,0.006)*exp(-length((uv-0.5)*vec2(1.0,1.4))*3.0);
  bg+=vec3(0.018,0.006,0.002)*exp(-length((uv-0.5)*vec2(0.7,2.2))*2.0);
  float idle=0.009*sin(p.x*4.5+t*0.22);
  float speed=mix(0.1,1.0,active);
  float bp=bass*bass*0.4, mp=mid*mid*0.5, hp=high*high*0.4, kp=kick*kick*0.9;
  float bounce=uBeat*0.15*active;
  float amp=mix(idle,0.012+0.035*bp+0.055*kp,active);
  float harmonic=active*(0.045*sin(p.x*44.0-t*1.8)*bp+0.035*sin(p.x*72.6+t*2.1)*mp+0.024*sin(p.x*112.2-t*2.7)*hp);
  float base=0.5+0.012*sin(p.x*6.25+t*speed);
  float travel=kick*0.035*sin(15.0*(p.x-t*0.5));
  float a=base+amp*sin(88.0*p.x-t*(1.5*speed+bp*5.0+kp*5.0))+harmonic+travel-bounce;
  float b=0.5+idle*0.8+amp*0.72*sin(110.0*p.x+t*(2.0*speed+mp*6.0))*sin(t*2.0*speed)-harmonic*0.8-bounce*0.5+mp*0.018*sin(p.x*15.0-t*1.5);
  float c=0.5+idle*1.2+amp*0.55*sin(132.0*p.x+t*(2.5*speed+hp*8.0))*sin((t+0.1)*2.5*speed)-harmonic*0.45-bounce*0.3+hp*0.012*sin(p.x*20.0-t);
  float aa=max(1.5/max(uResolution.y,1.0),0.0012);
  float ga=glowLine(uv.y-a,aa*(1.3+bp*2.0+kp*2.0));
  float gb=glowLine(uv.y-b,aa*(1.0+mp*1.5));
  float gc=glowLine(uv.y-c,aa*(0.9+hp*1.3));
  vec3 gold=mix(vec3(1.0,0.78,0.0),vec3(1.0,0.88,0.34),kick*0.55);
  vec3 coral=vec3(1.0,0.39,0.39);
  vec3 amber=vec3(1.0,0.59,0.2);
  vec3 color=bg;
  color+=mix(gold,vec3(1.0,0.32,0.0),clamp(abs(uv.y-a)*15.0,0.0,1.0))*ga*(0.7+0.5*bp+0.7*kp);
  color+=mix(coral,vec3(0.78,0.18,0.18),clamp(abs(uv.y-b)*13.0,0.0,1.0))*gb*(0.56+0.35*mp);
  color+=mix(amber,vec3(0.78,0.39,0.0),clamp(abs(uv.y-c)*12.0,0.0,1.0))*gc*(0.5+0.35*hp);
  float ax=0.2+0.1*sin(t*0.2*speed)*mp;
  float bx=0.8-0.1*sin(t*0.3*speed)*mp;
  float cx=0.5+0.15*sin(t*0.4*speed)*hp;
  color+=gold*disc(uv,vec2(ax,a),0.012+bp*0.012+kick*0.015)*(0.75+kick*0.9);
  color+=coral*disc(uv,vec2(bx,b),0.009+mp*0.009)*0.65;
  color+=amber*disc(uv,vec2(cx,c),0.008+hp*0.008)*0.6;
  float halo=exp(-abs(length((uv-0.5)*vec2(1.0,1.4))-(0.08+mod(t*0.34,0.42)))*42.0);
  color+=vec3(1.0,0.64,0.2)*halo*kick*0.12;
  color+=vec3(1.0,0.72,0.36)*exp(-abs(uv.y-0.5)*6.0)*(0.012+bp*0.035);
  color+=vec3(1.0,0.48,0.12)*exp(-length((uv-uMouse)*vec2(1.0,1.4))*9.0)*0.035;
  float grain=(hash(floor(gl_FragCoord.xy)+floor(t*120.0))-0.5)*0.075;
  color+=grain*(vec3(1.0)-color);
  float vignette=1.0-smoothstep(0.18,0.88,length((uv-0.5)*vec2(0.92,1.08)));
  color*=0.7+vignette*0.3;
  gl_FragColor=vec4(color,1.0);
}
`

export default function AudioReactiveScene({ audioRef, playing, trackKey }) {
  const hostRef=useRef(null)
  const analyserRef=useRef(null)
  const sourceRef=useRef(null)
  const contextRef=useRef(null)
  const playingRef=useRef(playing)
  const frequencyDataRef=useRef(null)
  const fpsRef=useRef(null)
  const cursorRef=useRef(null)

  useEffect(()=>{ playingRef.current=playing },[playing])

  useEffect(()=>{
    const host=hostRef.current
    if(!host) return
    let renderer, frame=0, resizeObserver, disposed=false
    let lastFpsTime=performance.now(), frameCount=0
    let smoothBass=0, smoothMid=0, smoothHigh=0, kick=0, previousBass=0, lastKick=0, kickHistory=[], kickImpact=0
    const clock=new THREE.Clock()
    const audio=audioRef.current
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75))
      renderer.setSize(host.clientWidth||window.innerWidth,host.clientHeight||window.innerHeight)
      renderer.outputColorSpace=THREE.SRGBColorSpace
      host.appendChild(renderer.domElement)
      const scene=new THREE.Scene()
      const camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
      const material=new THREE.ShaderMaterial({
        vertexShader,fragmentShader,
        uniforms:{
          uResolution:{value:new THREE.Vector2(host.clientWidth||window.innerWidth,host.clientHeight||window.innerHeight)},
          uMouse:{value:new THREE.Vector2(0.5,0.5)},uTime:{value:0},
          uBass:{value:0},uMid:{value:0},uHigh:{value:0},uKick:{value:0},uBeat:{value:0},uPlaying:{value:0}
        }
      })
      const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material)
      scene.add(plane)
      const resize=()=>{
        if(!renderer||disposed)return
        const w=host.clientWidth||window.innerWidth,h=host.clientHeight||window.innerHeight
        renderer.setSize(w,h,false);material.uniforms.uResolution.value.set(w,h)
      }
      resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host)
      window.addEventListener('resize',resize)
      const onPointerMove=e=>{
        material.uniforms.uMouse.value.set(e.clientX/Math.max(window.innerWidth,1),1-e.clientY/Math.max(window.innerHeight,1))
        if(cursorRef.current){cursorRef.current.style.left=e.clientX+'px';cursorRef.current.style.top=e.clientY+'px'}
      }
      window.addEventListener('pointermove',onPointerMove,{passive:true})
      const connectAudio=async()=>{
        if(!audio||disposed)return
        const AudioContextClass=window.AudioContext||window.webkitAudioContext
        if(!AudioContextClass)return
        if(!contextRef.current)contextRef.current=new AudioContextClass()
        if(!sourceRef.current){
          const analyser=contextRef.current.createAnalyser()
          analyser.fftSize=1024;analyser.minDecibels=-88;analyser.maxDecibels=-18;analyser.smoothingTimeConstant=0.72
          sourceRef.current=contextRef.current.createMediaElementSource(audio)
          sourceRef.current.connect(analyser);analyser.connect(contextRef.current.destination)
          analyserRef.current=analyser;frequencyDataRef.current=new Uint8Array(analyser.frequencyBinCount)
        }
        await contextRef.current.resume()
      }
      const onPlay=()=>connectAudio().catch(()=>{})
      if(audio)audio.addEventListener('play',onPlay)
      if(playingRef.current)connectAudio().catch(()=>{})
      const weightedAverage=(data,start,end)=>{
        let sum=0,count=0,max=0
        for(let i=start;i<Math.min(end,data.length);i++){
          const value=data[i]/255
          max=Math.max(max,value)
          sum+=Math.pow(value,1.5)
          count++
        }
        return count?(sum/count)*0.7+max*0.3:0
      }
      const render=()=>{
        if(disposed)return
        const time=clock.getElapsedTime(),u=material.uniforms
        u.uTime.value=time
        u.uPlaying.value+=((playingRef.current?1:0)-u.uPlaying.value)*0.035
        const analyser=analyserRef.current,data=frequencyDataRef.current
        if(analyser&&data&&audio&&!audio.paused){
          analyser.getByteFrequencyData(data)
          const sub=weightedAverage(data,1,4)
          const kickBand=weightedAverage(data,4,9)
          const bassBand=weightedAverage(data,9,20)
          const lowMid=weightedAverage(data,20,40)
          const midBand=weightedAverage(data,40,80)
          const highMid=weightedAverage(data,80,160)
          const highBand=weightedAverage(data,160,300)
          const airBand=weightedAverage(data,300,500)
          const bass=(kickBand*1.2+bassBand+sub*0.25)/2.45
          const mid=(lowMid+midBand)/2
          const high=(highMid+highBand+airBand)/3
          const now=performance.now()
          kickHistory.unshift(kickBand)
          if(kickHistory.length>4)kickHistory.pop()
          const recent=kickHistory.slice(1)
          const recentAverage=recent.length?recent.reduce((sum,value)=>sum+value,0)/recent.length:0
          const kickJump=kickBand-recentAverage
          if(kickJump>0.06&&kickBand>0.15&&now-lastKick>150){
            kick=Math.min(1,kickBand*2)
            kickImpact=10
            lastKick=now
          }else{
            kick*=0.8
            if(kickImpact>0)kickImpact--
          }
          const bassTarget=Math.max(bass,kick*0.6)
          smoothBass=bassTarget>smoothBass*1.1?smoothBass*0.3+bassTarget*0.7:smoothBass*0.85+bassTarget*0.15
          smoothMid=mid>smoothMid*1.1?smoothMid*0.4+mid*0.6:smoothMid*0.8+mid*0.2
          smoothHigh=high>smoothHigh*1.05?smoothHigh*0.5+high*0.5:smoothHigh*0.8+high*0.2
          previousBass=smoothBass
        }else{
          smoothBass*=0.96;smoothMid*=0.96;smoothHigh*=0.96;kick*=0.8;kickImpact=0;kickHistory=[]
        }
        u.uBass.value+=(smoothBass-u.uBass.value)*0.2
        u.uMid.value+=(smoothMid-u.uMid.value)*0.16
        u.uHigh.value+=(smoothHigh-u.uHigh.value)*0.13
        u.uKick.value+=(kick-u.uKick.value)*0.28
        u.uBeat.value=Math.max(kick,u.uBeat.value*0.91)
        renderer.render(scene,camera)
        frameCount++
        const now=performance.now()
        if(now-lastFpsTime>=500){
          if(fpsRef.current)fpsRef.current.textContent='FPS: '+Math.round(frameCount*1000/(now-lastFpsTime))
          frameCount=0;lastFpsTime=now
        }
        frame=requestAnimationFrame(render)
      }
      render()
      return ()=>{
        disposed=true;cancelAnimationFrame(frame)
        window.removeEventListener('resize',resize);window.removeEventListener('pointermove',onPointerMove)
        if(audio)audio.removeEventListener('play',onPlay)
        resizeObserver?.disconnect();plane.geometry.dispose();material.dispose();renderer?.dispose();renderer?.domElement.remove()
      }
    }catch(error){console.warn('Audio visualizer could not initialize:',error);renderer?.dispose();return undefined}
  },[audioRef,trackKey])

  useEffect(()=>{
    if(playing&&contextRef.current?.state==='suspended')contextRef.current.resume().catch(()=>{})
  },[playing])

  return <>
    <div className="audio-reactive-scene" ref={hostRef} aria-hidden="true"/>
    <div className="visualizer-cursor" ref={cursorRef} aria-hidden="true"/>
    <div className="visualizer-fps" ref={fpsRef}>FPS: 0</div>
  </>
}
