/* Music: an original, endlessly generated calm piece in a Japanese folk style.
   Plucked strings (shamisen-like and koto-like, made with Karplus-Strong), a breathy bamboo flute
   and rolling piano arpeggios, a string pad and a soft low drum, in D minor. No audio files. Off by default; switch in Me. */
(()=>{
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const on=()=>ls.get('lb:mus')==='1';
const lvl=()=>{const v=parseInt(ls.get('lb:mvol'),10);return isNaN(v)?40:Math.max(0,Math.min(100,v))};
let ctx=null,out=null,rev=null,timer=null,next=0,step=0,playing=false;
const cache={};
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
    d[i]=y;j=(j+1)%p}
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
/* soft piano: a few slightly stretched partials, felt-hammer thump, long fade */
function piano(t,f,v,d){d=d||2.4;const g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(9000,f*8),t);lp.frequency.exponentialRampToValueAtTime(Math.max(400,f*2),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(v*.35,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  [[1,1],[2.002,.45],[3.006,.2],[4.012,.1],[5.02,.05]].forEach(([m,a],i)=>{const o=ctx.createOscillator(),pg=ctx.createGain();o.type=i?'sine':'triangle';o.frequency.value=f*m;o.detune.value=(Math.random()-.5)*4;pg.gain.value=a;o.connect(pg);pg.connect(g);o.start(t);o.stop(t+d+.05)});
  g.connect(lp);lp.connect(out);const sg=ctx.createGain();sg.gain.value=.6;lp.connect(sg);sg.connect(rev)}
/* string pad: detuned saws, slow swell, dark filter */
function pad(t,fs,d,v){const g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700;lp.Q.value=.3;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d);
  fs.forEach(f=>[-7,0,7].forEach(dt=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+d+.05)}));
  lp.connect(g);g.connect(out);const sg=ctx.createGain();sg.gain.value=.9;g.connect(sg);sg.connect(rev)}
const hz=m=>440*Math.pow(2,(m-69)/12);
/* D minor, the bittersweet folk-anime loop: i - VI - VII - v, sometimes i - iv - VI - VII */
const PROGS=[[[50,53,57],[46,50,53],[48,52,55],[45,48,52]],[[50,53,57],[43,46,50],[46,50,53],[48,52,55]]];
/* written melodies (original), [midi, length in eighths], 32 eighths = 4 bars over Dm Bb C Am */
const PH=[
 [[69,2],[74,2],[76,1],[77,3],[76,2],[74,2],[70,4],[72,2],[74,2],[76,4],[69,8]],
 [[77,2],[76,1],[74,1],[76,4],[74,2],[72,2],[70,4],[67,2],[69,2],[72,2],[74,2],[76,8]],
 [[81,3],[79,1],[77,2],[76,2],[77,4],[74,4],[76,2],[77,2],[79,4],[76,4],[69,4]],
 [[74,4],[72,2],[70,2],[69,6],[67,2],[69,2],[72,2],[76,4],[74,8]]];
/* form: piano alone, koto sings, koto answers, flute sings, flute climbs, everyone resolves */
const FORM=[[-1,'none'],[0,'koto'],[1,'koto'],[0,'flute'],[2,'flute'],[3,'both']];
let prog=PROGS[0],chord=prog[0],bar=0,sec=0,ev={};
function plan(){const [ph,inst]=FORM[sec];ev={};if(ph<0)return;let at=0;PH[ph].forEach(([n,l])=>{ev[at]=[n,l,inst];at+=l})}
const SP=60/70/2; /* eighth notes at 70 bpm */
function tick(){const now=ctx.currentTime;while(next<now+.4){const s=step%8,e=step%32;
    if(e===0){sec=Math.floor(bar/4)%FORM.length;plan()}
    if(s===0){chord=prog[bar%4];bar++;pad(next,chord.map(m=>hz(m)),SP*8+.4,.035);pluck(next,hz(chord[0]-12),'koto',.3)}
    /* slow rolling piano: low root, then up and back down */
    const ch=chord,t=[ch[0]-12,ch[2]-12,ch[0],ch[1],ch[2],ch[1],ch[0],ch[2]-12];
    piano(next,hz(t[s]),s===0?.09:.055,2.6);
    const m=ev[e];if(m){const [n,l,inst]=m,f=hz(n);
      if(inst==='koto'||inst==='both')pluck(next,f,'koto',.55,l>=4&&Math.random()<.3?1:0);
      if(inst==='flute'||inst==='both')flute(next,f,SP*l+.15,.11);
      if(inst==='flute'&&l>=3)pluck(next,f/2,'sha',.25)}
    if(sec>=3&&s===0)drum(next,.28);
    next+=SP;step++}}
function fade(to,t){if(!out)return;const n=ctx.currentTime;out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(out.gain.value,n);out.gain.linearRampToValueAtTime(to,n+t)}
function start(){if(playing||!on())return;if(!setup())return;if(ctx.state==='suspended')ctx.resume();playing=true;next=ctx.currentTime+.1;step=0;bar=0;sec=0;prog=PROGS[0];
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
