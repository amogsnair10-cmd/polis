/* Music: an original, endlessly generated calm piece in a Japanese folk style.
   Plucked strings (shamisen-like and koto-like, made with Karplus-Strong), a breathy bamboo flute
   and a soft low drum, all on the Miyako-bushi scale. No audio files. Off by default; switch in Me. */
(()=>{
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const on=()=>ls.get('lb:mus')==='1';
const lvl=()=>{const v=parseInt(ls.get('lb:mvol'),10);return isNaN(v)?40:Math.max(0,Math.min(100,v))};
let ctx=null,out=null,rev=null,timer=null,next=0,beat=0,phrase=[],step=0,root=0,playing=false;
const cache={};
/* Miyako-bushi on D: D Eb G A Bb, over three octaves */
const BASE=[0,1,5,7,8],D3=146.83;
const note=i=>{const o=Math.floor(i/5),s=((i%5)+5)%5;return D3*Math.pow(2,o+BASE[s]/12)};
function setup(){if(ctx)return ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();
  out=ctx.createGain();out.gain.value=0;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;out.connect(lp);lp.connect(ctx.destination);
  /* a wide wooden-room echo */
  rev=ctx.createGain();rev.gain.value=.35;const a=ctx.createDelay(1),b=ctx.createDelay(1),fb=ctx.createGain(),f=ctx.createBiquadFilter();
  a.delayTime.value=.21;b.delayTime.value=.33;fb.gain.value=.42;f.type='lowpass';f.frequency.value=2400;
  rev.connect(a);rev.connect(b);a.connect(f);b.connect(f);f.connect(fb);fb.connect(a);fb.connect(b);f.connect(out);return ctx}
/* Karplus-Strong string. bright = shamisen (snappy, buzzy), soft = koto (rounder, longer) */
function string(f,kind){const k=kind+Math.round(f);if(cache[k])return cache[k];const sr=ctx.sampleRate,dur=kind==='sha'?1.6:2.6,n=Math.floor(sr*dur),buf=ctx.createBuffer(1,n,sr),d=buf.getChannelData(0);
  const p=Math.max(2,Math.round(sr/f)),ring=new Float32Array(p);for(let i=0;i<p;i++)ring[i]=Math.random()*2-1;
  const damp=kind==='sha'?.994:.9975,mix=kind==='sha'?.35:.5;let j=0,prev=0;
  for(let i=0;i<n;i++){const x=ring[j],y=damp*(mix*x+(1-mix)*prev);prev=x;ring[j]=y;
    /* sawari: a light buzz the shamisen gets from its open string touching the neck */
    d[i]=kind==='sha'?y+.18*Math.tanh(y*6)*Math.exp(-i/(sr*.25)):y;j=(j+1)%p}
  return cache[k]=buf}
function pluck(t,f,kind,v,bend){const s=ctx.createBufferSource();s.buffer=string(f,kind);
  if(bend){s.playbackRate.setValueAtTime(1,t+.08);s.playbackRate.linearRampToValueAtTime(Math.pow(2,bend/12),t+.22)}
  const g=ctx.createGain();g.gain.value=v;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=kind==='sha'?180:90;
  s.connect(hp);hp.connect(g);g.connect(out);const sg=ctx.createGain();sg.gain.value=kind==='sha'?.3:.55;g.connect(sg);sg.connect(rev);s.start(t)}
/* bamboo flute: a sine with slow vibrato that swells, plus a puff of breath */
function flute(t,f,d,v){const o=ctx.createOscillator(),o2=ctx.createOscillator(),g=ctx.createGain(),vib=ctx.createOscillator(),vg=ctx.createGain();
  o.frequency.setValueAtTime(f*.97,t);o.frequency.exponentialRampToValueAtTime(f,t+.18);o2.frequency.value=f*2;
  vib.frequency.value=5;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.012,t+d*.6);vib.connect(vg);vg.connect(o.frequency);
  const g2=ctx.createGain();g2.gain.value=.12;o2.connect(g2);g2.connect(g);o.connect(g);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.25);g.gain.setValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  g.connect(out);const sg=ctx.createGain();sg.gain.value=.8;g.connect(sg);sg.connect(rev);
  [o,o2,vib].forEach(x=>{x.start(t);x.stop(t+d+.05)});
  const n=Math.floor(ctx.sampleRate*.5),b=ctx.createBuffer(1,n,ctx.sampleRate),dd=b.getChannelData(0);for(let i=0;i<n;i++)dd[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
  const ns=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),ng=ctx.createGain();ns.buffer=b;bp.type='bandpass';bp.frequency.value=f*2;bp.Q.value=2;ng.gain.value=v*.5;ns.connect(bp);bp.connect(ng);ng.connect(out);ns.start(t)}
/* soft low drum */
function drum(t,v){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(55,t+.3);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.6);o.connect(g);g.connect(out);o.start(t);o.stop(t+.7)}
/* a new 16-step phrase: a gentle random walk that lands on the home note */
function newPhrase(){const p=[];let i=5+root;for(let s=0;s<16;s++){
    if(Math.random()<(s%4===0?.95:.45)){i+=[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)];i=Math.max(3,Math.min(12,i));p.push(i)}else p.push(null)}
  p[15]=null;p[14]=5+root;return p}
const SP=60/76/2; /* eighth notes at 76 bpm */
function tick(){const now=ctx.currentTime;while(next<now+.3){const s=step%16;
    if(s===0){if(beat%4===0){root=[0,0,-1,2][Math.floor(Math.random()*4)];phrase=newPhrase()}beat++}
    const n=phrase[s],sec=beat%8>=4;
    if(n!==null){const f=note(n);
      if(sec){pluck(next,f,'koto',.45,Math.random()<.15?1:0);if(s%2===0&&Math.random()<.5)pluck(next+SP*.5,note(n+5),'koto',.15)}
      else pluck(next,f,'sha',.5,Math.random()<.12?2:0)}
    if(s===0||s===8)pluck(next,note(root),'koto',.3);                     /* low drone string */
    if(s===0&&beat%2===0)drum(next,.35);if(s===10&&Math.random()<.4)drum(next,.18);
    if(s===0&&beat%4===3)flute(next,note(10+root+[0,2,3][Math.floor(Math.random()*3)]),SP*12,.12);
    next+=SP*(s%2?.9:1.1);step++}}
function fade(to,t){if(!out)return;const n=ctx.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(out.gain.value,n);out.gain.linearRampToValueAtTime(to,n+t)}
function start(){if(playing||!on())return;if(!setup())return;if(ctx.state==='suspended')ctx.resume();playing=true;next=ctx.currentTime+.1;step=0;beat=0;
  fade(lvl()/100*.9,2);timer=setInterval(tick,100)}
function stop(){if(!playing)return;playing=false;fade(0,.8);setTimeout(()=>{if(!playing){clearInterval(timer);timer=null}},900)}
window.Music={get on(){return on()},get vol(){return lvl()},
  set(v){ls.set('lb:mus',v?'1':'0');v?start():stop()},
  setVol(v){ls.set('lb:mvol',String(v));if(playing)fade(v/100*.9,.2)}};
/* browsers only allow sound after a tap, so start on the first one */
const go=()=>{if(on()&&!playing)start();if(playing&&ctx&&ctx.state==='running')['pointerdown','keydown'].forEach(t=>removeEventListener(t,go,true))};
['pointerdown','keydown'].forEach(t=>addEventListener(t,go,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(on())start()});
})();
