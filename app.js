/* App shell for every subject. subjects.json lists subjects; each has a folder (dir) holding
   syllabus.json and lessons/<id>.json (lessons/index.json is built by scripts/build.js).
   Themes live in themes.js. */
let MAP=[],IDX={},L={},SUBJ=[],SUB=null;
let S={done:{},scores:{},days:[]};
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const key=()=>SUB.store||('polis:'+SUB.id);
function loadProgress(){S={done:{},scores:{},days:[]};const s=ls.get(key());if(s)try{S=JSON.parse(s)}catch(e){}
  // Scores are stored as a fraction (0-1). Old saves stored a count out of 5.
  for(const k in S.scores)if(S.scores[k]>1)S.scores[k]/=5}
const save=()=>{ls.set(key(),JSON.stringify(S));window.onProgress&&window.onProgress()};
/* ---------- review: wrong quiz answers come back after 1, 3, 7 and 21 days ----------
   Kept inside the progress object (S.rev) so it syncs with everything else. step 4 = learned. */
const RDAYS=[1,3,7,21];
const dayStart=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
const rdue=()=>(S.rev||[]).filter(r=>r.step<4&&r.due<=Date.now());
function rmark(id,q,ok){S.rev=S.rev||[];let r=S.rev.find(r=>r.id===id&&r.q===q);
  if(!r){if(ok)return;r={id,q,step:-1};S.rev.push(r)}
  r.step=ok?r.step+1:0;r.due=r.step<4?dayStart(RDAYS[r.step]):0;r.t=Date.now();save()}
let PYQ={};
/* ---------- Inspector Lumen (mascot): poses live in art/lumen/<sheet>-<n>.webp ---------- */
const LUM=(k,c='')=>`<img class="lum ${c}" src="art/lumen/${k}.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()">`;
const SUBJPOSE={psir:'subjects-a-1',history:'subjects-a-2',geography:'subjects-a-3',environment:'subjects-a-4',world:'subjects-a-5',communism:'subjects-a-6',astronomy:'subjects-b-1',physics:'subjects-b-2',chemistry:'subjects-b-3',biology:'subjects-b-4',quantum:'subjects-b-5',anthropology:'subjects-a-2',sociology:'subjects-a-3',polity:'subjects-a-1',economy:'subjects-b-3',psychology:'subjects-b-4',philosophy:'subjects-a-6',econfun:'subjects-b-2',mythology:'subjects-a-5',geology:'subjects-a-4',brain:'subjects-b-1'};
function renderLumen(){}
const endPose=f=>f>=.999?'sunglasses-2':f>=.8?'streak-1':f>=.6?'expressions-angles-4':f>=.3?'expressions-angles-2':'daily-6';
/* ---------- points, levels and badges ----------
   XP is stored per subject in S.xp (synced with progress). Badges are worked out from saved progress,
   so they can't get out of step; lb:badges remembers which ones were already celebrated. */
const LEVELS=[[0,'Beginner'],[100,'Learner'],[300,'Student'],[700,'Scholar'],[1500,'Adept'],[3000,'Expert'],[6000,'Master'],[12000,'Sage']];
const lvlOf=xp=>{let i=0;while(i+1<LEVELS.length&&xp>=LEVELS[i+1][0])i++;const a=LEVELS[i][0],b=LEVELS[i+1]?LEVELS[i+1][0]:null;return{n:i+1,name:LEVELS[i][1],xp,next:b,pct:b?Math.round((xp-a)/(b-a)*100):100}};
function allS(){return SUBJ.map(s=>{let p=null;try{p=JSON.parse(ls.get(s.store||('polis:'+s.id))||'null')}catch(e){}return{s,p:p||{}}})}
function stats(){const all=allS(),days=new Set();const dcs=new Set();let blitzBest=0,lessons=0,perfect=0,tests=0,tests80=0,learned=0,xp=0,rv=0,mixN=0,mixBest=0,subs=0;
  all.forEach(({p})=>{(p.days||[]).forEach(d=>days.add(d));(p.dc||[]).forEach(d=>dcs.add(d));blitzBest=Math.max(blitzBest,p.blitzBest||0);const dn=Object.keys(p.done||{}).length;lessons+=dn;if(dn)subs++;
    perfect+=Object.values(p.scores||{}).filter(v=>v>=.999).length;Object.values(p.tests||{}).forEach(v=>{tests++;if(v>=.8)tests80++});
    learned+=(p.rev||[]).filter(r=>r.step>=4).length;xp+=p.xp||0;rv+=p.rv||0;mixN+=p.mixN||0;mixBest=Math.max(mixBest,p.mixBest||0)});
  const best=runs().best;
  return{lessons,perfect,tests,tests80,learned,xp,rv,mixN,mixBest,subs,best,dcN:dcs.size,blitzBest}}
const BADGES=[
 ['first','First Step','Finish your first lesson','✦','b',A=>A.lessons>=1],
 ['l10','Getting Serious','Finish 10 lessons','✎','b',A=>A.lessons>=10],
 ['l25','Scholar','Finish 25 lessons','❖','s',A=>A.lessons>=25],
 ['l100','Centurion','Finish 100 lessons','♛','g',A=>A.lessons>=100],
 ['s3','On a Roll','Study 3 days in a row','☀','b',A=>A.best>=3],
 ['s7','Week Warrior','Study 7 days in a row','☀','s',A=>A.best>=7],
 ['s30','Unstoppable','Study 30 days in a row','☀','g',A=>A.best>=30],
 ['p1','Sharp','Score 10 out of 10 on a quiz','◎','b',A=>A.perfect>=1],
 ['p10','Flawless','Score full marks on 10 quizzes','◎','s',A=>A.perfect>=10],
 ['t1','Chapter Champion','Score 80% or more on a chapter test','⚑','b',A=>A.tests80>=1],
 ['t5','Test Taker','Finish 5 chapter tests','⚑','s',A=>A.tests>=5],
 ['r1','Second Look','Finish a review session','↻','b',A=>A.rv>=1],
 ['r10','Made to Stick','Master 10 questions through review','↻','s',A=>A.learned>=10],
 ['r50','Elephant Memory','Master 50 questions through review','↻','g',A=>A.learned>=50],
 ['m1','Mixed Bag','Finish a mixed revision test','⚄','b',A=>A.mixN>=1],
 ['m80','Sharp Recall','Score 80% or more on a mixed test','⚄','s',A=>A.mixBest>=.8],
 ['sub3','Polymath','Finish lessons in 3 different subjects','✺','s',A=>A.subs>=3],
 ['sub6','Renaissance','Finish lessons in 6 different subjects','✺','g',A=>A.subs>=6],
 ['x500','Rising Star','Earn 500 XP','★','s',A=>A.xp>=500],
 ['x3000','Legend','Earn 3000 XP','★','g',A=>A.xp>=3000],
 ['l250','Living Library','Finish 250 lessons','','l',A=>A.lessons>=250],
 ['l500','The Archivist','Finish 500 lessons','','l',A=>A.lessons>=500],
 ['s60','Iron Habit','Study 60 days in a row','','l',A=>A.best>=60],
 ['s100','Hundred Days','Study 100 days in a row','','l',A=>A.best>=100],
 ['p50','Perfectionist','Score full marks on 50 quizzes','','l',A=>A.perfect>=50],
 ['r200','Never Forget','Master 200 questions through review','','l',A=>A.learned>=200],
 ['t20','Examiner\'s Nightmare','Score 80% or more on 20 chapter tests','','l',A=>A.tests80>=20],
 ['mx100','Perfect Mix','Score 100% on a mixed test','','l',A=>A.mixBest>=.999],
 ['sub11','Omniscient','Finish lessons in all 11 subjects','','l',A=>A.subs>=11],
 ['x10000','Mythic','Earn 10000 XP','','l',A=>A.xp>=10000],
 ['dc1','Daily Driver','Finish your first daily challenge','☀','b',A=>A.dcN>=1],
 ['dc7','Daily Habit','Finish 7 daily challenges','☀','s',A=>A.dcN>=7],
 ['dc30','Daily Legend','Finish 30 daily challenges','','l',A=>A.dcN>=30],
 ['bz1','Quick Draw','Score 300 in a Blitz round','⚡','b',A=>A.blitzBest>=300],
 ['bz2','Lightning','Score 800 in a Blitz round','⚡','s',A=>A.blitzBest>=800]];
