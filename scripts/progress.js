// node scripts/progress.js : lessons written vs planned for every subject
const fs=require('fs');process.chdir(require('path').join(__dirname,'..'));
for(const s of JSON.parse(fs.readFileSync('subjects.json','utf8'))){
 const d=s.dir==='.'?'':s.dir+'/';if(!fs.existsSync(d+'syllabus.json')){console.log(s.id.padEnd(14),'no syllabus yet');continue}
 const syl=JSON.parse(fs.readFileSync(d+'syllabus.json','utf8'));let n=0,w=0;
 syl.forEach((p,i)=>p.units.forEach((u,j)=>u[1].forEach((t,k)=>{n++;if(fs.existsSync(`${d}lessons/${i}-${j}-${k}.json`))w++})));
 console.log(s.id.padEnd(14),`${w}/${n}`)}
