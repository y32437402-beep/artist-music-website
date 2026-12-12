precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec2 iMouse;
uniform float lowFreq, midFreq, highFreq;
uniform bool isPlaying;
uniform float transitionFactor, lineStraightness, idleAnimation, idleWaveHeight;
uniform float kickEnergy, beatPhase, bounceEffect;
uniform float baseSpeed, idleSpeed, bassReactivity, midReactivity, highReactivity;
uniform float kickReactivity, bounceIntensity, waveIntensity, waveComplexity, rippleIntensity, lineThickness;
uniform bool enableGrain;
uniform float grainIntensity, grainSpeed, grainMean, grainVariance;
uniform int grainBlendMode;
uniform vec3 bgColorDown, bgColorUp, color1In, color1Out, color2In, color2Out, color3In, color3Out;
varying vec2 vUv;
float squared(float v){return v*v;}
float smootherstep(float a,float b,float x){float t=clamp((x-a)/(b-a),0.0,1.0);return t*t*t*(t*(t*6.0-15.0)+10.0);}
vec3 channel_mix(vec3 a,vec3 b,vec3 w){return vec3(mix(a.r,b.r,w.r),mix(a.g,b.g,w.g),mix(a.b,b.b,w.b));}
float gaussian(float z,float u,float o){return (1.0/(o*sqrt(2.0*3.1415)))*exp(-(((z-u)*(z-u))/(2.0*(o*o))));}
vec3 screenBlend(vec3 a,vec3 b,float w){return mix(a,vec3(1.0)-(vec3(1.0)-a)*(vec3(1.0)-b),w);}
vec3 overlayBlend(vec3 a,vec3 b,float w){return mix(a,channel_mix(2.0*a*b,vec3(1.0)-2.0*(vec3(1.0)-a)*(vec3(1.0)-b),step(vec3(0.5),a)),w);}
vec3 softLight(vec3 a,vec3 b,float w){return mix(a,pow(a,pow(vec3(2.0),2.0*(vec3(0.5)-b))),w);}
vec3 applyGrain(vec3 color,vec2 uv){
 if(!enableGrain)return color;
 float t=iTime*grainSpeed;float seed=dot(uv,vec2(12.9898,78.233));
 float n=fract(sin(seed)*43758.5453+t);n=gaussian(n,grainMean,grainVariance*grainVariance);
 vec3 grain=vec3(n)*(1.0-color);
 if(grainBlendMode==0)color+=grain*grainIntensity;
 else if(grainBlendMode==1)color=screenBlend(color,grain,grainIntensity);
 else if(grainBlendMode==2)color=overlayBlend(color,grain,grainIntensity);
 else if(grainBlendMode==3)color=softLight(color,grain,grainIntensity);
 else if(grainBlendMode==4)color=max(color,grain*grainIntensity);
 return color;
}
float kickRipple(vec2 uv,float energy,float t){
 float d=distance(uv,vec2(.5));float w=.05;float s=1.2;
 float r1=smootherstep(energy*s*t-w,energy*s*t,d)*smootherstep(d,d+w,energy*s*t+w);
 float r2=smootherstep(energy*s*(t-.2)-w,energy*s*(t-.2),d)*smootherstep(d,d+w,energy*s*(t-.2)+w);
 return (r1+r2*.5)*energy*.7;
}
void mainImage(out vec4 fragColor,vec2 fragCoord){
 vec2 p=fragCoord/iResolution;vec3 bg=mix(bgColorDown,bgColorUp,clamp(p.y*2.0,0.0,1.0));
 float speed=mix(idleSpeed,baseSpeed,transitionFactor);
 float ballVisibility=mix(.8,.2,transitionFactor);
 float straightness=mix(1.0,lineStraightness,transitionFactor);
 float idleWave=idleWaveHeight*sin(p.x*5.0+idleAnimation*.2);
 float bass=squared(lowFreq)*bassReactivity*transitionFactor;
 float mid=squared(midFreq)*midReactivity*transitionFactor;
 float high=squared(highFreq)*highReactivity*transitionFactor;
 float kick=squared(kickEnergy)*kickReactivity*1.5*transitionFactor;
 float bounce=bounceEffect*bounceIntensity*transitionFactor;
 float curveIntensity=mix(idleWaveHeight,.05+waveIntensity*(bass+kick*.7),transitionFactor);
 float curve=curveIntensity*sin(6.25*p.x+speed*iTime);
 float ripple=rippleIntensity*kickRipple(p,kickEnergy,mod(iTime,10.0))*transitionFactor;
 float audioWave=mix(0.0,(.1*sin(p.x*20.0*waveComplexity)*bass+.08*sin(p.x*30.0*waveComplexity)*mid+.05*sin(p.x*50.0*waveComplexity)*high)/straightness,transitionFactor);
 float fA=40.0*waveComplexity+80.0*bass+90.0*kick;
 float sA=1.5*speed+6.0*bass+6.0*kick;
 float wA=mix(idleWave,(.01+.05*bass+.1*kick)/straightness,transitionFactor);
 float kickWave=kickEnergy>.1?kickEnergy*.3*sin(15.0*(p.x-iTime*.5))*transitionFactor:0.0;
 float offA=bass*.3*sin(p.x*10.0-iTime*2.0)+kickWave*.7;
 float yA=mix(.5+idleWave,.5+curve+audioWave+wA*sin(fA*p.x-sA*iTime)+offA-bounce,transitionFactor);
 float thickA=lineThickness*(1.0+bass*.4+kick*.8);
 float shapeA=smootherstep(1.0-clamp(abs(p.y-yA)*(2.0/thickA),0.0,1.0),1.0,.99);
 vec3 kickColor=vec3(1.0,.7,.3);
 vec3 c1=mix(color1In,kickColor,kickEnergy*.6*transitionFactor);
 vec3 c1o=mix(color1Out,vec3(1.0,.5,0.0),kickEnergy*.4*transitionFactor);
 vec3 lineA=(1.0-shapeA)*mix(c1,c1o,shapeA);
 float sizeA=.5+.4*bass+kickEnergy*1.2*transitionFactor;
 float xA=.2+.1*sin(iTime*.2*speed)*mid;
 float ballAshape=smootherstep(1.0-clamp(distance(p,vec2(xA,yA))*sizeA,0.0,1.0),1.0,.99);
 vec3 ballA=(1.0-ballAshape)*mix(c1,c1o,ballAshape)*mix(1.0,ballVisibility,transitionFactor);
 float fB=50.0*waveComplexity+100.0*mid;float sB=2.0*speed+8.0*mid;
 float wB=mix(idleWave*.8,(.01+.05*mid)/straightness,transitionFactor);
 float offB=mid*.2*sin(p.x*15.0-iTime*1.5)+kickEnergy*.1*sin(p.x*25.0-iTime*3.0)*transitionFactor;
 float activeB=.5+curve-audioWave+wB*sin(fB*p.x+sB*iTime)*sin(sB*iTime)+offB-bounce*.5;
 float yB=mix(.5+idleWave*.8,activeB,transitionFactor);
 float thickB=lineThickness*(1.0+mid*.3+kickEnergy*.3*transitionFactor);
 float shapeB=smootherstep(1.0-clamp(abs(p.y-yB)*(2.0/thickB),0.0,1.0),1.0,.99);
 vec3 c2=mix(color2In,vec3(1.0,.5,.5),kickEnergy*.3*transitionFactor);
 vec3 lineB=(1.0-shapeB)*mix(c2,color2Out,shapeB);
 float sizeB=.5+.4*high+kickEnergy*.3*transitionFactor;
 float xB=.8-.1*sin(iTime*.3*speed)*mid;
 float ballBshape=smootherstep(1.0-clamp(distance(p,vec2(xB,yB))*sizeB,0.0,1.0),1.0,.99);
 vec3 ballB=(1.0-ballBshape)*mix(c2,color2Out,ballBshape)*mix(1.0,ballVisibility,transitionFactor);
 float fC=60.0*waveComplexity+120.0*high;float sC=2.5*speed+10.0*high;
 float wC=mix(idleWave*1.2,(.01+.05*high)/straightness,transitionFactor);
 float offC=high*.15*sin(p.x*20.0-iTime);
 float activeC=.5+curve*.7-audioWave*.5+wC*sin(fC*p.x+sC*iTime)*sin(sC*(iTime+.1))+offC-bounce*.3;
 float yC=mix(.5+idleWave*1.2,activeC,transitionFactor);
 float thickC=lineThickness*(1.0+high*.2+kickEnergy*.1*transitionFactor);
 float shapeC=smootherstep(1.0-clamp(abs(p.y-yC)*(2.0/thickC),0.0,1.0),1.0,.99);
 vec3 lineC=(1.0-shapeC)*mix(color3In,color3Out,shapeC);
 float sizeC=.5+.4*high+kickEnergy*.1*transitionFactor;
 float xC=.5+.15*sin(iTime*.4*speed)*high;
 float ballCshape=smootherstep(1.0-clamp(distance(p,vec2(xC,yC))*sizeC,0.0,1.0),1.0,.99);
 vec3 ballC=(1.0-ballCshape)*mix(color3In,color3Out,ballCshape)*mix(1.0,ballVisibility,transitionFactor);
 bg=mix(bg,mix(bg,vec3(1.0),.2),kickEnergy*.4*transitionFactor);
 vec3 rippleCol=vec3(1.0,.8,.4)*ripple*transitionFactor;
 vec3 finalColor=bg+lineA+lineB+lineC+ballA+ballB+ballC+rippleCol;
 finalColor=applyGrain(finalColor,p);fragColor=vec4(finalColor,1.0);
}
void main(){vec4 color;mainImage(color,vUv*iResolution);gl_FragColor=color;}