/* quiz question text: intro line, numbered statements on their own rows, and the closing ask */
function fmtQ(t){return String(t).split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const m=x.match(/^((?:\d+|[A-D]|[IVX]+|Statement[- ]?(?:I{1,2}|[12]))[.):]?)\s+(.*)$/i);return m?`<div class="qs"><i>${m[1]}</i><span>${m[2]}</span></div>`:`<p>${x}</p>`}).join('')}
/* a different Lumen picture for every badge (used in the pop-up and on legendary stickers) */
const BADGEPOSE={first:'rewards-1',l10:'study-4',l25:'study-2',l100:'rewards-5',s3:'streak-1',s7:'streak-6',s30:'daily-5',p1:'sunglasses-2',p10:'expressions-front-5',t1:'review-3',t5:'study-5',r1:'review-1',r10:'review-2',r50:'misc-2',m1:'expressions-front-4',m80:'study-1',sub3:'subjects-a-3',sub6:'subjects-b-1',x500:'rewards-4',x3000:'misc-4',
 l250:'review-5',l500:'review-6',s60:'streak-4',s100:'streak-5',p50:'review-4',r200:'study-6',t20:'rewards-3',mx100:'rewards-2',sub11:'rewards-6',x10000:'misc-1',dc1:'daily-1',dc7:'daily-5',dc30:'misc-3',bz1:'sunglasses-6',bz2:'misc-5'};window.BADGEPOSE=BADGEPOSE;
/* progress towards each badge: [stat, target] so Challenges can show "7 of 10" */
const BPROG={first:['lessons',1],l10:['lessons',10],l25:['lessons',25],l100:['lessons',100],s3:['best',3],s7:['best',7],s30:['best',30],p1:['perfect',1],p10:['perfect',10],t1:['tests80',1],t5:['tests',5],r1:['rv',1],r10:['learned',10],r50:['learned',50],m1:['mixN',1],m80:['mixBest',.8],sub3:['subs',3],sub6:['subs',6],x500:['xp',500],x3000:['xp',3000],l250:['lessons',250],l500:['lessons',500],s60:['best',60],s100:['best',100],p50:['perfect',50],r200:['learned',200],t20:['tests80',20],mx100:['mixBest',1],sub11:['subs',11],x10000:['xp',10000],dc1:['dcN',1],dc7:['dcN',7],dc30:['dcN',30],bz1:['blitzBest',300],bz2:['blitzBest',800]};
function badgeState(){const A=stats();return{A,level:lvlOf(A.xp),all:BADGES.map(b=>{const pr=BPROG[b[0]]||[null,1],cur=pr[0]?Math.min(A[pr[0]]||0,pr[1]):0;return{id:b[0],t:b[1],d:b[2],g:b[3],tier:b[4],got:b[5](A),cur,need:pr[1],unit:pr[0]}})}}
window.badgeState=badgeState;
function toast(h){let t=document.getElementById('toasts');if(!t){t=document.createElement('div');t.id='toasts';document.body.appendChild(t)}
  const e=document.createElement('div');e.className='toast';e.innerHTML=h;t.appendChild(e);setTimeout(()=>{e.classList.add('out');setTimeout(()=>e.remove(),600)},CALM?3500:4200)}
/* quiet=true records what is already earned without celebrating (first run, after sign-in) */
function checkBadges(quiet){const st=badgeState(),got=st.all.filter(b=>b.got).map(b=>b.id);let seen=null;try{seen=JSON.parse(ls.get('lb:badges')||'null')}catch(e){}
  if(seen&&!quiet)st.all.filter(b=>b.got&&!seen.includes(b.id)).forEach((b,i)=>setTimeout(()=>{window.Feel&&Feel.play('badge');window.confetti&&confetti(b.tier==='l'?170:b.tier==='g'?110:50);toast(`<span class="ltile sm">${LUM(BADGEPOSE[b.id]||'rewards-2')}</span><span><small>${b.tier==='l'?'Legendary badge':'New badge'}</small><b>${b.t}</b></span>`)},i*900));
  ls.set('lb:badges',JSON.stringify([...new Set([...(seen||[]),...got])]));renderLevel()}
window.checkBadges=checkBadges;
function renderLevel(){const el=document.getElementById('lvl');if(!el)return;const v=lvlOf(stats().xp);
  el.innerHTML=`<span class="lv">Level ${v.n}</span><span class="ln">${v.name}</span><i><b style="width:${v.pct}%"></b></i><span class="xp">${v.xp} XP${v.next?' · '+(v.next-v.xp)+' to next':''}</span>`}
const xpLine=(xp,lv0)=>{const v=lvlOf(stats().xp);return`<div class="xpgain"><b>+${xp} XP</b><span>Level ${v.n} · ${v.name}</span>${v.n>lv0?'<em>Level up</em>':''}</div>`};

const path=f=>(SUB.dir==='.'?'':SUB.dir+'/')+f;
let ids=[];
// Dates are the phone's local calendar day (IST for Indian users), never UTC.
const ds=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const today=()=>ds(new Date());
/* A study day in ANY subject counts: the main streak is across all subjects (dates use this phone's own clock). */
function allDays(){const set=new Set(S.days);try{allS().forEach(({p})=>(p.days||[]).forEach(d=>set.add(d)))}catch(e){}return set}
/* Streak with freezes. Worked out from your study days alone (so it syncs for free).
   Every 7 days in a row earns a freeze (keep up to 2). One missed day is covered by a freeze if you have one. */
function runs(){const days=[...allDays()].sort(),T=d=>Date.parse(d);let run=0,best=0,bank=0,prev=null;const used=[];
  for(const d of days){if(prev){const gap=Math.round((T(d)-T(prev))/864e5);
      if(gap===1)run++;else if(gap===2&&bank>0){bank--;used.push(ds(new Date(T(prev)+864e5)));run++}else run=1}
    else run=1;
    if(run%7===0&&prev!==null||run===7)bank=Math.min(2,bank+1);
    best=Math.max(best,run);prev=d}
  let cur=0,pending=false;
  if(prev){const gap=Math.round((T(today())-T(prev))/864e5);
    if(gap<=1)cur=run;else if(gap===2&&bank>0){cur=run;pending=true}}
  return{cur,best,bank,used,pending}}
