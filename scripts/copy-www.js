// Copies the web app into www/ for the Android build (Capacitor serves www/).
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),out=path.join(root,'mobile','www');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out);
for(const f of ['index.html','auth.html','styles.css','app.js','livehero.js','feel.js','mathify.js','extras.js','nudges.js','listen.js','ask.js','account.js','themes.js','icons.js','sw.js','subjects.json','doodles.json','doodle-map.json','syllabus.json','manifest.webmanifest','lessons','subjects','vendor','icons','art'])
  if(fs.existsSync(path.join(root,f)))fs.cpSync(path.join(root,f),path.join(out,f),{recursive:true,filter:s=>!/art[\\/](photos|photo_queries)/.test(s)&&!/art[\\/]lumen[\\/]sheets/.test(s)});  // photos load from the website; keeps the app small
console.log('www ready');
