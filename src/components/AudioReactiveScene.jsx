import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import * as dat from 'dat.gui'
import fragmentShader from '../shaders/musicReactive.frag?raw'

const vertexShader = 'varying vec2 vUv;\nvoid main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}'
const initial = {
  baseSpeed:1,idleSpeed:.1,bassReactivity:.4,midReactivity:.5,highReactivity:.4,
  kickReactivity:.6,bounceIntensity:.15,waveIntensity:.08,waveComplexity:2.2,rippleIntensity:.25,
  lineThickness:1.8,lineStraightness:2.53,idleWaveHeight:.01,transitionSmoothness:.03,
  colorPreset:'Warm',bgColorDown:[40,20,10],bgColorUp:[20,10,5],
  color1In:[255,200,0],color1Out:[255,100,0],color2In:[255,100,100],color2Out:[200,50,50],
  color3In:[255,150,50],color3Out:[200,100,0],enableGrain:true,grainIntensity:.075,
  grainSpeed:2,grainMean:0,grainVariance:.5,grainBlendMode:'Additive',showGui:true,showDebug:false
}
const presets = {
  Default:{bgColorDown:[51,25,25],bgColorUp:[25,25,51],color1In:[255,128,0],color1Out:[255,0,0],color2In:[0,128,255],color2Out:[0,0,255],color3In:[0,255,128],color3Out:[0,200,100]},
  Neon:{bgColorDown:[10,10,20],bgColorUp:[5,5,15],color1In:[255,0,255],color1Out:[128,0,255],color2In:[0,255,255],color2Out:[0,128,255],color3In:[255,255,0],color3Out:[255,128,0]},
  Warm:{bgColorDown:[40,20,10],bgColorUp:[20,10,5],color1In:[255,200,0],color1Out:[255,100,0],color2In:[255,100,100],color2Out:[200,50,50],color3In:[255,150,50],color3Out:[200,100,0]},
  Cool:{bgColorDown:[10,20,30],bgColorUp:[5,10,20],color1In:[100,200,255],color1Out:[0,100,200],color2In:[100,255,200],color2Out:[0,150,100],color3In:[150,200,255],color3Out:[50,100,200]},
  Monochrome:{bgColorDown:[10,10,10],bgColorUp:[20,20,20],color1In:[200,200,200],color1Out:[150,150,150],color2In:[255,255,255],color2Out:[100,100,100],color3In:[180,180,180],color3Out:[120,120,120]},
  Cyberpunk:{bgColorDown:[20,0,40],bgColorUp:[0,20,40],color1In:[255,0,128],color1Out:[200,0,100],color2In:[0,255,128],color2Out:[0,200,100],color3In:[255,255,0],color3Out:[200,200,0]}
}
export default function AudioReactiveScene({audioRef,playing,onTogglePlayback,trackKey}) {
 const host=useRef(null),fps=useRef(null),cursor=useRef(null),debug=useRef(null),playingRef=useRef(playing),graph=useRef(null),toggleRef=useRef(onTogglePlayback),guiRef=useRef(null)
 const [controlsOpen,setControlsOpen]=useState(false)
 useEffect(()=>{
  const panel=guiRef.current?.domElement
  if(!panel)return
  let hideTimer
  if(controlsOpen){
   panel.style.display='block'
   guiRef.current?.open()
   panel.style.opacity='0'
   panel.style.transform='translateY(-8px)'
   requestAnimationFrame(()=>{panel.style.opacity='1';panel.style.transform='translateY(0)'})
  }else{
   panel.style.opacity='0'
   panel.style.transform='translateY(-8px)'
   hideTimer=window.setTimeout(()=>{if(guiRef.current?.domElement===panel)panel.style.display='none'},220)
  }
  return ()=>{if(hideTimer)window.clearTimeout(hideTimer)}
 },[controlsOpen])
 useEffect(()=>{playingRef.current=playing},[playing])
 useEffect(()=>{toggleRef.current=onTogglePlayback},[onTogglePlayback])
 useEffect(()=>{
  const root=host.current,audio=audioRef.current;if(!root)return
  setControlsOpen(false)
  let renderer,material,geometry,gui,raf=0,disposed=false,transition=0,time=0,idle=0,frames=0,lastFps=performance.now()
  let low=0,mid=0,high=0,kick=0,kickDetected=false,impact=0,lastKick=0,beatTime=0,beatInterval=0,beatPhase=0
  const bands=Array(8).fill(0),histories=Array.from({length:8},()=>[])
  const settings={...initial}
  const uniforms={
   iResolution:{value:new THREE.Vector2(1,1)},iTime:{value:0},iMouse:{value:new THREE.Vector2(.5,.5)},
   lowFreq:{value:0},midFreq:{value:0},highFreq:{value:0},isPlaying:{value:false},transitionFactor:{value:0},
   lineStraightness:{value:settings.lineStraightness},idleAnimation:{value:0},idleWaveHeight:{value:settings.idleWaveHeight},
   kickEnergy:{value:0},beatPhase:{value:0},bounceEffect:{value:0},
   baseSpeed:{value:settings.baseSpeed},idleSpeed:{value:settings.idleSpeed},bassReactivity:{value:settings.bassReactivity},
   midReactivity:{value:settings.midReactivity},highReactivity:{value:settings.highReactivity},kickReactivity:{value:settings.kickReactivity},
   bounceIntensity:{value:settings.bounceIntensity},waveIntensity:{value:settings.waveIntensity},waveComplexity:{value:settings.waveComplexity},
   rippleIntensity:{value:settings.rippleIntensity},lineThickness:{value:settings.lineThickness},
   enableGrain:{value:settings.enableGrain},grainIntensity:{value:settings.grainIntensity},grainSpeed:{value:settings.grainSpeed},
   grainMean:{value:settings.grainMean},grainVariance:{value:settings.grainVariance},grainBlendMode:{value:0},
   bgColorDown:{value:new THREE.Vector3()},bgColorUp:{value:new THREE.Vector3()},
   color1In:{value:new THREE.Vector3()},color1Out:{value:new THREE.Vector3()},color2In:{value:new THREE.Vector3()},
   color2Out:{value:new THREE.Vector3()},color3In:{value:new THREE.Vector3()},color3Out:{value:new THREE.Vector3()}
  }
  const colorKeys=['bgColorDown','bgColorUp','color1In','color1Out','color2In','color2Out','color3In','color3Out']
  const updateColors=()=>colorKeys.forEach(k=>uniforms[k].value.set(...settings[k].map(v=>v/255)))
  const applyPreset=name=>{const p=presets[name];if(!p)return;Object.keys(p).forEach(k=>settings[k]=[...p[k]]);settings.colorPreset=name;updateColors();if(gui)Object.values(gui.__folders).forEach(f=>f.__controllers.forEach(c=>c.updateDisplay()))}
  try {
   renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2))
   renderer.setSize(root.clientWidth||window.innerWidth,root.clientHeight||window.innerHeight);root.appendChild(renderer.domElement)
   const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);camera.position.z=1
   material=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms})
   geometry=new THREE.PlaneGeometry(2,2);scene.add(new THREE.Mesh(geometry,material))
   const resize=()=>{const w=root.clientWidth||window.innerWidth,h=root.clientHeight||window.innerHeight;renderer.setSize(w,h,false);uniforms.iResolution.value.set(w,h)}
   const observer=new ResizeObserver(resize);observer.observe(root);resize()
   const mouse=e=>{uniforms.iMouse.value.set(e.clientX,e.clientY);if(cursor.current){cursor.current.style.left=e.clientX+'px';cursor.current.style.top=e.clientY+'px'}}
   window.addEventListener('mousemove',mouse,{passive:true})
   updateColors()
   gui=new dat.GUI({width:300,autoPlace:false});gui.domElement.classList.add('ac');root.parentElement?.appendChild(gui.domElement);guiRef.current=gui;gui.domElement.style.display='none';gui.domElement.style.opacity='0';gui.domElement.style.transform='translateY(-8px)';gui.domElement.setAttribute('aria-label','Visualizer controls')
   const add=(folder,key,min,max,label)=>folder.add(settings,key,min,max).name(label).onChange(v=>uniforms[key].value=v)
   const animation=gui.addFolder('Animation');add(animation,'baseSpeed',.1,3,'Motion speed');add(animation,'idleSpeed',.01,.5,'Idle speed')
   const audioFolder=gui.addFolder('Audio Reactivity');add(audioFolder,'bassReactivity',0,3,'Bass response');add(audioFolder,'midReactivity',0,3,'Mid response');add(audioFolder,'highReactivity',0,3,'Treble response')
   const kickFolder=gui.addFolder('Kick/Beat Effects');add(kickFolder,'kickReactivity',0,3,'Beat strength');add(kickFolder,'bounceIntensity',0,1,'Bounce intensity');add(kickFolder,'rippleIntensity',0,2,'Wave intensity')
   const visual=gui.addFolder('Visual Settings');add(visual,'waveIntensity',.01,1,'Wave intensity');add(visual,'waveComplexity',.5,3,'Wave complexity');add(visual,'lineThickness',.5,3,'Line thickness');add(visual,'lineStraightness',.1,5,'Line smoothness')
   const trans=gui.addFolder('Transition Settings');add(trans,'idleWaveHeight',0,.1,'Idle wave height');trans.add(settings,'transitionSmoothness',.01,.1).name('Transition smoothness')
   const colors=gui.addFolder('Color Settings');const presetLabels={Default:'Default',Neon:'Neon',Warm:'Warm',Cool:'Cool',Monochrome:'Monochrome',Cyberpunk:'Cyberpunk'};const presetControl={mode:presetLabels[settings.colorPreset]};colors.add(presetControl,'mode',Object.values(presetLabels)).name('Color mode').onChange(label=>applyPreset(Object.keys(presetLabels).find(key=>presetLabels[key]===label)));const colorNames={bgColorDown:'Background color — bottom',bgColorUp:'Background color — top',color1In:'Color 1 — start',color1Out:'Color 1 — end',color2In:'Color 2 — start',color2Out:'Color 2 — end',color3In:'Color 3 — start',color3Out:'Color 3 — end'};colorKeys.forEach(k=>colors.addColor(settings,k).name(colorNames[k]).onChange(updateColors));settings.resetColors=()=>applyPreset(settings.colorPreset);colors.add(settings,'resetColors').name('Reset colors')
   const grain=gui.addFolder('Film Grain');grain.add(settings,'enableGrain').name('Enable grain').onChange(v=>uniforms.enableGrain.value=v);add(grain,'grainIntensity',0,.3,'Grain intensity');add(grain,'grainSpeed',.1,5,'Grain speed');add(grain,'grainMean',-.5,.5,'Mean');add(grain,'grainVariance',.1,1,'Variance')
   const blendModes=['Additive','Lighten','Overlay','Soft light','Lighten only'];grain.add(settings,'grainBlendMode',blendModes).name('Blend mode').onChange(v=>uniforms.grainBlendMode.value=blendModes.indexOf(v))
   const advanced=gui.addFolder('Advanced');advanced.add(settings,'showGui').name('Show settings panel').onChange(v=>setControlsOpen(v));advanced.add(settings,'showDebug').name('Show debug info').onChange(v=>debug.current.style.display=v?'block':'none')
   applyPreset('Warm');gui.close();if(debug.current)debug.current.style.display='none'
   const onKeys=e=>{if(e.code==='Space'&&!['BUTTON','INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)&&!document.activeElement?.isContentEditable&&!e.repeat){e.preventDefault();toggleRef.current?.()}if(e.code==='KeyG'){setControlsOpen(open=>!open)}if(e.code==='KeyD'){settings.showDebug=!settings.showDebug;debug.current.style.display=settings.showDebug?'block':'none'}}
   window.addEventListener('keydown',onKeys)
   const ensureAudio=async()=>{if(!audio||disposed)return;if(!graph.current){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const context=new C(),analyser=context.createAnalyser();analyser.fftSize=1024;const source=context.createMediaElementSource(audio);source.connect(analyser);analyser.connect(context.destination);graph.current={context,analyser,source,data:new Uint8Array(analyser.frequencyBinCount)}}await graph.current.context.resume()}
   const onPlay=()=>ensureAudio().catch(e=>console.warn('Audio analyser unavailable',e));audio?.addEventListener('play',onPlay);if(playingRef.current)ensureAudio().catch(()=>{})
   const average=array=>{if(!array.length)return 0;let sum=0,max=0;array.forEach(n=>{const v=n/255;max=Math.max(max,v);sum+=Math.pow(v,1.5)});return sum/array.length*.7+max*.3}
   const updateAudio=()=>{
    const g=graph.current;if(!playingRef.current||!g)return
    g.analyser.getByteFrequencyData(g.data)
    const ranges=[[1,4],[4,9],[9,20],[20,40],[40,80],[80,160],[160,300],[300,500]]
    ranges.forEach(([a,b],i)=>{bands[i]=average(g.data.slice(a,b));histories[i].unshift(bands[i]);if(histories[i].length>4)histories[i].pop()})
    const k=bands[1],history=histories[1].slice(1),recent=history.reduce((s,v)=>s+v,0)/(history.length||1),jump=k-recent,now=performance.now()
    if(jump>.06&&k>.15&&(!kickDetected||now-lastKick>150)){kickDetected=true;kick=Math.min(1,k*2);impact=10;if(lastKick){const interval=now-lastKick;if(interval>200&&interval<2000)beatInterval=beatInterval*.7+interval*.3}lastKick=now;beatTime=0}
    else{kick*=.8;if(kick<.05)kickDetected=false;if(impact>0)impact--}
    if(beatInterval>0){beatTime+=16.67;beatPhase=beatTime%beatInterval/beatInterval}
    let bounce=impact>0?Math.pow(impact/10,.6)*.03:0;bounce+=kick*.025
    const b=(bands[1]*1.2+bands[2])/2.2;low=b>low*1.1?low*.3+b*.7:low*.85+b*.15
    const m=(bands[3]+bands[4])/2;mid=m>mid*1.1?mid*.4+m*.6:mid*.8+m*.2
    const h=(bands[5]+bands[6]+bands[7])/3;high=h>high*1.05?high*.5+h*.5:high*.8+h*.2
    low=Math.max(low,kick*.6);uniforms.lowFreq.value=low;uniforms.midFreq.value=mid;uniforms.highFreq.value=high
    uniforms.kickEnergy.value=kick;uniforms.beatPhase.value=beatPhase;uniforms.bounceEffect.value=bounce
    if(settings.showDebug&&debug.current)debug.current.textContent='Transition '+transition.toFixed(2)+' | Beat '+kick.toFixed(2)+' | Bass '+low.toFixed(2)+' | Mid '+mid.toFixed(2)+' | Treble '+high.toFixed(2)
   }
   const animate=stamp=>{if(disposed)return;time+=.01;idle+=.01;uniforms.iTime.value=time;uniforms.idleAnimation.value=idle;uniforms.isPlaying.value=playingRef.current
    if(playingRef.current&&transition<1)transition=Math.min(1,transition+settings.transitionSmoothness)
    else if(!playingRef.current&&transition>0){transition=Math.max(0,transition-settings.transitionSmoothness);if(transition===0){low=mid=high=kick=0;uniforms.lowFreq.value=uniforms.midFreq.value=uniforms.highFreq.value=uniforms.kickEnergy.value=uniforms.bounceEffect.value=0}}
    uniforms.transitionFactor.value=transition;updateAudio();renderer.render(scene,camera);frames++
    if(stamp-lastFps>=1000){if(fps.current)fps.current.textContent='FPS: '+Math.round(frames*1000/(stamp-lastFps));frames=0;lastFps=stamp}
    raf=requestAnimationFrame(animate)}
   raf=requestAnimationFrame(animate)
   return ()=>{disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('mousemove',mouse);window.removeEventListener('keydown',onKeys);audio?.removeEventListener('play',onPlay);gui?.destroy();guiRef.current=null;if(graph.current){graph.current.source.disconnect();graph.current.analyser.disconnect();graph.current.context.close().catch(()=>{});graph.current=null}geometry?.dispose();material?.dispose();renderer?.dispose();renderer?.domElement.remove()}
  } catch(error){console.error('Visualizer failed to initialize',error);renderer?.dispose()}
 },[audioRef,trackKey])
 return <>
  <div className="audio-reactive-scene" ref={host} aria-hidden="true"/>
  <button className="visualizer-play-button" type="button" onClick={onTogglePlayback} aria-label={playing?'Pause track':'Play track'}>{playing?'Ⅱ  PAUSE':'▶  PLAY'}</button>
  <button className={`open-controls-button ${controlsOpen?'is-open':''}`} type="button" aria-expanded={controlsOpen} onClick={()=>setControlsOpen(open=>!open)}>{controlsOpen?'CLOSE CONTROLS':'OPEN CONTROLS'}</button>
  <div className="visualizer-cursor" ref={cursor} aria-hidden="true"/>
  <div className="visualizer-fps" ref={fps}>FPS: 0</div>
  <div className="visualizer-debug" ref={debug}/>
 </>
}