function streak(){return runs().cur}
const starsOf=f=>f==null?0:f>=.9?3:f>=.7?2:f>=.5?1:0;
const starsHtml=n=>`<span class="stars s${n}" aria-label="${n} of 3 stars">${'★'.repeat(n)}${'☆'.repeat(3-n)}</span>`;
const unitOf=id=>{const [p,u]=id.split('-');return MAP[p]?MAP[p].units[u][0]:'Review'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const wreath=`<svg class="wreath" viewBox="0 0 200 110"><g style="fill:var(--goldd)">${[...Array(9)].map((_,i)=>{const a=(200-i*16)*Math.PI/180,x=100+70*Math.cos(a),y=100-70*Math.sin(a)*0.9;return `<ellipse cx="${x}" cy="${y}" rx="5" ry="12" transform="rotate(${-(200-i*16)+90} ${x} ${y})"/>`}).join('')}${[...Array(9)].map((_,i)=>{const a=(-20+i*16)*Math.PI/180,x=100+70*Math.cos(a),y=100-70*Math.sin(a)*0.9;return `<ellipse cx="${x}" cy="${y}" rx="5" ry="12" transform="rotate(${-(-20+i*16)+90} ${x} ${y})"/>`}).join('')}</g></svg>`;

function renderHome(){
  const done=Object.keys(S.done).length;
  document.getElementById('sDone').firstChild.textContent=done;document.querySelector('#sDone small').textContent=done==1?'lesson':'lessons';
  const ri=runs();document.getElementById('sStreak').firstChild.textContent=ri.cur;
  {let fz=document.getElementById('fzchip');if(!fz){fz=document.createElement('span');fz.id='fzchip';document.getElementById('sStreak').appendChild(fz)}
   fz.className='fz'+(ri.pending?' warn':'');fz.hidden=!ri.bank;fz.textContent='❄ '+ri.bank;fz.title=ri.pending?'A streak freeze will protect your streak when you study today':'Streak freezes: one missed day is covered';
   const seen=(()=>{try{return JSON.parse(ls.get('lb:fzseen')||'[]')}catch(e){return[]}})(),fresh=ri.used.filter(d=>!seen.includes(d)&&Date.now()-Date.parse(d)<4*864e5);
   if(fresh.length&&ri.cur>0){ls.set('lb:fzseen',JSON.stringify([...seen,...fresh]));setTimeout(()=>{window.Feel&&Feel.play('streak');toast(`<span class="ltile sm">${LUM('streak-1')}</span><span><small>Streak freeze used</small><b>Your ${ri.cur}-day streak survived</b></span>`)},900)}}
  const sc=Object.values(S.scores);document.getElementById('sAvg').firstChild.textContent=sc.length?Math.round(sc.reduce((a,b)=>a+b,0)/sc.length*100)+'%':'–';
  const next=ids.find(i=>IDX[i]&&!S.done[i]),t=document.getElementById('today');
  if(next){const n=ids.indexOf(next)+1;t.innerHTML=`<div class="day">Day ${n} of ${ids.length} · ${unitOf(next)}</div><h2>${IDX[next].title}</h2><p>${IDX[next].n} cards, then a ${IDX[next].q}-question quiz. About ${Math.round(IDX[next].n*1.5+IDX[next].q*0.5)} minutes.</p><button class="start" onclick="openL('${next}')">Start lesson</button>`}
  else t.innerHTML=`<div class="day">All caught up</div><h2>You've finished every lesson written so far</h2><p>New lessons arrive soon. Revise anything from the syllabus below.</p>`;
  const due=rdue().length,rv=document.getElementById('rev');
  rv.hidden=!due;if(due)rv.innerHTML=`<span class="ltile">${LUM('review-1')}</span><div><div class="day">Review</div><b>${due} question${due==1?'':'s'} you missed</b><small>About ${Math.max(1,Math.round(due*.4))} min · they come back until they stick</small></div><span class="go">Start</span>`;
  const mx=document.getElementById('mix'),nd=Object.keys(S.done).filter(i=>!i.endsWith('-T')).length;
  mx.hidden=nd<3;if(nd>=3)mx.innerHTML=`<span class="ltile">${LUM('review-6')}</span><div><div class="day">Mixed revision</div><b>20 questions from everything so far</b><small>${S.mixBest?'Best '+Math.round(S.mixBest*100)+'% · ':''}+20 bonus XP</small></div><span class="go">Start</span>`;
  renderLevel();renderLumen();window.renderExtras&&renderExtras();
  let h='',num=0;
  MAP.forEach((p,pi)=>{h+=`<div class="sec"><h3>${p.t}</h3><p>${p.p}</p></div>`;
    p.units.forEach((u,ui)=>{const live=u[1].some((_,k)=>IDX[`${pi}-${ui}-${k}`]);
      h+=`<div class="unit${live?' live':''}${pi==0&&ui<2?' open':''}"><button onclick="this.parentNode.classList.toggle('open')" aria-label="${esc(u[0])}">${doodle(pi+'-'+ui)}<span class="t">${u[0]}${u[2]?'<em class="hy">Asked often</em>':''}</span>${u[1].every((_,k)=>IDX[`${pi}-${ui}-${k}`])?starsHtml(starsOf(S.tests&&S.tests[`${pi}-${ui}-T`])):''}<span class="c">${live?'Open':u[1].length+' lessons'}</span><span class="chev"></span></button><div class="ls"><div class="lsi">`;
      for(let k=0;k<u[1].length;k++){num++;const id=`${pi}-${ui}-${k}`,l=IDX[id];
        h+=l?`<button class="les${S.done[id]?' done':''}" onclick="openL('${id}')"><span class="num">${S.done[id]?'✓':num}</span>${l.title}${PYQ[id]?'<em class="pq">PYQ</em>':''}</button>`:`<div class="les soon"><span class="num">${num}</span>${u[1][k]}</div>`}
      if(u[1].every((_,k)=>IDX[`${pi}-${ui}-${k}`])){const tid=`${pi}-${ui}-T`,sc=S.tests&&S.tests[tid];h+=`<button class="les test" onclick="openTest(${pi},${ui})"><span class="num">✎</span>Chapter test${sc!=null?` · best ${Math.round(sc*100)}%`:''}</button>`}
      h+=`</div></div></div>`})});
  document.getElementById('map').innerHTML=h;
}
const deck=document.getElementById('deck');let cur;
async function getLesson(id){
  if(L[id])return L[id];
  const r=await fetch(path(`lessons/${id}.json`));if(!r.ok)throw new Error(r.status);
  return L[id]=await r.json();
}
let PHOTOS={};
/* Graded free-licence photo for a lesson (key "id") or card (key "id_k"), with a small credit. */
function phInfo(key){const p=PHOTOS[SUB.id+'/'+key];if(!p)return null;const ar=p.w&&p.h?Math.max(.8,Math.min(1.9,p.w/p.h)).toFixed(3):'1.5625';return{p,ar,dia:/\.png$/i.test(p.file||'')?' dia':'',c:p.credit.replace(/[<>&"]/g,'')}}
/* shape: 'big' (cover), 'card' (rectangle), 'tall r|l' (portrait rectangle), 'sq r|l' (square), 'semi r|l' (half-disc on the card edge) */
function photo(key,shape){const i=phInfo(key);if(!i)return '';const sh=i.dia?'card':shape;
  return `<figure class="ph ${sh}${i.dia}" style="--ar:${i.ar}"><img src="${i.p.src}" alt="" loading="lazy" decoding="async" onload="this.classList.add('in')" onerror="this.parentNode.remove()"></figure>`}
/* the credit sits outside the picture, at the bottom of the card, in small italics */
function credit(key){const i=phInfo(key);return i?`<p class="imgcr">Image: <a href="${i.p.page}" target="_blank" rel="noopener">${i.c}</a></p>`:''}
async function openL(id,card){
  let l;try{l=await getLesson(id)}catch(e){alert('This lesson could not load. Check your connection and try again.');return}
  cur=id;lastI=-1;window.Feel&&Feel.play('start');if(!/^(REVIEW|MIX|DAILY)$|-T$/.test(id))ls.set('lb:last',JSON.stringify({s:SUB.id,id,t:l.title,ts:Date.now(),card:-1}));
  const cp=photo(id,'big');
  let h=`<div class="cd"><div class="ci marble cover">${id.endsWith('-T')?LUM('review-3','lumcov'):''}${id.endsWith('-T')?'':(cp||dlib(DMAP[SUB.id+'/'+id],'dd big')||`<div class="em">${l.emoji}</div>`)}<div class="tag">${unitOf(id)}</div><h2>${l.title}</h2><p class="hint">Swipe left to begin</p>${cp?credit(id):''}</div></div>`;
  const have=(DOODLES.lessons||{})[SUB.id]||[],pool=have.filter(n=>n===id||n.startsWith(id+'_')),POS=['r','b','t','l','b','r','l','t'],off=[...id].reduce((x,ch)=>x+ch.charCodeAt(0),0);
  const SH=['sq r','semi r','dome','tall r','semi r','bowl','sq r','card','semi r','tall r'];
  l.cards.forEach((c,k)=>{const key=id+'_'+k,info=phInfo(key);let ph='',cr='',d='';
    if(info){const sh=info.dia?'card':SH[(k+off)%SH.length],kind=sh.split(' ')[0];ph=photo(key,sh);cr=credit(key);
      /* floated shapes sit inside the text and let it wrap; dome / rectangles sit above, bowl / some rectangles below */
      const inText=/^(sq|semi|tall)$/.test(kind),below=kind==='bowl'||(kind==='card'&&(k+off)%3===2),above=!inText&&!below;
      h+=`<div class="cd"><div class="ci marble ${c.cls||''}">${bkBtn(k)}${above?ph:''}<div class="cb"><div class="tag">${c.tag}</div><h2>${c.h}</h2>${(()=>{const body=window.mathify?mathify(c.b):c.b;if(!inText)return body;/* every wrapped photo sits on the right so the text keeps one straight left edge; some start below the first paragraph for variety */if((k+off)%2&&/^<p>/.test(body)&&/<\/p>.+/s.test(body))return body.replace('</p>','</p>'+ph);return ph+body})()}</div>${cr}${below?ph:''}</div></div>`;return}
    /* no photo: a doodle goes above the title */
    d=dlib(DMAP[SUB.id+'/'+key],'dd pt');
    h+=`<div class="cd"><div class="ci marble ${c.cls||''}">${bkBtn(k)}<div class="cb">${d}<div class="tag">${c.tag}</div><h2>${c.h}</h2>${window.mathify?mathify(c.b):c.b}</div></div></div>`});
  const pq=PYQ[id];
  if(pq&&pq.length)h+=`<div class="cd"><div class="ci marble"><div class="tag">Asked in UPSC</div><h2>Previous year questions</h2>${pq.map(x=>`<blockquote class="pyq">${esc(x.q)}<small>${x.y} · ${esc(x.p)}${x.m?' · '+x.m+' marks':''}</small></blockquote>`).join('')}</div></div>`;
  l.quiz.forEach((q,i)=>h+=`<div class="cd"><div class="ci marble"><div class="tag">${q._t?esc(q._t):`Question ${i+1} of ${l.quiz.length}`}</div><div class="qq">${fmtQ(q.q)}</div>${q.o.map((o,j)=>`<button class="opt" data-q="${i}" data-j="${j}">${o}</button>`).join('')}<div class="why" id="w${i}"></div></div></div>`);
  h+=`<div class="cd"><div class="ci marble cover" id="end"><div class="tag">Answer every question to finish</div></div></div>`;
  deck.innerHTML=h;window.LCOUNT=l.cards.length+(pq&&pq.length?1:0);deck.querySelectorAll('.ci').forEach(c=>io.observe(c));window.ans={};show('lesson');deck.scrollLeft=card>=0?(card+1)*deck.clientWidth:0;upd();deck.querySelectorAll('.ci').forEach(c=>{const g=c.querySelector('.dd.pb');if(g){const body=c.scrollHeight-g.offsetHeight-14,room=c.clientHeight-body-30;if(room<70)g.remove();else if(room<g.offsetHeight)g.style.height=room+'px'}
    c.querySelectorAll('.dd.pt,.dd.pr,.dd.pl').forEach(d=>{if(c.scrollHeight>c.clientHeight+4)d.remove()})});
  window.fitCards&&fitCards();
  deck.querySelectorAll('.ci').forEach(c=>{if(c.scrollHeight>c.clientHeight+4){const m=document.createElement('div');m.className='more';m.textContent='Scroll down for more';c.parentNode.appendChild(m);c.addEventListener('scroll',()=>{m.classList.toggle('gone',c.scrollTop+c.clientHeight>=c.scrollHeight-30)},{passive:true})}});
}
deck.addEventListener('click',e=>{const bk=e.target.closest('.bk');if(bk){const on=toggleSave(+bk.dataset.k);bk.classList.toggle('on',on);window.Feel&&Feel.play(on?'good':'tap');if(on)toast(`<span class="ltile sm">${LUM('study-4')}</span><span><small>Saved</small><b>Find it in Me, Saved cards</b></span>`);return}const b=e.target.closest('.opt');if(!b)return;const q=+b.dataset.q,j=+b.dataset.j;if(ans[q]!==undefined)return;
  const Q=L[cur].quiz[q];ans[q]=j===Q.a;window.Feel&&Feel.play(j===Q.a?'good':'bad');if(Q._r)rmark(Q._r.id,Q._r.q,j===Q.a);else if(j!==Q.a&&!cur.endsWith('-T'))rmark(cur,q,false);b.parentNode.querySelectorAll('.opt').forEach((o,k)=>{if(k===Q.a)o.classList.add('r');else if(k===j)o.classList.add('w')});
  const w=document.getElementById('w'+q);w.innerHTML=(j===Q.a?'<b>Correct.</b> ':'<b>Not quite.</b> ')+Q.w;w.classList.add('on');setTimeout(()=>w.scrollIntoView({behavior:CALM?'auto':'smooth',block:'nearest'}),250);
  if(Object.keys(ans).length===L[cur].quiz.length)finish()});
function countUp(el,to){if(!el)return;if(CALM){el.textContent=to;return}let n=0;if(window.Feel)Feel._xp=0;const step=()=>{el.textContent=n;if(window.Feel&&n>0&&n<=to)Feel.play('xp');if(n++<to)setTimeout(step,1000/Math.max(to,1))};step()}
function goQ(i){deck.scrollTo({left:(1+(window.LCOUNT||0)+i)*deck.clientWidth,behavior:CALM?'auto':'smooth'})}
function meter(sc,n,f){const C=(2*Math.PI*54).toFixed(1),tier=f>=.8?'gold':f>=.6?'silver':'amber';
  const dots=Array.from({length:n},(_,i)=>`<button class="dt ${ans[i]?'ok':'bad'}" onclick="goQ(${i})" aria-label="Question ${i+1}: ${ans[i]?'correct':'missed'}"></button>`).join('');
  const first=Array.from({length:n},(_,i)=>i).find(i=>!ans[i]);
  return `<div class="endhead">${LUM(endPose(f),'qres')}<div class="meter ${tier}"><svg viewBox="0 0 140 140" aria-hidden="true"><circle class="trk" cx="70" cy="70" r="54"/><circle class="arc" id="mArc" cx="70" cy="70" r="54" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 70 70)"/></svg><div class="mc"><b id="scN">0</b><small>of ${n}</small></div><span class="pc">${Math.round(f*100)}%</span></div></div>
  <div class="dots">${dots}</div>${first!==undefined?`<button class="linkbtn rv" onclick="goQ(${first})">See what I missed</button>`:''}`}
function animMeter(f){const a=document.getElementById('mArc');if(!a)return;const C=parseFloat(a.getAttribute('stroke-dasharray'));a.style.strokeDashoffset=C*(1-f)}
function finish(){const sc=Object.values(ans).filter(Boolean).length,n=L[cur].quiz.length,f=sc/n,lv0=lvlOf(stats().xp).n;let xp=0,title,msg;const firstLesson=!/^(REVIEW|MIX|DAILY)$|-T$/.test(cur)&&!S.done[cur];
  if(!S.days.includes(today())){xp+=10;S.days.push(today())}
  if(cur==='REVIEW'){xp+=3*sc;S.rv=(S.rv||0)+1;const left=n-sc;title=left?'Getting there':'All of them, first try';msg=left?`${left} will come back tomorrow. The rest return in a few days, then a week, then three weeks.`:'These return in a few days to make sure they stay.'}
  else if(cur==='DAILY'){xp+=25+5*sc+(sc===n?15:0);S.dc=[...new Set([...(S.dc||[]),today()])];title=sc===n?'A perfect day':sc>=n-1?'Daily challenge done':'Done for today';msg=sc===n?'Five for five. Come back tomorrow for a new set.':'The ones you missed go into your review. A new set arrives tomorrow.'}
  else if(cur==='MIX'){xp+=20+4*sc;S.mixBest=Math.max(S.mixBest||0,f);S.mixN=(S.mixN||0)+1;title=f>=.8?'Sharp recall':f>=.6?'Holding steady':'Rusty in places';msg=f>=.8?'That is what lasting memory looks like.':'The ones you missed will come back in your reviews.'}
  else{if(cur.endsWith('-T')){const st0=starsOf(S.tests&&S.tests[cur]);xp+=10+4*sc;S.tests=S.tests||{};S.tests[cur]=Math.max(f,S.tests[cur]||0);const st1=starsOf(S.tests[cur]);if(st1>st0)window.starUp=st1}else{xp+=S.done[cur]?5+2*sc:30+5*sc;S.done[cur]=1;S.scores[cur]=f}
    title=f>=.8?'Laurels earned':f>=.6?'Solid work':'Worth another read';msg=f>=.8?'You know this well enough to write on it.':f>=.6?'Skim the cards you missed once more.':'Come back to this one tomorrow.'}
  S.log=S.log||{};{const lg=S.log[today()]=S.log[today()]||{l:0,xp:0,a:0,n:0};lg.xp+=xp;lg.a+=sc;lg.n+=n;if(firstLesson)lg.l++}
  S.xp=(S.xp||0)+xp;save();pushSync();window.Feel&&Feel.play(f>=.6?'done':'tap');
  document.getElementById('end').innerHTML=`${meter(sc,n,f)}<h2 style="margin-top:6px">${title}</h2><p>${msg}</p>${xpLine(xp,lv0)}<button class="start" onclick="back()">Back to the syllabus</button>`;
  setTimeout(()=>{countUp(document.getElementById('scN'),sc);animMeter(f)},300);
  setTimeout(()=>{if(window.starUp){const n=window.starUp;window.starUp=0;window.Feel&&Feel.play(n===3?'level':'badge');window.confetti&&confetti(n===3?150:70);toast(`<span class="ltile sm">${LUM(n===3?'rewards-3':'rewards-2')}</span><span><small>Chapter stars</small><b>${'★'.repeat(n)}${'☆'.repeat(3-n)} Case closed</b></span>`)}checkBadges();const v=lvlOf(stats().xp);if(v.n>lv0){window.Feel&&Feel.play('level');window.confetti&&confetti(170)}if(v.n>lv0)toast(`<span class="ltile sm">${LUM('rewards-6')}</span><span><small>Level up</small><b>Level ${v.n} · ${v.name}</b></span>`)},1400)}
let curCard=0;const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.35});
let lastI=-1;
function upd(){const n=deck.children.length,i=Math.round(deck.scrollLeft/deck.clientWidth),nc=window.LCOUNT||0,nq=(L[cur]&&L[cur].quiz.length)||0;curCard=i-1;
  const pg=document.getElementById('pg'),pr=pg.parentNode;pg.style.width=((i+1)/n*100)+'%';pr.style.setProperty('--split',nc?((nc+1)/n*100)+'%':'-9px');pr.classList.toggle('inq',i>nc);
  document.getElementById('cnt').textContent=i===0?(nc?nc+' cards':nq+' questions'):i<=nc?`Card ${i}/${nc}`:i<=nc+nq?`Question ${i-nc}/${nq}`:'Done';
  if(i!==lastI){lastI=i;window.Feel&&Feel.play('swipe');if(nc&&i>=1&&i<=nc&&!/^(REVIEW|MIX|DAILY)$|-T$/.test(cur)){try{const l=JSON.parse(ls.get('lb:last')||'{}');if(l.id===cur){l.card=i-1;ls.set('lb:last',JSON.stringify(l))}}catch(e){}}}}
let _u=0;deck.addEventListener('scroll',()=>{if(_u)return;_u=requestAnimationFrame(()=>{_u=0;upd()})},{passive:true});
/* ---------- motion helpers: every screen change crossfades smoothly ---------- */
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function morph(fn){return fn()}
function show(v,kind){const nv=document.getElementById(v);if(nv.classList.contains('on'))return;
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id===v));document.body.dataset.view=v;window.scrollTo(0,0);
  if(CALM)return;kind=kind||(v==='lesson'?'up':v==='home'?'down':'fade');
  nv.classList.remove('enter-up','enter-down','enter-fade');void nv.offsetWidth;nv.classList.add('enter-'+kind);
  setTimeout(()=>nv.classList.remove('enter-'+kind),900)}
function softSwap(fn){const h=document.getElementById('home');if(CALM)return fn();h.classList.add('swap-out');setTimeout(async()=>{await fn();const a=document.getElementById('heroArt');await Promise.race([a.ready,new Promise(r=>setTimeout(r,250))]);scrollTo(0,0);h.classList.remove('swap-out');h.classList.add('swap-in');setTimeout(()=>h.classList.remove('swap-in'),500)},170)}
function openSheetEl(s){s.hidden=false;s.classList.remove('closing')}
function closeSheetEl(s){if(s.hidden)return;s.classList.add('closing');setTimeout(()=>{s.hidden=true;s.classList.remove('closing')},CALM?0:420)}
function back(){window.stopListen&&stopListen();show('home');renderHome()}
document.getElementById('close').onclick=back;

/* ---------- themes ---------- */
const loadedFonts=new Set();
function applyTheme(id){
  const t=THEMES[id]||THEMES.polis,root=document.documentElement;
  Object.keys(THEMES).forEach(k=>Object.keys(THEMES[k].vars).forEach(v=>root.style.removeProperty(v)));
  Object.entries(t.vars).forEach(([k,v])=>root.style.setProperty(k,v));
  /* fonts are bundled in fonts/fonts.css */
  const art=document.getElementById('heroArt');
  const live=!!(window.LiveHero&&SUB&&LiveHero.mount(art,SUB.id,SUBJPOSE[SUB.id]||'sunglasses-1'));
  if(live)art.ready=Promise.resolve();
  const img=live?null:(SUB&&SUB.hero)||t.heroImage;
  art.parentNode.classList.toggle('has-img',!!img||live);art.parentNode.classList.toggle('live',live);
  if(img){const im=new Image();im.alt='';im.className='heroimg';im.decoding='async';im.src=img;art.replaceChildren(im);
    art.ready=(im.decode?im.decode():new Promise(r=>im.onload=r)).catch(()=>{}).then(()=>im.classList.add('in'))}
  if(img&&SUB&&SUB.heroVideo&&!CALM&&!(navigator.connection&&navigator.connection.saveData)){const v=document.createElement('video');v.className='herovid';v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';v.setAttribute('aria-hidden','true');
    v.innerHTML=`<source src="${SUB.heroVideo}.webm" type="video/webm"><source src="${SUB.heroVideo}.mp4" type="video/mp4">`;
    v.addEventListener('canplay',()=>{v.play().catch(()=>{});v.classList.add('in')},{once:true});art.appendChild(v)}
  if(!img&&!live){art.innerHTML=`<svg viewBox="0 0 360 260" aria-hidden="true"><defs><radialGradient id="eg"><stop offset="0" stop-color="var(--gold)" stop-opacity=".4"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient></defs><circle cx="180" cy="130" r="120" fill="url(#eg)"/><circle cx="180" cy="130" r="78" fill="none" stroke="var(--gold)" stroke-width="2"/><circle cx="180" cy="130" r="64" fill="none" stroke="var(--gold)" stroke-width="1" stroke-dasharray="3 5"/><text x="180" y="152" font-size="62" text-anchor="middle">${t.glyph||'✦'}</text></svg>`;art.ready=Promise.resolve()}
  document.querySelector('meta[name=theme-color]').setAttribute('content',getComputedStyle(root).getPropertyValue('--night').trim());
}
const themeFor=s=>s.theme;

/* Shrink the big title until it fits the screen width. */
function fitName(){const el=document.getElementById('appName');el.style.fontSize='';
  requestAnimationFrame(()=>{let f=parseFloat(getComputedStyle(el).fontSize),max=el.parentNode.clientWidth-24;el.style.whiteSpace='nowrap';
    while(el.scrollWidth>max&&f>24){f-=2;el.style.fontSize=f+'px'}})}
addEventListener('resize',()=>SUB&&fitName());
if(document.fonts)document.fonts.addEventListener('loadingdone',()=>SUB&&fitName());
/* ---------- subjects ---------- */
const _jc={};
const jget=(u,fb)=>_jc[u]||(_jc[u]=fetch(u).then(r=>r.ok?r.json():fb!==undefined?fb:Promise.reject()).catch(e=>{delete _jc[u];if(fb!==undefined)return fb;throw e}));
/* warm the other subjects while the phone is idle, so switching never waits on the network */
function prefetchSubjects(){const idle=window.requestIdleCallback||(f=>setTimeout(f,1500));idle(()=>{SUBJ.filter(s=>!s.soon&&s.id!==(SUB&&SUB.id)).forEach((s,i)=>setTimeout(()=>{const p=u=>(s.dir&&s.dir!=='.'?s.dir+'/':'')+u;jget(p('syllabus.json'),{});jget(p('lessons/index.json'),{});if(s.hero){const im=new Image();im.decoding='async';im.src=s.hero}},i*400))})}
async function loadSubject(id){
  SUB=SUBJ.find(s=>s.id===id&&!s.soon)||SUBJ[0];ls.set('subject',SUB.id);
  applyTheme(themeFor(SUB));
  document.getElementById('appName').textContent=SUB.title.toUpperCase();fitName();
  document.getElementById('motto').innerHTML=SUB.motto;
  document.getElementById('foot').textContent=SUB.foot;
  document.getElementById('pickName').innerHTML=icon(SUB.id,'ic sm')+' '+SUB.name;
  document.title='Light Bulb · '+SUB.title+' ('+SUB.name+')';
  L={};loadProgress();
  const [m,x]=await Promise.all([jget(path('syllabus.json')),jget(path('lessons/index.json')),jget(path('pyq.json'),{}).then(j=>PYQ=j)]);
  MAP=m;IDX=x;ids=[];MAP.forEach((p,pi)=>p.units.forEach((u,ui)=>{for(let k=0;k<u[1].length;k++)ids.push(`${pi}-${ui}-${k}`)}));
  renderHome();
}
const sheet=document.getElementById('sheet');
function openSheet(onlySubj){window.notifHealth&&setTimeout(notifHealth,50);
  document.getElementById('sheetAcct').hidden=onlySubj===true;document.getElementById('subjH').textContent=onlySubj===true?'Choose a subject':'Subjects';
  document.getElementById('subjList').innerHTML=SUBJ.map(s=>{const t=THEMES[s.theme]||THEMES.polis,a=t.vars['--gold']||'#c9a45c',b=t.vars['--lapis']||'#13294b';
    return `<button class="choice${s.id===SUB.id?' on':''}" onclick="pickSubject('${s.id}')"><span class="sic" style="--a:${a};--b:${b}">${icon(s.id)}</span><span><strong>${s.title}</strong> · ${s.name}<small>${s.full}</small></span></button>`}).join('');
  openSheetEl(sheet)}
/* Switch subject: preload the next subject's data and art first, then fade out, swap while hidden and fade in. */
async function pickSubject(id){closeSheetEl(sheet);if(SUB&&id===SUB.id)return;
  const n=SUBJ.find(s=>s.id===id)||SUBJ[0],t=THEMES[n.theme]||THEMES.polis,img=n.hero||t.heroImage;
  const pre=Promise.all([img?(()=>{const i=new Image();i.src=img;return i.decode().catch(()=>{})})():0]);
  await Promise.race([pre,new Promise(r=>setTimeout(r,1500))]);softSwap(()=>loadSubject(id))}
function pickTheme(k){ls.set('theme:'+SUB.id,k);applyTheme(k);openSheet()}
document.getElementById('pick').onclick=()=>openSheet(true);
document.getElementById('mine').onclick=()=>window.openMe?window.openMe():openSheet();
document.getElementById('sheetClose').onclick=()=>closeSheetEl(sheet);
sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheetEl(sheet)});

