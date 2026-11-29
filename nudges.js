/* Lumen's nudges: 30 notification types, scheduled on the phone (no server). Lumen is dry, dignified and short.
   build(ctx) returns the next 7 days of notifications for LocalNotifications.schedule(); app.js rebuilds them whenever your progress changes,
   so "your streak ends tonight" never fires after you have studied. */
(()=>{
const T=(s,c)=>s.replace(/\{(\w+)\}/g,(m,k)=>c[k]==null?'':c[k]);
/* time: [hour, minute] fixed slot, or 'main' = the hour the user chose.  img: which Lumen picture rides along (widget drawables). */
const C=[
/* ---- 1-4: the daily lesson reminder (main slot) ---- */
{id:'ready',slot:'main',img:'neutral',when:c=>true,v:[
 ['Case file open','Today\'s lesson is ready. About {mins} minutes of your time.'],
 ['Inspector Lumen reporting','The {subject} file is on the desk. One lesson will do.'],
 ['A quiet moment?','There is a lesson waiting. I will not rush you. Much.']]},
{id:'next',slot:'main',img:'neutral',when:c=>!!c.next,v:[
 ['Next up: {next}','Ten cards, ten questions. I have the coffee ready.'],
 ['"{next}"','That is today\'s file. Open it when you are ready.'],
 ['Lesson pending','{next} has been waiting for you. It is patient. I am less so.']]},
{id:'chapter',slot:'main',img:'neutral',when:c=>c.chapterLeft>0&&c.chapterLeft<=3,v:[
 ['{chapterLeft} to close {chapter}','Nearly there. Finish the chapter and the case is closed.'],
 ['{chapter} is almost done','{chapterLeft} lesson{chapterS} left, then the chapter test. Stars await.']]},
{id:'casefile',slot:'main',img:'neutral',when:c=>true,v:[
 ['New evidence','A fresh lesson has come in on {subject}. Take a look.'],
 ['Light Bulb','Small steps, every day. That is how files get solved.'],
 ['Time for a lesson','Fifteen minutes. That is all I am asking.']]},
/* ---- 5-8: time of day ---- */
{id:'morning',slot:[8,10],img:'neutral',minFreq:2,when:c=>true,v:[
 ['Morning. Chai first.','Then a lesson. In that order, ideally.'],
 ['Good morning','Today\'s case file is open: {subject}.']]},
{id:'lunch',slot:[13,5],img:'neutral',minFreq:2,when:c=>true,v:[
 ['Lunch break','A short lesson fits between bites. I checked.'],
 ['Midday','Ten minutes of {subject} would not hurt anyone.']]},
{id:'evening',slot:[18,30],img:'neutral',minFreq:2,when:c=>true,v:[
 ['Winding down?','A calm lesson before dinner. Case files love the evening.'],
 ['Evening, detective','The lesson is still on the desk, as promised.']]},
{id:'late',slot:[22,15],img:'neutral',minFreq:3,prio:38,when:c=>c.gap<=1,v:[
 ['Late, but it counts','A short lesson still counts toward the day.'],
 ['Night shift','Even a few cards keep the habit alive.']]},
/* ---- 9-15: streak ---- */
{id:'risk-soft',slot:[18,0],img:'risk',prio:90,when:c=>c.gap===1&&c.streak>=2&&c.bank===0,v:[
 ['Your {streak}-day streak needs you','Evening, and no lesson yet. There is still time.'],
 ['Streak check','{streak} days running. Let us keep it that way.']]},
{id:'risk-hard',slot:[21,0],img:'risk',prio:100,when:c=>c.gap===1&&c.streak>=2&&c.bank===0,v:[
 ['Your {streak}-day streak ends at midnight','One lesson saves it. I am not joking.'],
 ['Streak in danger','{streak} days at stake. Open the app. Please.'],
 ['Three hours left','A {streak}-day streak is on the line. One lesson.']]},
{id:'risk-last',slot:[23,0],img:'risk',prio:95,minFreq:2,when:c=>c.gap===1&&c.streak>=3&&c.bank===0,v:[
 ['Last call','One hour. {streak} days. A single lesson saves them all.'],
 ['Final warning','Midnight is close. You know what to do.']]},
{id:'freeze-pending',slot:[20,0],img:'neutral',prio:85,when:c=>c.gap===2&&c.bank>0&&c.streak>0,v:[
 ['A streak freeze is standing by','Yesterday slipped by. The freeze will cover it if you study today.'],
 ['You have a freeze','It will save the {streak}-day streak, once. Study today to use it.']]},
{id:'freeze-banked',slot:[21,0],img:'neutral',prio:88,when:c=>c.gap===1&&c.bank>0&&c.streak>=2,v:[
 ['You are covered tonight','A freeze is banked, so one missed day will not break your {streak}-day streak. A lesson keeps it clean.'],
 ['Streak freeze on standby','Skip tonight and it will cover you once. Study and you keep it for later.']]},
{id:'milestone',slot:'main',img:'kept',prio:70,when:c=>c.milestoneIn>0&&c.milestoneIn<=2&&c.gap<=1,v:[
 ['{milestoneIn} day{milestoneS} to {milestone}','You are {streak} days in. Do not stop now.'],
 ['Close to {milestone} days','Two more lessons on two more days. I will be watching.']]},
{id:'lost',slot:'main',img:'lost',prio:80,when:c=>c.gap>=2&&c.bank===0&&c.prevRun>=3&&c.gap<=3,v:[
 ['Fresh start','The {prevRun}-day streak ended. It happens. Start the next one today.'],
 ['New file, new streak','Yesterday is closed. Today is open. One lesson begins it.']]},
/* ---- 16-19: coming back ---- */
{id:'miss2',slot:'main',img:'neutral',when:c=>c.gap===2&&c.streak===0&&c.prevRun<3,v:[
 ['Two days quiet','The file is where you left it. No judgement. A little.'],
 ['Still there?','{subject} misses you. So do I.']]},
{id:'miss3',slot:'main',img:'lost',when:c=>c.gap===3,v:[
 ['Three days','I have kept the desk tidy. One lesson and we are back on track.'],
 ['Come back','A short lesson is all it takes to restart the habit.']]},
{id:'miss7',slot:'main',img:'lost',when:c=>c.gap===7,v:[
 ['A week already','Your progress is safe. Come and see how much you remember.'],
 ['Seven days','I will not mention it again. Just one lesson.']]},
{id:'miss14',slot:'main',img:'lost',when:c=>c.gap>=14&&c.gap%7===0,v:[
 ['Inspector Lumen is still here','The case file is open whenever you are ready.'],
 ['No rush','Whenever you return, we pick up exactly where you stopped.']]},
/* ---- 20-24: feature nudges ---- */
{id:'review',slot:[12,30],img:'neutral',prio:60,minFreq:2,when:c=>c.rdue>0,v:[
 ['{rdue} question{rdueS} to review','Things you missed are due back. Two minutes will do.'],
 ['Review time','{rdue} old questions are waiting to be made permanent.']]},
{id:'daily',slot:[16,0],img:'kept',prio:55,minFreq:2,when:c=>c.finished>=3&&!c.dailyDone,v:[
 ['Daily challenge','Five questions. Bonus XP. A perfect score pays extra.'],
 ['Today\'s challenge','It resets at midnight. Five quick questions.']]},
{id:'blitz',slot:[17,30],img:'kept',prio:30,minFreq:3,when:c=>c.finished>=3,v:[
 ['Blitz?','Sixty seconds. {blitzLine}'],
 ['Quick round','Combos multiply your score. See how far you get.']]},
{id:'goal',slot:[19,30],img:'neutral',prio:65,minFreq:2,when:c=>!c.goalMet&&c.goalLeft>0,v:[
 ['{goalLeft} lesson{goalS} to your goal','Close the ring for today.'],
 ['Daily goal','You are {goalLeft} lesson{goalS} short. Easily done.']]},
{id:'test',slot:'main',img:'neutral',prio:75,when:c=>!!c.testReady,v:[
 ['Chapter test ready','{testReady} is fully read. Take the test and earn your stars.'],
 ['Case closed?','Every lesson in {testReady} is done. The test is next.']]},
/* ---- 25-30: rhythm and rewards ---- */
{id:'recap',slot:[19,0],img:'kept',prio:84,when:c=>c.dow===0,v:[
 ['Your week','Sunday. Your weekly recap is ready: lessons, XP, strongest subject.'],
 ['Weekly recap','See how the week went before the next one starts.']]},
{id:'monday',slot:[8,30],img:'neutral',prio:35,when:c=>c.dow===1,v:[
 ['New week, clean desk','Start it with one lesson. Everything else follows.'],
 ['Monday','A fresh week. A fresh file. You first.']]},
{id:'weekend',slot:[11,0],img:'neutral',prio:25,when:c=>c.dow===6,v:[
 ['Saturday lesson','No pressure. Just one, with something warm to drink.'],
 ['Weekend file','A relaxed lesson. The kind that actually sticks.']]},
{id:'badge',slot:[12,0],img:'kept',prio:45,minFreq:2,when:c=>!!c.badge,v:[
 ['One step from "{badge}"','{badgeLeft} to go. Almost yours.'],
 ['"{badge}" is close','{badgeLeft} more and it is earned.']]},
{id:'saved',slot:[20,30],img:'neutral',prio:20,minFreq:3,when:c=>c.saved>=3,v:[
 ['{saved} saved cards','You bookmarked them for a reason. Have a look.'],
 ['Your saved shelf','A few minutes with the cards you marked.']]},
{id:'level',slot:[17,0],img:'kept',prio:58,minFreq:2,when:c=>c.xpLeft>0&&c.xpLeft<=60,v:[
 ['{xpLeft} XP to level {level}','One lesson gets you there.'],
 ['Level {level} is close','{xpLeft} XP. A single lesson covers it.']]}
];
const MILESTONES=[3,7,14,30,50,100,200,365];
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ctxFor(base,d){
  const c={...base};c.gap=base.gap0+d;c.d=d;
  const day=new Date(base.now);day.setDate(day.getDate()+d);c.dow=day.getDay();
  const nm=MILESTONES.find(m=>m>c.streak);c.milestone=nm||0;c.milestoneIn=nm?nm-c.streak:0;c.milestoneS=c.milestoneIn===1?'':'s';
  c.chapterS=c.chapterLeft===1?'':'s';c.rdueS=c.rdue===1?'':'s';c.goalS=c.goalLeft===1?'':'s';c.mins=15;
  c.blitzLine=c.blitzBest?`Your best is ${c.blitzBest}. Beat it.`:'See how many you can get.';
  return c}
function place(day,slot,slots,gapMs){const t0=fire(day,slot,12);for(const off of [0,3,-3,5,-5]){const t=new Date(t0.getTime()+off*3600e3),h=t.getHours()+t.getMinutes()/60;if(h<8||h>22.75)continue;if(slots.every(s=>Math.abs(s.at-t)>=gapMs))return t}return null}
function fire(day,slot,hour){const t=new Date(day);if(slot==='main')t.setHours(hour,0,0,0);else t.setHours(slot[0],slot[1],0,0);return t}
/* freq: 1 gentle (the reminder, plus the urgent streak warning), 2 normal (up to 2 a day), 3 chatty (up to 3 a day) */
function build(base){
  const out=[],lastDay={},seed=base.now.getFullYear()*1000+base.now.getMonth()*50+base.now.getDate(),r=rng(seed);
  const cap=base.freq>=3?3:base.freq===2?2:1;
  const urgentOrder=['risk-hard','freeze-banked','freeze-pending','risk-soft','risk-last'],urgentAlt=['risk-hard','freeze-banked','freeze-pending','risk-last','risk-soft'];
  const horizon=base.horizon||30;
  for(let d=0;d<horizon;d++){
    const far=d>=7,skip=far&&!(d<14?d%2===0:d%3===0);if(skip)continue;
    const c=ctxFor(base,d),day=new Date(base.now);day.setDate(day.getDate()+d);
    const studied=c.gap===0,slots=[];
    /* 1. the main reminder, at the hour the user chose. Coming-back messages beat situational ones beat generic ones. */
    if(!studied){
      const elig=C.filter(t=>t.slot==='main'&&t.when(c)),comeback=elig.filter(t=>/^miss|^lost/.test(t.id)),strong=elig.filter(t=>t.prio&&!/^miss|^lost/.test(t.id)),generic=elig.filter(t=>!t.prio);
      let pool=comeback.length?comeback:strong.length&&r()<.7?strong:generic;
      let pick=pool.filter(t=>d-(lastDay[t.id]??-9)>=3);if(!pick.length)pick=pool;
      const t=pick[Math.floor(r()*pick.length)];lastDay[t.id]=d;slots.push({t,at:fire(day,'main',base.hour)})}
    if(far){const k=slots.length?0:0}
    /* 2. streak warnings: only for today and tomorrow, and fewer of them unless you asked for more */
    if(!studied&&d<=1){
      const want=base.freq>=3?2:1;let n=0;
      for(const id of (base.freq>=3&&r()<.5?urgentAlt:urgentOrder)){if(n>=want||slots.length>=cap+(base.freq===1?1:0))break;const t=C.find(x=>x.id===id);if(!t.when(c))continue;if(id==='risk-last'&&base.freq<3)continue;
        const at=place(day,t.slot,slots,40*60*1000);if(!at)continue;slots.push({t,at});n++;lastDay[id]=d}}
    /* 3. everything else, scored by priority with a penalty for what was just used, up to the daily cap */
    if(base.freq>1&&!far){
      const ex=C.filter(t=>t.slot!=='main'&&!(t.prio>=85)&&t.when(c)&&(t.minFreq||1)<=base.freq&&!(t.id==='late'&&studied));
      const scored=ex.map(t=>({t,sc:(t.prio||12)+r()*14-(d-(lastDay[t.id]??-9)<3?60:0)})).sort((a,b)=>b.sc-a.sc);
      for(const {t,sc} of scored){if(slots.length>=cap||sc<0)break;const at=place(day,t.slot,slots,100*60*1000);if(!at)continue;slots.push({t,at});lastDay[t.id]=d}}
    let k=0;for(const s of slots){if(s.at<=base.now)continue;const h=s.at.getHours();if(h<7||h>23)continue;
      const v=s.t.v[Math.floor(r()*s.t.v.length)];out.push({id:1000+d*10+k++,type:s.t.id,img:s.t.img,title:T(v[0],c),body:T(v[1],c),at:s.at})}
  }
  return out.sort((a,b)=>a.at-b.at)}
function sample(base,id){const t=id?C.find(x=>x.id===id):C[Math.floor(Math.random()*C.length)],c=ctxFor({...base,gap0:Math.max(base.gap0,1)},0),v=t.v[Math.floor(Math.random()*t.v.length)];return{type:t.id,img:t.img,title:T(v[0],c),body:T(v[1],c)}}
window.LBN={catalog:C,build,sample,count:C.length};
})();