/* ---------- daily reminders (web push) ---------- */
const API=window.LB_API||'';  // server for push + built-in Gemini (Cloudflare, later). Empty = off.
const pushOn=document.getElementById('pushOn'),pushHour=document.getElementById('pushHour'),pushNote=document.getElementById('pushNote');
for(let h=5;h<=23;h++)pushHour.add(new Option((h%12||12)+(h<12?' am':' pm'),h));
pushHour.value=ls.get('pushHour')||'19';pushOn.checked=ls.get('push')==='1';
const b64=s=>{const p='='.repeat((4-s.length%4)%4),r=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(r,c=>c.charCodeAt(0))};
function studyState(){const next=ids.find(i=>IDX[i]&&!S.done[i]);let chapter='',left=0;
  if(next){const [p,u]=next.split('-');chapter=MAP[p].units[u][0];left=MAP[p].units[u][1].filter((_,k)=>!S.done[`${p}-${u}-${k}`]).length}
  return {streak:streak(),doneDay:allDays().has(today())?today():'',subject:SUB.title,next:next?IDX[next].title:'',chapter,chapterLeft:left}}
/* In the Android app (Capacitor), reminders are scheduled on the phone and the widget reads the study state. */
const CAP=window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform();
async function nativeSync(off){const P=Capacitor.Plugins,st=studyState(),studied=!!st.doneDay;
  const [cp,cu]=(ids.find(i=>IDX[i]&&!S.done[i])||'0-0-0').split('-'),chTotal=MAP[cp]?MAP[cp].units[cu][1].length:0;
  const accent=getComputedStyle(document.documentElement).getPropertyValue('--gold').trim()||'#F2C46D';
  const sstreak=days=>{const set=new Set(days||[]);let n=0,d=new Date();if(!set.has(ds(d)))d.setDate(d.getDate()-1);while(set.has(ds(d))){n++;d.setDate(d.getDate()-1)}return n};
  const subjects=allS().map(({s,p})=>({t:s.title,streak:sstreak(p.days),done:Object.keys(p.done||{}).length})).filter(x=>x.done||x.streak).sort((a,b)=>b.streak-a.streak||b.done-a.done).slice(0,4);
  try{await P.Preferences.set({key:'widget',value:JSON.stringify({...st,sid:SUB.id,studiedToday:studied,days:[...allDays()].sort().slice(-60),chapterTotal:chTotal,accent,subjects})})}catch(e){}
  const LN=P.LocalNotifications;if(!LN)return;
  try{const pend=await LN.getPending();if(pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))})}catch(e){}
  if(off||ls.get('push')!=='1')return;
  const list=(window.LBN?LBN.build(nudgeBase()):[]).map(n=>({id:n.id,title:n.title,body:n.body,largeIcon:'lumen_'+n.img,smallIcon:'ic_stat_bulb',schedule:{at:n.at,allowWhileIdle:true},extra:{url:'./?go=continue',type:n.type}}));
  if(list.length)await LN.schedule({notifications:list})}
/* everything the nudge engine needs to know about where you are right now */
function nudgeBase(){const now=new Date(),st=studyState(),all=[...allDays()].sort(),last=all[all.length-1],ri=runs(),xs=stats(),lv=lvlOf(xs.xp),T=d=>Date.parse(d+'T00:00:00');
  const gap0=last?Math.max(0,Math.round((T(today())-T(last))/864e5)):1;let prevRun=0;if(last){prevRun=1;for(let i=all.length-2;i>=0&&Math.round((T(all[i+1])-T(all[i]))/864e5)===1;i--)prevRun++}
  const X=window.LBX||{},g=X.goalN?X.goalN():1,tl=X.todayLessons?X.todayLessons():0;
  let testReady='';outer:for(let pi=0;pi<MAP.length;pi++)for(let ui=0;ui<MAP[pi].units.length;ui++){const u=MAP[pi].units[ui];if(u[1].length&&u[1].every((_,k)=>S.done[`${pi}-${ui}-${k}`])&&!(S.tests&&S.tests[`${pi}-${ui}-T`])){testReady=u[0];break outer}}
  const close=badgeState().all.filter(b=>!b.got&&b.need>1&&b.cur/b.need>=.6&&b.need-b.cur<=5).sort((a,b)=>(b.cur/b.need)-(a.cur/a.need))[0],unit={lessons:'lesson',best:'day',perfect:'perfect quiz',tests80:'strong test',tests:'test',rv:'review',learned:'question',mixN:'mixed test',subs:'subject',xp:'XP',dcN:'daily challenge',blitzBest:'point'};
  let saved=0;try{saved=allS().reduce((n,{p})=>n+(p.sv||[]).filter(x=>!x.x).length,0)}catch(e){}
  return{now,hour:+pushHour.value,freq:+(ls.get('pushFreq')||2),gap0,streak:ri.cur,bank:ri.bank,prevRun,subject:SUB.title,next:st.next,chapter:st.chapter,chapterLeft:st.chapterLeft,rdue:rdue().length,
    finished:Object.keys(S.done).filter(i=>!i.endsWith('-T')).length,dailyDone:X.dailyDone?X.dailyDone():false,goalMet:tl>=g,goalLeft:Math.max(0,g-tl),blitzBest:xs.blitzBest,saved,xpLeft:lv.next?lv.next-lv.xp:0,level:lv.n+1,
    badge:close?close.t:'',badgeLeft:close?`${close.need-close.cur} ${unit[close.unit]||'step'}${close.need-close.cur>1&&close.unit!=='xp'&&close.unit!=='best'?'s':close.unit==='best'&&close.need-close.cur>1?'s':''}`:'',testReady}}
async function pushSync(off){if(CAP)return nativeSync(off);try{
  if(!('serviceWorker' in navigator)||!('PushManager' in window))return;
  const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
  if(off){if(sub){await fetch(API+'/api/push-sync',{method:'POST',body:JSON.stringify({sub,off:true})});await sub.unsubscribe()}return}
  if(ls.get('push')!=='1')return;
  if(!API)return;
  if(!sub){const {key}=await fetch(API+'/api/push-key').then(r=>r.json());sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(key)})}
  await fetch(API+'/api/push-sync',{method:'POST',body:JSON.stringify({sub,hour:+pushHour.value,tz:new Date().getTimezoneOffset(),...studyState()})});
}catch(e){console.warn('push',e)}}
pushOn.onchange=async()=>{
  if(pushOn.checked){
    if(CAP){const r=await Capacitor.Plugins.LocalNotifications.requestPermissions();if(r.display!=='granted'){pushOn.checked=false;pushNote.textContent='Notifications are blocked. Allow them in Android settings for Light Bulb.';return}
      ls.set('push','1');pushNote.textContent='On. You’ll get a reminder at '+pushHour.selectedOptions[0].text+'.';pushSync();return}
    if(!('Notification' in window)||!('PushManager' in window)){pushOn.checked=false;pushNote.textContent='This browser can’t show reminders. Install the app from Chrome first.';return}
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){pushOn.checked=false;pushNote.textContent='Notifications are blocked. Allow them in Chrome’s site settings, then try again.';return}
    ls.set('push','1');pushNote.textContent='On. You’ll get a reminder at '+pushHour.selectedOptions[0].text+'.';pushSync()}
  else{ls.set('push','0');pushNote.textContent='Off.';pushSync(true)}};
const pushFreq=document.getElementById('pushFreq');if(pushFreq){pushFreq.value=ls.get('pushFreq')||'2';pushFreq.onchange=()=>{ls.set('pushFreq',pushFreq.value);if(pushOn.checked)pushSync()}}
const pushTest=document.getElementById('pushTest'),pushPrev=document.getElementById('pushPrev');
if(pushTest)pushTest.onclick=async()=>{const smp=window.LBN?LBN.sample(nudgeBase()):null;if(!smp)return;window.Feel&&Feel.play('open');
  if(pushPrev)pushPrev.innerHTML=`<img src="art/lumen/${{neutral:'expressions-angles-1',risk:'streak-2',kept:'streak-1',lost:'streak-3'}[smp.img]}.webp" alt=""><div><b>${esc(smp.title)}</b><span>${esc(smp.body)}</span></div>`;
  if(CAP&&Capacitor.Plugins.LocalNotifications){const LN=Capacitor.Plugins.LocalNotifications;try{const r=await LN.requestPermissions();if(r.display!=='granted'){pushNote.textContent='Notifications are blocked. Allow them in Android settings for Light Bulb.';return}
    await LN.schedule({notifications:[{id:9001,title:smp.title,body:smp.body,largeIcon:'lumen_'+smp.img,smallIcon:'ic_stat_bulb',schedule:{at:new Date(Date.now()+4000),allowWhileIdle:true},extra:{type:smp.type}}]});pushNote.textContent='Sent. It lands in a few seconds.'}catch(e){pushNote.textContent='Could not schedule the test.'}}
  else pushNote.textContent='This is how it will look. Real notifications work in the Android app.'};
pushHour.onchange=()=>{ls.set('pushHour',pushHour.value);if(pushOn.checked){pushNote.textContent='On. You’ll get a reminder at '+pushHour.selectedOptions[0].text+'.';pushSync()}};

/* ---------- shortcuts (?go=continue|test|search) ---------- */
function handleGo(){const go=new URLSearchParams(location.search).get('go');if(!go)return;history.replaceState(null,'',location.pathname);
  const next=ids.find(i=>IDX[i]&&!S.done[i]);
  if(go==='continue'&&next)openL(next);
  else if(go==='test'&&next){const [p,u]=next.split('-');openTest(+p,+u)}
  else if(go==='search'){show('search');document.getElementById('q').focus()}}

/* every time the app comes to the front, rebuild the schedule so it never runs dry */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&CAP&&ls.get('push')==='1')setTimeout(()=>pushSync(),600)});
if(CAP&&Capacitor.Plugins.LocalNotifications)Capacitor.Plugins.LocalNotifications.addListener('localNotificationActionPerformed',e=>{const t=e&&e.notification&&e.notification.extra&&e.notification.extra.type,n=ids.find(i=>IDX[i]&&!S.done[i]);
  setTimeout(()=>{if(t==='daily'&&window.openDaily)openDaily();else if(t==='blitz'&&window.openBlitz)openBlitz();else if(t==='review'&&window.openReview)openReview();else if(t==='recap'&&window.openRecap)openRecap();
    else if(t==='test'&&n){const [p,u]=n.split('-');openTest(+p,+u)}else if(n)openL(n)},400)});
/* ---------- loading screen ---------- */
(()=>{const box=document.querySelector('#splash .sp-stars');if(!box)return;let h='';
  for(let i=0;i<45;i++){const z=(Math.random()*2.2+.6).toFixed(1);h+=`<b style="left:${(Math.random()*100).toFixed(2)}%;top:${(Math.random()*100).toFixed(2)}%;--z:${z}px;--t:${(Math.random()*3+2).toFixed(1)}s;--d:${(Math.random()*3).toFixed(1)}s"></b>`}
  box.innerHTML=h})();
const splashStart=Date.now();
function hideSplash(){const s=document.getElementById('splash');if(!s||s.classList.contains('out'))return;setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),800)},Math.max(0,1800-(Date.now()-splashStart)))}
setTimeout(hideSplash,6000);
let DOODLES={};
const mk=(u,cls)=>`<i class="${cls}" style="--u:url('${u}')"></i>`;
const doodle=(id,cls='dd')=>{const [p,u]=id.split('-'),k=p+'-'+u;return SUB&&((DOODLES.units||{})[SUB.id]||[]).includes(k)?mk(`art/doodles/${SUB.id}/${k}.svg`,cls):''};
// lesson doodles: cover (lessonId) and key cards (lessonId_k)
let DMAP={};
const svKey=(sid,id,k)=>`${sid}/${id}_${k}`;
const isSaved=(id,k)=>!!(S.sv||[]).find(x=>x.key===svKey(SUB.id,id,k)&&!x.x);
const bkBtn=k=>/^(REVIEW|MIX|DAILY)$|-T$/.test(cur)?'':`<button class="bk${isSaved(cur,k)?' on':''}" data-k="${k}" aria-label="Save this card"></button>`;
function toggleSave(k){const key=svKey(SUB.id,cur,k),l=L[cur],c=l&&l.cards[k];if(!c)return false;S.sv=S.sv||[];const x=S.sv.find(y=>y.key===key);
  if(x&&!x.x){x.x=1;x.ts=Date.now();save();return false}
  if(x){x.x=0;x.ts=Date.now()}else S.sv.push({key,s:SUB.id,id:cur,k,t:l.title,h:c.h,ts:Date.now()});save();return true}

/* doodle library: one doodle, or a pair shown side by side (second one slightly lower), picked per card by doodle-map.json */
const dlib=(ids,cls)=>{if(!ids||!ids.length)return '';const one=i=>`<i class="dd ${ids.length>1?'dp':cls.replace(/^dd /,'')}" style="--u:url('art/doodle-lib/${i}.svg')"></i>`;
  return ids.length>1?`<div class="ddpair ${cls.replace(/^dd /,'')}">${ids.slice(0,2).map(one).join('')}</div>`:`<i class="${cls}" style="--u:url('art/doodle-lib/${ids[0]}.svg')"></i>`};
const ldood=(name,cls)=>SUB&&((DOODLES.lessons||{})[SUB.id]||[]).includes(name)?mk(`art/doodles/${SUB.id}/L/${name}.svg`,cls):'';
(async()=>{SUBJ=await fetch('subjects.json').then(r=>r.json());DOODLES=await fetch('doodles.json').then(r=>r.json()).catch(()=>({}));fetch('doodle-map.json').then(r=>r.json()).then(j=>DMAP=j).catch(()=>{});fetch('photos.json').then(r=>r.json()).then(j=>PHOTOS=j).catch(()=>{});await loadSubject(ls.get('subject')||SUBJ[0].id);await Promise.race([document.getElementById('heroArt').ready,new Promise(r=>setTimeout(r,3500))]);checkBadges(true);hideSplash();handleGo();prefetchSubjects();window.askNudges&&askNudges();import('./account.js').catch(e=>{const a=document.getElementById('acct');if(a)a.innerHTML='<p class="note">Sign-in needs the internet. Your progress is still saved on this phone.</p>'});pushSync()})();
/* ---------- chapter tests: 15 questions drawn from every lesson in the chapter ---------- */
async function openReview(){const due=rdue().sort((a,b)=>a.due-b.due).slice(0,15),quiz=[];
  try{for(const r of due){const l=await getLesson(r.id);if(l.quiz[r.q])quiz.push({...l.quiz[r.q],_r:r,_t:l.title})}}catch(e){alert('Review could not load. Check your connection.');return}
  if(!quiz.length)return;L.REVIEW={title:'Review',emoji:'↻',cards:[],quiz};await openL('REVIEW');
  const c=deck.querySelector('.cover');if(c)c.innerHTML=`${LUM('review-1','lumcov')}<div class="tag">Review</div><h2>${quiz.length} question${quiz.length==1?'':'s'} you missed</h2><p class="hint">Swipe left to begin</p>`}
/* Mixed revision: 20 questions drawn from lessons you have finished, leaning towards the ones you scored lower on. */
async function openMix(){const done=Object.keys(S.done).filter(i=>IDX[i]&&!i.endsWith('-T'));if(done.length<3)return;
  const pick=done.map(i=>({i,k:(S.scores[i]??.7)+Math.random()*.5})).sort((a,b)=>a.k-b.k).slice(0,Math.min(12,done.length)).map(x=>x.i),pool=[];
  try{const ls_=await Promise.all(pick.map(getLesson));ls_.forEach((l,j)=>{const idx=l.quiz.map((_,q)=>q).sort(()=>Math.random()-.5).slice(0,2);idx.forEach(q=>pool.push({...l.quiz[q],_r:{id:pick[j],q},_t:l.title}))})}
  catch(e){alert('The test could not load. Check your connection.');return}
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const quiz=pool.slice(0,20);L.MIX={title:'Mixed revision',emoji:'⚄',cards:[],quiz};await openL('MIX');
  const c=deck.querySelector('.cover');if(c)c.innerHTML=`${LUM('review-6','lumcov')}<div class="tag">Mixed revision</div><h2>${quiz.length} questions from across what you've learned</h2><p class="hint">Swipe left to begin</p>`}
async function openTest(pi,ui){const u=MAP[pi].units[ui],pool=[];
  try{for(let k=0;k<u[1].length;k++){const l=await getLesson(`${pi}-${ui}-${k}`);l.quiz.forEach(q=>pool.push(q))}}catch(e){alert('The test could not load. Check your connection.');return}
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  const id=`${pi}-${ui}-T`;L[id]={title:'Chapter test: '+u[0],emoji:'✎',cards:[],quiz:pool.slice(0,Math.min(15,pool.length))};openL(id)}

/* ---------- search ---------- */
const SI={};
async function searchIndex(sub){if(!SI[sub.id]){const r=await fetch((sub.dir==='.'?'':sub.dir+'/')+'lessons/search.json');SI[sub.id]=r.ok?await r.json():[]}return SI[sub.id]}
const hl=(t,ws)=>{let e=esc(t);ws.forEach(w=>{e=e.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>')});return e};
let qTimer;
async function runSearch(){
  const q=document.getElementById('q').value.trim().toLowerCase(),out=document.getElementById('results');
  if(q.length<2){out.innerHTML=`<div class="lumsearch"><span class="ltile lg">${LUM('study-1')}</span><p>What are we looking for?</p></div>`;return}
  const ws=q.split(/\s+/),subs=document.getElementById('qAll').checked?SUBJ:[SUB],hits=[];
  for(const sub of subs){const idx=await searchIndex(sub);
    for(const [id,title,cards] of idx){const tl=title.toLowerCase();let best=-1,score=0;
      if(ws.every(w=>tl.includes(w)))score=100;
      cards.forEach(([h,b],i)=>{const t=(h+' '+b).toLowerCase();if(ws.every(w=>t.includes(w))){const sc=(ws.every(w=>h.toLowerCase().includes(w))?20:5);if(sc+score>score&&best<0){best=i}score+=sc}});
      if(score)hits.push({sub,id,title,score,card:best,snip:best>=0?cards[best]:null})}}
  hits.sort((a,b)=>b.score-a.score);
  out.innerHTML=hits.slice(0,60).map((x,k)=>{let snip='';if(x.snip){const t=x.snip[1],i=Math.max(0,t.toLowerCase().indexOf(ws[0])-60);snip=(i?'…':'')+t.slice(i,i+160)+'…'}
    return `<button class="hit" data-k="${k}"><b>${hl(x.title,ws)}</b><small>${esc(x.sub.title)} · ${x.snip?hl(x.snip[0],ws):'Lesson'}</small><span>${hl(snip,ws)}</span></button>`}).join('')||'<p class="note" style="color:var(--sub)">No lessons match.</p>';
  out._hits=hits;
}
document.getElementById('srch').onclick=()=>{show('search');runSearch();document.getElementById('q').focus()};
document.getElementById('srchClose').onclick=back;
document.getElementById('q').addEventListener('input',()=>{clearTimeout(qTimer);qTimer=setTimeout(runSearch,200)});
document.getElementById('qAll').onchange=runSearch;
document.getElementById('results').addEventListener('click',async e=>{const b=e.target.closest('.hit');if(!b)return;const x=document.getElementById('results')._hits[+b.dataset.k];
  if(x.sub.id!==SUB.id)await loadSubject(x.sub.id);openL(x.id,x.card)});

/* ---------- ask a doubt ---------- */
const askSheet=document.getElementById('askSheet'),chat=document.getElementById('chat');
const isGem=m=>m.startsWith('gemini'),keyName=m=>isGem(m)?'askKeyGemini':'askKey';
function keyHint(){const m=document.getElementById('model').value,k=document.getElementById('apiKey');k.placeholder=isGem(m)?(window.LB_API?'Optional: your own Gemini key (built-in one is used if empty)':'Your Gemini API key (from aistudio.google.com)'):'sk-ant-… (from console.anthropic.com)';k.value=''}
function askView(){const m=ls.get('askModel')||'gemini-flash-latest';document.getElementById('model').value=m;keyHint();const has=(isGem(m)&&!!window.LB_API)||!!ls.get(keyName(m));document.getElementById('keyBox').hidden=has;document.getElementById('chatBox').hidden=!has}
document.getElementById('askBtn').onclick=()=>{if(askSheet._lesson!==cur){chat.innerHTML='';askSheet._lesson=cur}askView();openSheetEl(askSheet)};
document.getElementById('askClose').onclick=()=>closeSheetEl(askSheet);
askSheet.addEventListener('click',e=>{if(e.target===askSheet)closeSheetEl(askSheet)});
document.getElementById('model').onchange=()=>{const m=document.getElementById('model').value;keyHint();if((isGem(m)&&window.LB_API)||ls.get(keyName(m))){ls.set('askModel',m);askView()}};
document.getElementById('saveKey').onclick=()=>{const m=document.getElementById('model').value,k=document.getElementById('apiKey').value.trim();ls.set('askModel',m);if(k)ls.set(keyName(m),k);if(!(isGem(m)&&window.LB_API)&&!ls.get(keyName(m)))return;askView()};
document.getElementById('changeKey').onclick=()=>{document.getElementById('keyBox').hidden=false;document.getElementById('chatBox').hidden=true};
document.getElementById('sendDoubt').onclick=async()=>{
  const ta=document.getElementById('doubt'),q=ta.value.trim();if(!q)return;ta.value='';
  const me=document.createElement('div');me.className='qa me';me.textContent=q;chat.appendChild(me);
  const ai=document.createElement('div');ai.className='qa ai';ai.textContent='Thinking…';chat.appendChild(ai);chat.scrollTop=chat.scrollHeight;
  if(!navigator.onLine){ai.textContent='You are offline. Asking a doubt needs the internet.';return}
  try{const {ask}=await import('./ask.js');
    const ansText=await ask({apiKey:ls.get(keyName(ls.get('askModel')||'gemini-flash-latest'))||'',model:ls.get('askModel')||'gemini-flash-latest',subject:SUB.full,lessonId:SUB.id+'/'+cur,lesson:L[cur],cardIndex:Math.max(0,Math.min(curCard,L[cur].cards.length-1)),question:q,onText:t=>{ai.textContent=t;chat.scrollTop=chat.scrollHeight}});window.onDoubt&&window.onDoubt({subject:SUB.id,subjectTitle:SUB.title,lessonId:cur,lessonTitle:L[cur].title,q,a:ansText})}
  catch(err){ai.textContent=(err&&err.status===401)?'That API key was rejected. Tap "Change key or model".':'Could not get an answer: '+(err&&err.message||err)}};

if('serviceWorker' in navigator){
  /* No forced reload on an update: the worker asks the network first, so pages are already fresh. */
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').then(r=>{r.update();navigator.serviceWorker.ready.then(g=>setTimeout(()=>{try{g.active&&g.active.postMessage('warm')}catch(e){}},6000))}).catch(()=>{}))}

/* Hide hosting badges or toolbars injected by the host (e.g. "Powered by Netlify"). */
(()=>{const kill=n=>{if(n.nodeType!==1||n.closest('.view,.sheet,.ambient'))return;
  const t=(n.textContent||'')+' '+(n.id||'')+' '+(n.className&&n.className.baseVal!==undefined?n.className.baseVal:n.className||'')+' '+(n.getAttribute('href')||'')+' '+(n.getAttribute('src')||'');
  if(/netlify/i.test(t))n.remove()};
  const sweep=()=>[...document.body.children].forEach(kill);
  new MutationObserver(m=>m.forEach(r=>r.addedNodes.forEach(kill))).observe(document.body,{childList:true});
  sweep();setTimeout(sweep,1500);setTimeout(sweep,5000)})();
