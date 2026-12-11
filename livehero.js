/* Living hero banner: a painted, animated scene per subject with Inspector Lumen front and centre.
   Backdrops are drawn once to an offscreen canvas; only the moving layers redraw each frame, and only while the home screen is visible. */
(()=>{
/* ---------- scene engine: every subject is a painted backdrop (drawn once) plus many animated layers ---------- */
const T=Math.PI*2,sin=Math.sin,cos=Math.cos,rnd=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
const h2r=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).join(',')};
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,T);c.fill()}
function ticks(c,x,y,r,n,l,rot){c.beginPath();for(let i=0;i<n;i++){const a=rot+i*T/n,k=i%6===0?l*2:l;c.moveTo(x+cos(a)*r,y+sin(a)*r);c.lineTo(x+cos(a)*(r+k),y+sin(a)*(r+k))}c.stroke()}
function ring(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,T);c.stroke()}
function sp4(c,x,y,r,col,a){c.save();c.translate(x,y);c.globalAlpha=a;c.fillStyle=`rgb(${col})`;c.beginPath();c.moveTo(0,-r);c.quadraticCurveTo(r*.12,-r*.12,r,0);c.quadraticCurveTo(r*.12,r*.12,0,r);c.quadraticCurveTo(-r*.12,r*.12,-r,0);c.quadraticCurveTo(-r*.12,-r*.12,0,-r);c.fill();c.restore()}
function gear(c,x,y,r,n,rot,hole){c.beginPath();const s=T/n;for(let i=0;i<n;i++){const a=rot+i*s;c.lineTo(x+cos(a)*r*.82,y+sin(a)*r*.82);c.lineTo(x+cos(a+s*.18)*r,y+sin(a+s*.18)*r);c.lineTo(x+cos(a+s*.5)*r,y+sin(a+s*.5)*r);c.lineTo(x+cos(a+s*.68)*r*.82,y+sin(a+s*.68)*r*.82)}c.closePath();if(hole){c.moveTo(x+r*hole,y);c.arc(x,y,r*hole,0,T,true)}}
function bolt(c,x1,y1,x2,y2,j){c.beginPath();c.moveTo(x1,y1);const n=9;for(let i=1;i<n;i++){const k=i/n;c.lineTo(x1+(x2-x1)*k+rnd(-j,j),y1+(y2-y1)*k+rnd(-j,j))}c.lineTo(x2,y2);c.stroke()}
function skyline(c,W,H,col,a,y0,seed,kinds){let x=-W*.05;let s=seed;const r=()=>(s=(s*9301+49297)%233280)/233280;c.fillStyle=`rgba(${col},${a})`;
  while(x<W*1.05){const k=kinds[Math.floor(r()*kinds.length)],w=W*(.1+r()*.14);const h=H*(.05+r()*.13);
    if(k==='dome'){c.beginPath();c.rect(x,y0-h*.6,w,h*.6);c.moveTo(x+w*.12,y0-h*.6);c.quadraticCurveTo(x+w/2,y0-h*1.7,x+w*.88,y0-h*.6);c.fill();c.fillRect(x+w/2-1.5,y0-h*1.8,3,h*.3);c.fillRect(x-w*.06,y0-h*1.1,w*.06,h*1.1);c.fillRect(x+w,y0-h*1.1,w*.06,h*1.1)}
    else if(k==='gopuram'){for(let i=0;i<6;i++){const ww=w*(1-i*.14),hh=h*.26;c.fillRect(x+(w-ww)/2,y0-hh*(i+1),ww,hh+1)}c.fillRect(x+w/2-2,y0-h*1.75,4,h*.4)}
    else if(k==='fort'){c.fillRect(x,y0-h,w,h);for(let i=0;i<7;i++)c.fillRect(x+i*w/7,y0-h-h*.18,w/14,h*.18)}
    else if(k==='spire'){c.beginPath();c.moveTo(x,y0);c.lineTo(x+w*.5,y0-h*2);c.lineTo(x+w,y0);c.fill()}
    else if(k==='chim'){c.fillRect(x,y0-h*1.6,w*.16,h*1.6);c.fillRect(x+w*.3,y0-h*1.2,w*.12,h*1.2);c.fillRect(x+w*.5,y0-h*.8,w*.5,h*.8)}
    else if(k==='pillar'){c.fillRect(x+w*.35,y0-h*1.5,w*.3,h*1.5);c.fillRect(x+w*.28,y0-h*1.5,w*.44,h*.12);c.beginPath();c.arc(x+w*.5,y0-h*1.62,w*.12,0,T);c.fill()}
    else{c.fillRect(x,y0-h*.7,w,h*.7)}
    x+=w*(.8+r()*.4)}c.fillRect(0,y0,W,H-y0)}

/* ===== the eleven scenes. bg(c,C) paints once; draw(c,t,S,C) runs every frame. C = {W,H,u,A,cx,cy,col} ===== */
const SCENES={

psir:{bg(c,C){const{W,H,A}=C,vx=W/2,vy=H*.42;glow(c,vx,H*.02,W*.55,A,.4);
    c.strokeStyle=`rgba(${A},.13)`;c.lineWidth=1;for(let i=-9;i<=9;i++){c.beginPath();c.moveTo(vx,vy+H*.16);c.lineTo(vx+i*W*.17,H);c.stroke()}for(let k=1;k<8;k++){const y=H*.58+Math.pow(k/8,2)*H*.42;c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
    for(const side of[-1,1])for(let k=0;k<6;k++){const s=1/(1+k*.52),x=vx+side*W*.56*s,w=W*.11*s,top=vy-H*.5*s,bot=vy+H*.3*s;const g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.45,`rgba(${A},${.1+.12*s})`);g.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=g;c.fillRect(x-w/2,top,w,bot-top);
      c.strokeStyle=`rgba(${A},${.18*s})`;for(let j=1;j<6;j++){c.beginPath();c.moveTo(x-w/2+j*w/6,top);c.lineTo(x-w/2+j*w/6,bot);c.stroke()}c.fillStyle=`rgba(${A},${.22*s})`;c.fillRect(x-w*.66,top-w*.22,w*1.32,w*.22);c.fillRect(x-w*.6,bot,w*1.2,w*.18)}
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,H*.9,W,H*.1)},
  init(C){return{m:Array.from({length:110},()=>({x:rnd(0,C.W),y:rnd(0,C.H),r:rnd(.6,2.2),vy:rnd(-.35,-.06),ph:rnd(0,T)})),sc:Array.from({length:4},(_,i)=>({a:i*T/4,rr:rnd(.9,1.04)}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';
    for(let i=0;i<5;i++){const sw=sin(t/2600+i*1.3)*W*.04,x=W*(.1+i*.2)+sw,g=c.createLinearGradient(x,0,x+W*.1,H*.85);g.addColorStop(0,`rgba(${A},.2)`);g.addColorStop(1,`rgba(${A},0)`);c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+W*.09,0);c.lineTo(x+W*.3+sw,H*.85);c.lineTo(x+W*.04+sw,H*.85);c.fill()}
    c.strokeStyle=`rgba(${A},.55)`;c.lineWidth=1.6*u;const R=W*.46;ring(c,cx,cy,R,R,0);ticks(c,cx,cy,R,96,5*u,t/16000);
    c.strokeStyle=`rgba(${A},.4)`;c.lineWidth=1.2*u;ticks(c,cx,cy,R*.86,60,4*u,-t/11000);ring(c,cx,cy,R*.86,R*.86,0);
    c.setLineDash([2*u,9*u]);c.lineWidth=2.4*u;c.strokeStyle=`rgba(${A},.5)`;c.lineDashOffset=t/80;ring(c,cx,cy,R*.72,R*.72,0);c.setLineDash([]);
    for(let i=0;i<36;i++){const a=t/7000+i*T/36,r=R*.94,s=(2+2*sin(i*2.3+t/900))*u;c.fillStyle=`rgba(${A},.6)`;c.beginPath();c.arc(cx+cos(a)*r,cy+sin(a)*r,s*.5,0,T);c.fill()}
    for(let i=0;i<28;i++){const a=-t/9000+i*T/28,r=R*1.0;c.save();c.translate(cx+cos(a)*r,cy+sin(a)*r);c.rotate(a+PI/2);c.fillStyle=`rgba(${A},.55)`;c.beginPath();c.ellipse(0,0,2.2*u,7*u,0,0,T);c.fill();c.restore()}
    for(const s of S.sc){const a=s.a+t/5200,r=R*s.rr;c.save();c.translate(cx+cos(a)*r,cy+sin(a)*r);c.rotate(t/900+s.a);c.fillStyle='rgba(255,246,220,.85)';c.fillRect(-9*u,-3*u,18*u,6*u);c.fillStyle=`rgba(${A},.9)`;c.fillRect(-10*u,-4*u,3*u,8*u);c.fillRect(7*u,-4*u,3*u,8*u);c.restore()}
    for(const p of S.m){p.y+=p.vy;p.ph+=.03;if(p.y<-6){p.y=H+6;p.x=rnd(0,W)}c.fillStyle=`rgba(${A},${.3+.4*sin(p.ph)})`;c.beginPath();c.arc(p.x+sin(p.ph)*3,p.y,p.r*u*.8,0,T);c.fill()}}},

history:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.4,W*.6,A,.3);skyline(c,W,H,'20,10,4',.45,H*.62,11,['dome','gopuram','fort','pillar']);skyline(c,W,H,'28,14,6',.6,H*.72,5,['gopuram','dome','spire','fort']);skyline(c,W,H,'12,6,2',.9,H*.84,23,['fort','pillar','gopuram'])},
  init(C){return{emb:Array.from({length:90},()=>({x:rnd(0,C.W),y:rnd(0,C.H),r:rnd(.7,2.6),vy:rnd(-.8,-.25),ph:rnd(0,T),l:rnd(0,1)})),pg:Array.from({length:7},()=>({x:rnd(0,C.W),y:rnd(0,C.H),a:rnd(0,T),va:rnd(-.02,.02),vy:rnd(.25,.6),ph:rnd(0,T)})),ln:[.18,.5,.82].map((x,i)=>({x,len:.2+i%2*.08,ph:i*1.9}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const R=W*.4;
    c.save();c.translate(cx,cy);c.rotate(t/16000);c.strokeStyle=`rgba(${A},.5)`;c.lineWidth=2*u;ring(c,0,0,R,R,0);ring(c,0,0,R*.14,R*.14,0);ring(c,0,0,R*.92,R*.92,0);c.beginPath();for(let i=0;i<24;i++){const a=i*T/24;c.moveTo(cos(a)*R*.14,sin(a)*R*.14);c.lineTo(cos(a)*R*.92,sin(a)*R*.92)}c.stroke();c.fillStyle=`rgba(${A},.35)`;for(let i=0;i<24;i++){const a=i*T/24+T/48;c.beginPath();c.arc(cos(a)*R*.97,sin(a)*R*.97,2.4*u,0,T);c.fill()}c.restore();
    c.save();c.translate(cx,cy);c.rotate(-t/11000);c.strokeStyle=`rgba(${A},.3)`;c.lineWidth=1.2*u;ticks(c,0,0,R*1.12,120,4*u,0);c.setLineDash([10*u,6*u]);ring(c,0,0,R*1.04,R*1.04,0);c.setLineDash([]);c.restore();
    for(const l of S.ln){const ang=sin(t/1500+l.ph)*.16,x=l.x*W,L=l.len*H;c.save();c.translate(x,0);c.rotate(ang);c.strokeStyle=`rgba(${A},.45)`;c.lineWidth=1.2*u;c.beginPath();c.moveTo(0,0);c.lineTo(0,L);c.stroke();const fl=.75+.25*sin(t/90+l.ph*9)*sin(t/137);glow(c,0,L+14*u,70*u,A,.55*fl);c.fillStyle=`rgba(255,200,110,${.85*fl})`;c.fillRect(-7*u,L,14*u,20*u);c.strokeStyle=`rgba(${A},.9)`;c.strokeRect(-7*u,L,14*u,20*u);c.fillStyle=`rgba(255,240,200,${fl})`;c.beginPath();c.ellipse(0,L+11*u,2.5*u,5*u*fl,0,0,T);c.fill();c.restore()}
    for(const p of S.pg){p.y+=p.vy;p.a+=p.va;p.ph+=.02;if(p.y>H+20){p.y=-20;p.x=rnd(0,W)}c.save();c.translate(p.x+sin(p.ph)*18*u,p.y);c.rotate(p.a);c.scale(cos(p.ph*1.3),1);c.fillStyle='rgba(255,230,180,.55)';c.fillRect(-9*u,-12*u,18*u,24*u);c.fillStyle=`rgba(${A},.7)`;for(let i=0;i<4;i++)c.fillRect(-6*u,-8*u+i*5*u,12*u,1*u);c.restore()}
    for(const p of S.emb){p.y+=p.vy;p.ph+=.05;p.x+=sin(p.ph)*.4;p.l+=.004;if(p.y<-8||p.l>1){p.y=H+8;p.x=rnd(0,W);p.l=0}const a=(1-p.l)*(.6+.4*sin(p.ph*3));c.fillStyle=`rgba(255,${140+Math.floor(90*(1-p.l))},70,${a})`;c.beginPath();c.arc(p.x,p.y,p.r*u*(1-p.l*.5),0,T);c.fill()}}},

geography:{bg(c,C){const{W,H,A}=C;c.strokeStyle=`rgba(${A},.1)`;c.lineWidth=1;for(let k=0;k<4;k++){const ox=W*(.15+k*.25),oy=H*(.25+(k%2)*.4);for(let r=18;r<W*.55;r+=13){c.beginPath();for(let i=0;i<=72;i++){const a=i/72*T,w=1+.16*sin(a*3+k+r*.02)+.1*sin(a*5-k*2);const x=ox+cos(a)*r*w,y=oy+sin(a)*r*w*.8;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}}
    c.fillStyle='rgba(2,14,22,.7)';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.8);for(let i=0;i<=24;i++){const x=i*W/24;c.lineTo(x,H*.8-Math.abs(sin(i*1.7))*H*.12-sin(i*.6)*H*.05)}c.lineTo(W,H);c.fill();c.fillStyle='rgba(235,245,255,.35)';for(let i=0;i<24;i++){const x=i*W/24,y=H*.8-Math.abs(sin(i*1.7))*H*.12-sin(i*.6)*H*.05;c.beginPath();c.moveTo(x-W*.012,y+H*.018);c.lineTo(x,y);c.lineTo(x+W*.012,y+H*.018);c.fill()}},
  init(C){return{cl:Array.from({length:9},()=>({x:rnd(0,C.W),y:rnd(0,C.H*.7),s:rnd(.6,1.5),v:rnd(.1,.35)})),pts:Array.from({length:6},()=>({a:rnd(0,T),b:rnd(-.9,.9)})),tr:[[0,1],[2,3],[4,5],[1,4]]}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const R=W*.4,tl=.4;
    c.strokeStyle=`rgba(${A},.4)`;c.lineWidth=1.3*u;ring(c,cx,cy,R,R,0);
    for(let i=0;i<12;i++){const a=t/6000+i*PI/12;ring(c,cx,cy,Math.abs(cos(a))*R,R,0)}
    for(let i=-3;i<=3;i++){const y=sin(i*.38)*R,rx=cos(i*.38)*R;ring(c,cx,cy+y,rx,rx*.16,0)}
    c.save();c.translate(cx,cy);c.rotate(-t/20000);c.strokeStyle=`rgba(${A},.55)`;c.lineWidth=1.6*u;ring(c,0,0,R*1.16,R*1.16,0);ticks(c,0,0,R*1.16,72,5*u,0);c.fillStyle=`rgba(${A},.9)`;for(let i=0;i<4;i++){const a=i*PI/2;c.beginPath();c.moveTo(cos(a)*R*1.28,sin(a)*R*1.28);c.lineTo(cos(a+.1)*R*1.16,sin(a+.1)*R*1.16);c.lineTo(cos(a-.1)*R*1.16,sin(a-.1)*R*1.16);c.fill()}c.restore();
    const pos=S.pts.map(p=>{const a=p.a+t/6000,x=cos(a)*cos(p.b),z=sin(a)*cos(p.b),y=sin(p.b);return{x:cx+x*R,y:cy-y*R,z}});
    for(const[i,j]of S.tr){const p=pos[i],q=pos[j];if(p.z<0&&q.z<0)continue;const mx=(p.x+q.x)/2,my=(p.y+q.y)/2-R*.32;c.strokeStyle=`rgba(${A},.7)`;c.lineWidth=1.4*u;c.setLineDash([5*u,5*u]);c.lineDashOffset=-t/40;c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(mx,my,q.x,q.y);c.stroke();c.setLineDash([]);const k=(t/2200+i*.3)%1,bx=(1-k)*(1-k)*p.x+2*(1-k)*k*mx+k*k*q.x,by=(1-k)*(1-k)*p.y+2*(1-k)*k*my+k*k*q.y;glow(c,bx,by,9*u,A,.9)}
    for(const p of pos)if(p.z>0){glow(c,p.x,p.y,10*u,A,.8);c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,2.2*u,0,T);c.fill()}
    c.strokeStyle=`rgba(${A},.35)`;for(let a=0;a<4;a++){c.lineWidth=(2.4-a*.4)*u;c.beginPath();for(let i=0;i<=60;i++){const k=i/60,ang=k*T*2.2+t/1400+a*1.57,r=k*W*.2;const x=W*.84+cos(ang)*r,y=H*.14+sin(ang)*r*.7;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
    c.setLineDash([7*u,9*u]);c.lineDashOffset=-t/30;c.lineWidth=2*u;c.strokeStyle=`rgba(${A},.6)`;for(let i=0;i<3;i++){c.beginPath();c.moveTo(-5,H*(.62+i*.1));c.bezierCurveTo(W*.3,H*(.5+i*.1),W*.6,H*(.78+i*.06),W+5,H*(.6+i*.1));c.stroke()}c.setLineDash([]);
    for(const o of S.cl){o.x+=o.v;if(o.x>W+60*u)o.x=-60*u;glow(c,o.x,o.y,38*u*o.s,'200,225,235',.08);glow(c,o.x+20*u,o.y+4*u,28*u*o.s,'200,225,235',.07)}}},

environment:{bg(c,C){const{W,H,A}=C;const sx=W*.5,sy=H*.16;glow(c,sx,sy,W*.55,A,.5);glow(c,sx,sy,W*.18,'255,240,190',.55);
    for(let k=0;k<3;k++){c.fillStyle=`rgba(4,18,10,${.35+k*.22})`;for(let i=0;i<9;i++){const x=(i+.5+(k%2)*.4)*W/9+(k*17)%23,w=W*(.05+k*.025);c.beginPath();c.moveTo(x-w,H);c.quadraticCurveTo(x-w*.25,H*.45,x-w*.28,H*(.04+k*.03));c.lineTo(x+w*.28,H*(.04+k*.03));c.quadraticCurveTo(x+w*.25,H*.45,x+w,H);c.fill()}}
    c.fillStyle='rgba(2,12,6,.85)';c.beginPath();c.moveTo(0,0);for(let i=0;i<=30;i++)c.lineTo(i*W/30,H*(.07+.05*sin(i*1.9)+.03*sin(i*.7)));c.lineTo(W,0);c.fill();
    c.fillStyle='rgba(2,14,8,.8)';c.beginPath();c.moveTo(0,H);for(let i=0;i<=30;i++)c.lineTo(i*W/30,H*(.88-.04*sin(i*1.3)));c.lineTo(W,H);c.fill()},
  init(C){return{lf:Array.from({length:30},()=>({x:rnd(0,C.W),y:rnd(-C.H,C.H),s:rnd(6,13),vy:rnd(.3,.8),ph:rnd(0,T),r:rnd(0,T)})),ff:Array.from({length:22},()=>({x:rnd(0,C.W),y:rnd(C.H*.2,C.H*.9),ax:rnd(20,70),ay:rnd(14,40),sp:rnd(.0004,.0012),ph:rnd(0,T)})),rp:[0,.33,.66].map(o=>o)}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const sx=W*.5,sy=H*.16;
    c.strokeStyle=`rgba(255,235,170,.14)`;c.lineWidth=14*u;for(let i=0;i<14;i++){const a=t/22000+i*T/14;c.beginPath();c.moveTo(sx+cos(a)*20*u,sy+sin(a)*20*u);c.lineTo(sx+cos(a)*W*.9,sy+sin(a)*W*.9);c.stroke()}
    const R=W*.42;c.save();c.translate(cx,cy);c.rotate(t/14000);for(let i=0;i<22;i++){const a=i*T/22;c.save();c.translate(cos(a)*R,sin(a)*R);c.rotate(a+PI/2+sin(t/1200+i)*.25);c.fillStyle=i%3?`rgba(110,190,90,.6)`:`rgba(${A},.55)`;c.beginPath();c.moveTo(0,-12*u);c.quadraticCurveTo(8*u,0,0,12*u);c.quadraticCurveTo(-8*u,0,0,-12*u);c.fill();c.strokeStyle='rgba(10,50,20,.7)';c.beginPath();c.moveTo(0,-11*u);c.lineTo(0,11*u);c.stroke();c.restore()}
    c.strokeStyle=`rgba(${A},.35)`;c.lineWidth=1.4*u;ring(c,0,0,R,R,0);c.restore();
    c.save();c.translate(cx,cy);c.rotate(-t/19000);c.strokeStyle='rgba(120,200,100,.35)';c.lineWidth=1.2*u;c.setLineDash([3*u,7*u]);ring(c,0,0,R*.86,R*.86,0);c.setLineDash([]);c.restore();
    c.lineWidth=2.4*u;for(let i=0;i<9;i++){const x=(i+.3)*W/9;c.strokeStyle='rgba(70,140,60,.55)';c.beginPath();c.moveTo(x,0);for(let y=0;y<=H*.36;y+=8){c.lineTo(x+sin(y*.03+t/900+i)*(6+y*.05)*u,y)}c.stroke()}
    for(let b=0;b<3;b++){const y=H*(.55+b*.12),off=(t*.012*(b+1))%W;const g=c.createLinearGradient(0,y,W,y);g.addColorStop(0,'rgba(180,220,190,0)');g.addColorStop(.5,'rgba(180,220,190,.08)');g.addColorStop(1,'rgba(180,220,190,0)');c.fillStyle=g;c.fillRect(-W+off,y-14*u,W*2,28*u)}
    for(const r of S.rp){const k=((t/3200+r)%1);c.strokeStyle=`rgba(${A},${(1-k)*.5})`;c.lineWidth=1.4*u;ring(c,W*.5,H*.9,k*W*.45,k*H*.045,0)}
    for(const f of S.ff){f.ph+=f.sp*16;const x=f.x+sin(f.ph)*f.ax*u,y=f.y+sin(f.ph*2)*f.ay*u,a=.5+.5*sin(f.ph*5);glow(c,x,y,10*u,A,a*.9);c.fillStyle=`rgba(255,250,200,${a})`;c.beginPath();c.arc(x,y,1.5*u,0,T);c.fill()}
    c.globalCompositeOperation='source-over';for(const p of S.lf){p.y+=p.vy;p.ph+=.03;p.r+=.02;if(p.y>H+20){p.y=-20;p.x=rnd(0,W)}c.save();c.translate(p.x+sin(p.ph)*26*u,p.y);c.rotate(p.r);c.scale(1,cos(p.ph*1.7));c.fillStyle='rgba(120,190,80,.7)';c.beginPath();c.ellipse(0,0,p.s*u,p.s*.45*u,0,0,T);c.fill();c.strokeStyle='rgba(20,60,25,.6)';c.beginPath();c.moveTo(-p.s*u,0);c.lineTo(p.s*u,0);c.stroke();c.restore()}
    for(let b=0;b<3;b++){const k=t/1400+b*2,x=W*(.2+.3*b)+sin(t/3000+b)*W*.1,y=H*(.3+.12*b)+cos(t/2300+b)*H*.05,fl=cos(k*6);c.save();c.translate(x,y);c.rotate(sin(t/900+b)*.3);c.fillStyle=`rgba(${A},.85)`;for(const s of[-1,1]){c.save();c.scale(s*fl,1);c.beginPath();c.ellipse(5*u,-3*u,7*u,4*u,.4,0,T);c.fill();c.restore()}c.restore()}}},

world:{bg(c,C){const{W,H,A}=C;const nb=[[.2,.25,.5,'120,80,220'],[.8,.35,.45,A],[.5,.75,.5,'90,60,200'],[.15,.8,.35,A]];for(const[x,y,r,col]of nb){glow(c,W*x,H*y,W*r,col,.22)}
    for(let i=0;i<220;i++){c.fillStyle=`rgba(255,240,220,${rnd(.15,.8)})`;c.beginPath();c.arc(rnd(0,W),rnd(0,H),rnd(.3,1.4),0,T);c.fill()}
    c.strokeStyle=`rgba(${A},.16)`;c.lineWidth=1;for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=60;i++){const a=i/60*T,r=W*(.2+k*.17);c.lineTo(W*.5+cos(a)*r*1.4,H*.5+sin(a)*r*.7)}c.stroke()}},
  init(C){return{pf:[0,1,2,3,4].map(i=>({a:i*T/5,k:i})),sh:[],nx:0}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const R=W*.44;
    const rings=[[0,.0004,1],[1.05,-.0006,.88],[.5,.0008,.74],[1.57,.0005,1.02]];rings.forEach(([ph,sp,k],i)=>{const tilt=ph+t*sp,ry=Math.abs(cos(tilt))*R*k,rot=t*.00012*(i%2?-1:1)+i;c.lineWidth=(2.6-i*.35)*u;const g=c.createLinearGradient(cx-R,cy,cx+R,cy);g.addColorStop(0,`rgba(${A},.2)`);g.addColorStop(.5,`rgba(255,235,190,.8)`);g.addColorStop(1,`rgba(${A},.2)`);c.strokeStyle=g;ring(c,cx,cy,R*k,Math.max(ry,2),rot);
      c.save();c.translate(cx,cy);c.rotate(rot);c.strokeStyle=`rgba(${A},.6)`;c.lineWidth=1*u;for(let n=0;n<48;n++){const a=n*T/48,x=cos(a)*R*k,y=sin(a)*Math.max(ry,2);c.beginPath();c.moveTo(x,y);c.lineTo(x*1.03,y*1.03+(n%4?0:3*u));c.stroke()}const a=t*.0011*(i%2?-1:1)+i;glow(c,cos(a)*R*k,sin(a)*Math.max(ry,2),9*u,A,.9);c.restore()});
    const pl=[];for(const p of S.pf){const a=p.a+t/7000,x=cx+cos(a)*W*.45,yb=sin(a),y=cy+yb*H*.15,s=.65+.35*(yb+1)/2;pl.push({x,y,s,z:yb,k:p.k})}pl.sort((p,q)=>p.z-q.z);
    for(const p of pl){const s=p.s*u,x=p.x,y=p.y;c.fillStyle=`rgba(90,70,120,${.55*p.s})`;c.beginPath();c.ellipse(x,y+9*s,24*s,7*s,0,0,T);c.fill();c.fillStyle=`rgba(${A},${.3*p.s})`;c.beginPath();c.ellipse(x,y+8*s,24*s,6*s,0,0,T);c.stroke();
      c.fillStyle=`rgba(255,235,190,${.8*p.s})`;c.strokeStyle=`rgba(${A},.9)`;c.lineWidth=1*s;c.beginPath();
      if(p.k===0){c.moveTo(x-14*s,y+4*s);c.lineTo(x,y-18*s);c.lineTo(x+14*s,y+4*s);c.closePath()}
      else if(p.k===1){for(let i=0;i<3;i++){c.moveTo(x-(12-i*3)*s,y-(i*7-4)*s);c.lineTo(x,y-(i*7+2)*s-4*s);c.lineTo(x+(12-i*3)*s,y-(i*7-4)*s)}c.rect(x-3*s,y-14*s,6*s,18*s)}
      else if(p.k===2){c.moveTo(x-14*s,y-6*s);c.lineTo(x,y-16*s);c.lineTo(x+14*s,y-6*s);c.closePath();for(let i=0;i<4;i++)c.rect(x-12*s+i*7*s,y-6*s,3*s,11*s)}
      else if(p.k===3){for(let i=0;i<3;i++){c.rect(x-15*s+i*11*s,y-10*s,3*s,14*s);c.moveTo(x-15*s+i*11*s,y-10*s);c.arc(x-9*s+i*11*s-1.5*s,y-10*s,5.5*s,PI,0)}}
      else{c.moveTo(x-14*s,y);c.lineTo(x+14*s,y);c.lineTo(x+9*s,y+7*s);c.lineTo(x-9*s,y+7*s);c.closePath();c.moveTo(x,y);c.lineTo(x,y-18*s);c.lineTo(x+10*s,y-6*s);c.closePath()}c.fill();c.stroke()}
    {const a=t/1700;glow(c,cx+cos(a)*W*.3,cy+sin(a)*H*.28,22*u,A,.35);c.fillStyle='#fff';c.beginPath();c.arc(cx+cos(a)*W*.3,cy+sin(a)*H*.28,2.4*u,0,T);c.fill();const b=a*3.1;c.fillStyle=`rgba(${A},.9)`;c.beginPath();c.arc(cx+cos(a)*W*.3+cos(b)*13*u,cy+sin(a)*H*.28+sin(b)*13*u,1.9*u,0,T);c.fill()}
    if(t>S.nx){S.sh.push({x:rnd(W*.1,W*.8),y:rnd(0,H*.3),l:0});S.nx=t+rnd(1800,4200)}for(const s of S.sh){s.l+=8*u;const x=s.x+s.l,y=s.y+s.l*.4,g=c.createLinearGradient(x,y,x-90*u,y-36*u);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=2*u;c.beginPath();c.moveTo(x,y);c.lineTo(x-90*u,y-36*u);c.stroke()}S.sh=S.sh.filter(s=>s.l<W)}},

communism:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.88,W*.7,'255,90,40',.45);glow(c,W/2,H*.3,W*.5,'200,30,40',.3);
    for(let k=0;k<3;k++){c.fillStyle=`rgba(40,6,8,${.3+k*.18})`;for(let i=0;i<6;i++){const x=rnd(0,W),y=H*(.55+k*.1);c.beginPath();c.ellipse(x,y,W*rnd(.15,.3),H*rnd(.04,.08),0,0,T);c.fill()}}
    skyline(c,W,H,'20,3,5',.7,H*.78,31,['chim','fort','chim']);skyline(c,W,H,'10,2,3',.95,H*.88,7,['fort','chim']);
    c.fillStyle='rgba(8,2,3,.9)';for(let i=0;i<70;i++){const x=rnd(0,W),y=H*.93+rnd(0,H*.05);c.beginPath();c.arc(x,y,W*.008,0,T);c.fill();c.fillRect(x-W*.006,y,W*.012,H*.04)}},
  init(C){return{sp:Array.from({length:70},()=>({x:C.W*rnd(.3,.7),y:C.H*.9,vx:rnd(-1.2,1.2),vy:rnd(-3.4,-1),l:1+Math.random()})),sm:Array.from({length:14},(_,i)=>({x:C.W*[.12,.3,.55,.82][i%4],y:C.H*(.76-i*.02),k:i/14}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';
    const gs=[[W*.16,H*.2,W*.2,16,1],[W*.4,H*.14,W*.13,10,-1.6],[W*.88,H*.26,W*.22,18,-1],[W*.66,H*.12,W*.12,9,1.9]];for(const[x,y,r,n,d]of gs){c.fillStyle=`rgba(${A},.08)`;c.strokeStyle=`rgba(${A},.5)`;c.lineWidth=1.6*u;gear(c,x,y,r,n,t/4200*d,.45);c.fill('evenodd');c.stroke()}
    c.save();c.translate(cx,cy);c.rotate(t/26000);c.strokeStyle=`rgba(${A},.4)`;c.lineWidth=1.6*u;gear(c,0,0,W*.44,40,0,.9);c.stroke();ring(c,0,0,W*.35,W*.35,0);c.setLineDash([2*u,8*u]);ring(c,0,0,W*.3,W*.3,0);c.setLineDash([]);c.restore();
    c.save();c.translate(cx,cy);c.rotate(-t/9000);c.fillStyle=`rgba(${A},.14)`;c.beginPath();for(let i=0;i<10;i++){const r=i%2?W*.1:W*.22,a=i*PI/5-PI/2;c.lineTo(cos(a)*r,sin(a)*r)}c.fill();c.restore();
    for(let b=0;b<3;b++){const x0=W*(.22+b*.28),w=W*.12,h=H*.3;for(let i=0;i<24;i++){const y=i*h/24,dx=sin(t/420+i*.32+b)*(i*.55)*u*1.2,dx2=sin(t/420+(i+1)*.32+b)*((i+1)*.55)*u*1.2;c.fillStyle=`rgba(${190+i*2},${20+(i%2)*10},${28},${.62})`;c.beginPath();c.moveTo(x0+dx,y);c.lineTo(x0+w+dx,y);c.lineTo(x0+w+dx2,y+h/24+1);c.lineTo(x0+dx2,y+h/24+1);c.fill()}c.fillStyle=`rgba(${A},.9)`;c.fillRect(x0-2*u,0,3*u,h*1.04)}
    for(let s=0;s<2;s++){const ox=W*(.25+s*.5),a=sin(t/2600+s*2)*.5+(s?.4:-.4)-PI/2;const g=c.createLinearGradient(ox,H*.9,ox+cos(a)*H,H*.9+sin(a)*H);g.addColorStop(0,'rgba(255,230,180,.38)');g.addColorStop(1,'rgba(255,230,180,0)');c.fillStyle=g;c.beginPath();c.moveTo(ox,H*.9);c.lineTo(ox+cos(a-.07)*H,H*.9+sin(a-.07)*H);c.lineTo(ox+cos(a+.07)*H,H*.9+sin(a+.07)*H);c.fill()}
    for(const p of S.sp){p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.l-=.01;if(p.l<0||p.y>H){p.x=W*rnd(.3,.7);p.y=H*.9;p.vx=rnd(-1.3,1.3);p.vy=rnd(-3.8,-1.2);p.l=1+Math.random()}const a=Math.max(p.l,0);c.fillStyle=`rgba(255,${140+Math.floor(80*a)},60,${a})`;c.beginPath();c.arc(p.x,p.y,1.6*u,0,T);c.fill()}
    c.globalCompositeOperation='source-over';for(const s of S.sm){s.k+=.0035;if(s.k>1)s.k=0;const r=(10+s.k*60)*u;c.fillStyle=`rgba(40,14,14,${.28*(1-s.k)})`;c.beginPath();c.arc(s.x+sin(s.k*8+s.x)*14*u*s.k,H*.76-s.k*H*.55,r,0,T);c.fill()}}},

astronomy:{bg(c,C){const{W,H,A}=C;c.save();c.translate(W*.5,H*.1);c.rotate(-.55);for(let i=0;i<900;i++){const x=rnd(-W*.9,W*.9),y=rnd(-W*.07,W*.07)*(1+Math.abs(x)/W)*2;c.fillStyle=`rgba(210,225,255,${rnd(.08,.5)})`;c.fillRect(x,y,rnd(.5,1.3),rnd(.5,1.3))}c.restore();glow(c,W*.5,H*.1,W*.5,'120,100,255',.12);
    const px=W*.2,py=H*.8,pr=W*.28;c.save();c.strokeStyle='rgba(190,210,255,.28)';c.lineWidth=W*.012;ring(c,px,py,pr*1.9,pr*.4,-.3);c.restore();const g=c.createRadialGradient(px-pr*.3,py-pr*.3,pr*.1,px,py,pr);g.addColorStop(0,'rgb(190,210,255)');g.addColorStop(.6,'rgb(70,70,170)');g.addColorStop(1,'rgb(8,8,40)');c.fillStyle=g;c.beginPath();c.arc(px,py,pr,0,T);c.fill();c.strokeStyle='rgba(210,225,255,.5)';c.lineWidth=W*.014;c.beginPath();c.ellipse(px,py,pr*1.9,pr*.4,-.3,0,PI);c.stroke();
    c.fillStyle='rgba(2,4,14,.95)';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.9);for(let i=0;i<=20;i++)c.lineTo(i*W/20,H*.9-Math.abs(sin(i*2.1))*H*.06);c.lineTo(W,H*.9);c.lineTo(W,H);c.fill();c.beginPath();c.arc(W*.82,H*.88,W*.06,PI,0);c.fill();c.fillRect(W*.76,H*.88,W*.12,H*.04)},
  init(C){return{st:Array.from({length:260},()=>({a:rnd(0,T),r:rnd(.05,1.3),s:rnd(.4,1.8),ph:rnd(0,T),sp:rnd(.02,.06)})),sh:[],nx:0,cs:[[.3,.18],[.42,.26],[.5,.2],[.62,.3],[.72,.22],[.55,.34]]}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const px=W/2,py=H*.08,ang=t/90000;
    for(const s of S.st){const a=s.a+ang,x=px+cos(a)*s.r*W,y=py+sin(a)*s.r*W;if(y<-4||y>H||x<-4||x>W)continue;s.ph+=s.sp;c.fillStyle=`rgba(230,240,255,${.25+.75*Math.abs(sin(s.ph))})`;c.beginPath();c.arc(x,y,s.s*u*.7,0,T);c.fill()}
    c.lineWidth=1.2*u;for(let k=0;k<3;k++){c.strokeStyle=`rgba(200,220,255,${.12})`;ring(c,px,py,W*(.5+k*.22),W*(.5+k*.22),0)}
    for(let k=0;k<3;k++){const bx=W*(.2+k*.3);c.beginPath();for(let y=0;y<=H*.5;y+=6){const x=bx+sin(y*.02+t/1200+k)*W*.06;y?c.lineTo(x,y+H*.08):c.moveTo(x,y+H*.08)}const g=c.createLinearGradient(0,H*.08,0,H*.6);g.addColorStop(0,`rgba(${k?'120,255,200':A},.0)`);g.addColorStop(.3,`rgba(${k?'120,255,200':A},.28)`);g.addColorStop(1,'rgba(0,0,0,0)');c.strokeStyle=g;c.lineWidth=W*.05;c.lineCap='round';c.stroke();c.lineCap='butt'}
    c.strokeStyle=`rgba(${A},.6)`;c.lineWidth=1.2*u;const cp=S.cs.map(([x,y])=>[x*W+sin(t/1500+x*9)*2*u,y*H+cos(t/1700+y*9)*2*u]);c.beginPath();cp.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();cp.forEach(([x,y],i)=>{sp4(c,x,y,(5+3*sin(t/500+i))*u,A,.9)});
    {const a=t/3000,rx=W*.36,ry=H*.16,x=cx+cos(a)*rx,y=cy+sin(a)*ry;c.strokeStyle=`rgba(${A},.25)`;c.lineWidth=1*u;c.setLineDash([3*u,6*u]);ring(c,cx,cy,rx,ry,0);c.setLineDash([]);c.save();c.translate(x,y);c.rotate(a*2);c.fillStyle='rgba(220,230,255,.9)';c.fillRect(-3*u,-3*u,6*u,6*u);c.fillStyle=`rgba(${A},.8)`;c.fillRect(-12*u,-1.5*u,8*u,3*u);c.fillRect(4*u,-1.5*u,8*u,3*u);c.restore();glow(c,x,y,12*u,A,.5)}
    if(t>S.nx){S.sh.push({x:rnd(W*.1,W*.8),y:rnd(0,H*.3),l:0});S.nx=t+rnd(1500,3600)}for(const s of S.sh){s.l+=9*u;const x=s.x+s.l,y=s.y+s.l*.45,g=c.createLinearGradient(x,y,x-100*u,y-45*u);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=g;c.lineWidth=2*u;c.beginPath();c.moveTo(x,y);c.lineTo(x-100*u,y-45*u);c.stroke()}S.sh=S.sh.filter(s=>s.l<W)}},

physics:{bg(c,C){const{W,H,A}=C;c.strokeStyle=`rgba(${A},.09)`;c.lineWidth=1;const hz=H*.62;for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(W/2,hz);c.lineTo(W/2+i*W*.14,H);c.stroke()}for(let k=1;k<9;k++){const y=hz+Math.pow(k/9,2)*(H-hz);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}for(let x=0;x<W;x+=W/16){c.beginPath();c.moveTo(x,0);c.lineTo(x,hz);c.stroke()}for(let y=0;y<hz;y+=W/16){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}glow(c,W/2,H*.5,W*.5,A,.12)},
  init(C){return{bl:{n:0,l:[]},el:[0,1,2].map(i=>({a:i*PI/3,sp:.0016+i*.0005})),fl:[]}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';
    S.el.forEach((o,i)=>{const rot=o.a+t*.00018*(i+1);c.strokeStyle=`rgba(${A},.45)`;c.lineWidth=1.5*u;ring(c,cx,cy,W*.46,W*.16,rot);const a=t*o.sp*3,x=cos(a)*W*.46,y=sin(a)*W*.16,rx=cx+x*cos(rot)-y*sin(rot),ry=cy+x*sin(rot)+y*cos(rot);for(let k=0;k<8;k++){const b=a-k*.09,xx=cos(b)*W*.46,yy=sin(b)*W*.16;glow(c,cx+xx*cos(rot)-yy*sin(rot),cy+xx*sin(rot)+yy*cos(rot),(7-k*.7)*u,A,.5*(1-k/8))}glow(c,rx,ry,14*u,A,.8);c.fillStyle='#fff';c.beginPath();c.arc(rx,ry,2.8*u,0,T);c.fill()});
    /* Newton's cradle: sits below the header buttons. The end ball lifts and falls OUTWARD, hands the hit across, and the ball at the other end lifts in turn. */
    {const fw=W*.4,fx=(W-fw)/2,fy=W*.175,bw=fw/5,r=bw*.495,L=W*.092,Aw=.66,q=(t/1000)%2;
      const swing=(i)=>{if(i===0){if(q<.5)return-Aw*cos(PI*q);if(q>=1.5)return-Aw*sin(PI*(q-1.5))}
        if(i===4){if(q>=.5&&q<1)return Aw*sin(PI*(q-.5));if(q>=1&&q<1.5)return Aw*cos(PI*(q-1))}
        return 0};
      const sinceHit=(q+.5)%1;                                               // 0 right after a collision (collisions are at q = .5 and 1.5)
      c.strokeStyle=`rgba(${A},.75)`;c.lineWidth=2.6*u;c.beginPath();c.moveTo(fx-W*.015,fy);c.lineTo(fx+fw+W*.015,fy);c.stroke();
      c.fillStyle=`rgba(${A},.9)`;for(const ex of[fx-W*.015,fx+fw+W*.015]){c.beginPath();c.arc(ex,fy,2.6*u,0,T);c.fill()}
      const pos=[];
      for(let i=0;i<5;i++){let th=swing(i);if(th===0&&i>0&&i<4)th=.012*sin(t/55+i*1.7)*Math.exp(-sinceHit*5);   // the middle balls tremble right after a hit
        const x0=fx+bw*(i+.5),d=bw*.2,bx=x0+sin(th)*L,by=fy+cos(th)*L;pos.push([bx,by]);
        c.strokeStyle=`rgba(${A},.55)`;c.lineWidth=1.1*u;c.beginPath();c.moveTo(x0-d,fy);c.lineTo(bx,by-r*.9);c.moveTo(x0+d,fy);c.lineTo(bx,by-r*.9);c.stroke();
        const g=c.createRadialGradient(bx-r*.35,by-r*.35,1,bx,by,r);g.addColorStop(0,'rgba(255,246,222,.95)');g.addColorStop(.55,`rgba(${A},.85)`);g.addColorStop(1,'rgba(30,20,6,.65)');
        c.fillStyle=g;c.beginPath();c.arc(bx,by,r,0,T);c.fill();c.strokeStyle=`rgba(${A},.9)`;c.lineWidth=1.2*u;c.stroke()}
      /* spark where the balls meet at the moment of the hit */
      const fl=Math.max(0,1-Math.min(Math.abs(q-.5),Math.abs(q-1.5))/.07);
      if(fl>0)for(const k of [0,3]){const px=(pos[k][0]+pos[k+1][0])/2,py=fy+L;glow(c,px,py,r*1.6,A,.55*fl);c.fillStyle=`rgba(255,248,225,${fl})`;c.beginPath();c.arc(px,py,3*u,0,T);c.fill()}}
    c.lineWidth=1.2*u;c.setLineDash([6*u,6*u]);c.lineDashOffset=-t/35;c.strokeStyle=`rgba(${A},.5)`;for(let k=1;k<=5;k++){const e=k/5;c.beginPath();c.moveTo(W*.06,H*.66);c.bezierCurveTo(W*.06+W*.3*e,H*.66-H*.56*e,W*.94-W*.3*e,H*.66-H*.56*e,W*.94,H*.66);c.stroke();c.beginPath();c.moveTo(W*.06,H*.66);c.bezierCurveTo(W*.06+W*.3*e,H*.66+H*.2*e,W*.94-W*.3*e,H*.66+H*.2*e,W*.94,H*.66);c.stroke()}c.setLineDash([]);
    glow(c,W*.06,H*.66,26*u,A,.7);glow(c,W*.94,H*.66,26*u,'120,200,255',.7);
    if(((t/70)|0)!==S.fl.k){S.fl.k=(t/70)|0;S.fl.j=Math.random()}c.strokeStyle=`rgba(190,235,255,${.55+.4*S.fl.j})`;c.lineWidth=1.5*u;bolt(c,W*.06,H*.66,W*.94,H*.66,12*u*(.4+S.fl.j));
    c.strokeStyle=`rgba(${A},.8)`;c.lineWidth=2*u;c.beginPath();for(let x=0;x<=W;x+=4){const y=H*.93+sin(x*.045-t/160)*10*u*sin(x*.006+t/900);x?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
    c.save();c.translate(W*.88,H*.4);c.rotate(t/1800);c.strokeStyle=`rgba(${A},.55)`;c.lineWidth=1.4*u;gear(c,0,0,W*.07,12,0,.4);c.stroke();c.restore();c.save();c.translate(W*.12,H*.34);c.rotate(-t/1200);gear(c,0,0,W*.05,9,0,.4);c.stroke();c.restore()}},

chemistry:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.5,W*.55,A,.16);c.strokeStyle=`rgba(${A},.07)`;for(let y=0;y<H;y+=W*.1)for(let x=((y/(W*.1))%2)*W*.05;x<W;x+=W*.1)c.strokeRect(x,y,W*.1,W*.1);
    const fl=(x,y,r,k)=>{c.strokeStyle=`rgba(${A},.55)`;c.lineWidth=2;c.fillStyle=`rgba(${A},.12)`;c.beginPath();if(k){c.moveTo(x-r*.18,y-r*1.4);c.lineTo(x-r*.18,y-r*.5);c.lineTo(x-r*1.0,y+r*.8);c.lineTo(x+r*1.0,y+r*.8);c.lineTo(x+r*.18,y-r*.5);c.lineTo(x+r*.18,y-r*1.4)}else{c.moveTo(x-r*.2,y-r*1.5);c.lineTo(x-r*.2,y-r*.9);c.arc(x,y,r,-PI/2-.2,PI*1.5+.2);c.lineTo(x+r*.2,y-r*1.5)}c.fill();c.stroke()};fl(W*.14,H*.7,W*.17,0);fl(W*.86,H*.7,W*.14,1);fl(W*.12,H*.3,W*.09,1);fl(W*.9,H*.28,W*.1,0);
    c.strokeStyle=`rgba(${A},.35)`;c.lineWidth=2;c.beginPath();c.moveTo(W*.12,H*.2);c.bezierCurveTo(W*.3,H*.05,W*.7,H*.05,W*.88,H*.18);c.stroke()},
  init(C){return{bu:Array.from({length:60},()=>({x:rnd(0,C.W),y:rnd(0,C.H),r:rnd(2,10),vy:rnd(.4,1.4),ph:rnd(0,T)})),sm:Array.from({length:3},(_,i)=>({x:C.W*(.3+i*.2),k:i/3}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';
    const mol=(x,y,R,rot,sp)=>{const pts=[];for(let i=0;i<6;i++){const a=i*T/6+rot;pts.push([x+cos(a)*R*cos(sp),y+sin(a)*R*.9,sin(a+sp)])}c.strokeStyle=`rgba(${A},.7)`;c.lineWidth=2.2*u;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.stroke();pts.forEach((p,i)=>{glow(c,p[0],p[1],10*u,A,.55);c.fillStyle=i%2?'rgba(255,255,255,.95)':`rgb(${A})`;c.beginPath();c.arc(p[0],p[1],(4+p[2]*1.4)*u,0,T);c.fill()})};
    mol(cx,cy,W*.38,t/7000,t/2400);
    const syms=['H','C','O','N','Na','Fe','Au','Cl','S','Ca','K','He'];c.font=`${12*u}px Inter,sans-serif`;c.textAlign='center';c.textBaseline='middle';const R=W*.46;c.save();c.translate(cx,cy);c.rotate(-t/13000);c.strokeStyle=`rgba(${A},.28)`;c.lineWidth=1.2*u;ring(c,0,0,R,R,0);syms.forEach((s,i)=>{const a=i*T/12;c.save();c.translate(cos(a)*R,sin(a)*R);c.rotate(a+PI/2);c.fillStyle='rgba(8,32,28,.8)';c.beginPath();c.arc(0,0,11*u,0,T);c.fill();c.strokeStyle=`rgba(${A},.9)`;c.stroke();c.fillStyle=`rgba(${A},1)`;c.fillText(s,0,1);c.restore()});c.restore();
    for(const[x,y,w,top]of[[W*.14,H*.7,W*.17,H*.55],[W*.86,H*.7,W*.14,H*.62]]){c.save();c.beginPath();c.rect(x-w,top,w*2,H);c.clip();c.beginPath();for(let i=-w;i<=w;i+=4){const yy=y+sin(i*.07+t/380)*3*u;i===-w?c.moveTo(x+i,yy):c.lineTo(x+i,yy)}c.strokeStyle=`rgba(${A},.9)`;c.lineWidth=2*u;c.stroke();c.restore()}
    for(const b of S.bu){b.y-=b.vy;b.ph+=.04;b.x+=sin(b.ph)*.5;if(b.y<-14){b.y=H+14;b.x=rnd(0,W)}const r=b.r*u*.8;c.strokeStyle=`rgba(${A},.6)`;c.lineWidth=1.2*u;c.beginPath();c.arc(b.x,b.y,r,0,T);c.stroke();c.fillStyle=`rgba(${A},.08)`;c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(b.x-r*.35,b.y-r*.35,r*.2,0,T);c.fill()}
    for(const s of S.sm){s.k+=.004;if(s.k>1)s.k=0;c.strokeStyle=`rgba(${A},${.35*(1-s.k)})`;c.lineWidth=5*u;c.beginPath();for(let y=0;y<=H*.5*s.k+10;y+=6){const x=s.x*1+sin(y*.05-t/300+s.x)*10*u*(y/(H*.5));y?c.lineTo(x,H*.92-y):c.moveTo(x,H*.92)}c.stroke()}}},

biology:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.5,W*.6,A,.2);c.strokeStyle=`rgba(${A},.12)`;c.lineWidth=2;for(let k=0;k<5;k++){c.beginPath();for(let i=0;i<=80;i++){const a=i/80*T,r=W*(.25+k*.1)*(1+.08*sin(a*5+k)+.05*sin(a*3));const x=W/2+cos(a)*r*1.2,y=H*.5+sin(a)*r;i?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
    c.fillStyle='rgba(3,16,6,.85)';c.beginPath();c.moveTo(0,0);for(let i=0;i<=24;i++)c.lineTo(i*W/24,H*(.06+.06*sin(i*2.1)));c.lineTo(W,0);c.fill();for(let i=0;i<14;i++){const x=rnd(0,W),y=H*.08;c.save();c.translate(x,y);c.rotate(rnd(-.6,.6));c.fillStyle=`rgba(${A},.25)`;c.beginPath();c.ellipse(0,H*.05,W*.02,H*.06,0,0,T);c.fill();c.restore()}},
  init(C){return{ce:Array.from({length:14},()=>({x:rnd(0,C.W),y:rnd(0,C.H),r:rnd(16,44),vx:rnd(-.25,.25),vy:rnd(-.3,.1),ph:rnd(0,T)})),sp:Array.from({length:50},()=>({x:rnd(0,C.W),y:rnd(0,C.H),vy:rnd(-.8,-.2),r:rnd(.8,2.4),ph:rnd(0,T)}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';
    for(const side of[.1,.9]){const x0=W*side,amp=W*.07;for(let pass=0;pass<2;pass++){c.strokeStyle=pass?`rgba(${A},.9)`:'rgba(255,255,255,.75)';c.lineWidth=2.4*u;c.beginPath();for(let y=0;y<=H;y+=5){const x=x0+sin(y*.024+t/700+pass*PI+side*5)*amp;y?c.lineTo(x,y):c.moveTo(x,y)}c.stroke()}
      for(let y=10;y<H;y+=20){const a=y*.024+t/700+side*5,xa=x0+sin(a)*amp,xb=x0+sin(a+PI)*amp,z=cos(a);c.strokeStyle=`rgba(${A},${.3+.3*z})`;c.lineWidth=1.4*u;c.beginPath();c.moveTo(xa,y);c.lineTo(xb,y);c.stroke();c.fillStyle=`rgba(${A},.9)`;c.beginPath();c.arc(xa,y,(2.6+z)*u,0,T);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(xb,y,(2.6-z)*u,0,T);c.fill()}}
    const R=W*.42;c.save();c.translate(cx,cy);c.rotate(t/12000);for(let i=0;i<40;i++){const a=i*T/40,x=cos(a)*R,y=sin(a)*R,x2=cos(a)*R*.88,y2=sin(a)*R*.88;c.strokeStyle=`rgba(${A},.4)`;c.lineWidth=1.2*u;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();c.fillStyle=i%2?`rgba(${A},.9)`:'rgba(255,255,255,.85)';c.beginPath();c.arc(x,y,2.6*u,0,T);c.fill();c.beginPath();c.arc(x2,y2,2.1*u,0,T);c.fill()}c.restore();
    for(const o of S.ce){o.x+=o.vx;o.y+=o.vy;o.ph+=.03;if(o.x<-60)o.x=W+60;if(o.x>W+60)o.x=-60;if(o.y<-60)o.y=H+60;if(o.y>H+60)o.y=-60;const k=1+.07*sin(o.ph);c.strokeStyle=`rgba(${A},.5)`;c.lineWidth=1.6*u;c.fillStyle=`rgba(${A},.07)`;c.beginPath();c.ellipse(o.x,o.y,o.r*u*k,o.r*u*.8/k,o.ph*.15,0,T);c.fill();c.stroke();glow(c,o.x+o.r*u*.1,o.y,o.r*u*.5,A,.4);c.fillStyle=`rgba(${A},.7)`;c.beginPath();c.arc(o.x+o.r*u*.1,o.y,o.r*u*.22,0,T);c.fill();c.strokeStyle=`rgba(${A},.6)`;c.lineWidth=1.2*u;c.beginPath();c.ellipse(o.x-o.r*u*.45,o.y+o.r*u*.25,o.r*u*.2,o.r*u*.09,.6,0,T);c.stroke()}
    for(let i=0;i<2;i++){const k=((t/9000+i*.5)%1),x=-40*u+k*(W+80*u)*(i?-1:1)+(i?W+40*u:0),y=H*(.3+i*.38)+sin(k*9)*20*u;c.strokeStyle=`rgba(${A},.7)`;c.lineWidth=2.2*u;c.beginPath();for(let s=0;s<=24;s++){const d=s*3*u*(i?1:-1);const yy=y+sin(s*.5-t/120)*(s*.4+1)*u;s?c.lineTo(x+d,yy):c.moveTo(x,y)}c.stroke();glow(c,x,y,13*u,A,.6);c.fillStyle=`rgba(${A},.9)`;c.beginPath();c.ellipse(x,y,6*u,4*u,0,0,T);c.fill()}
    c.strokeStyle=`rgba(${A},.7)`;c.lineWidth=1.8*u;c.beginPath();for(let x=0;x<=W;x+=3){const p=((x/W*3+(-t/1100))%1+1)%1;let y=0;if(p<.1)y=-Math.sin(p/.1*PI)*5;else if(p<.2)y=Math.sin((p-.1)/.1*PI)*22;else if(p<.28)y=-Math.sin((p-.2)/.08*PI)*8;const yy=H*.95+y*u;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke();
    for(const p of S.sp){p.y+=p.vy;p.ph+=.04;p.x+=sin(p.ph)*.3;if(p.y<-5){p.y=H+5;p.x=rnd(0,W)}c.fillStyle=`rgba(${A},${.3+.4*sin(p.ph)})`;c.beginPath();c.arc(p.x,p.y,p.r*u*.8,0,T);c.fill()}}},

anthropology:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.75,W*.7,A,.25);c.fillStyle='rgba(20,8,4,.8)';c.beginPath();c.moveTo(0,H);for(let i=0;i<=20;i++)c.lineTo(i*W/20,H*(.82+.05*sin(i*1.3)));c.lineTo(W,H);c.fill()},
  init(C){return{em:Array.from({length:40},()=>({x:rnd(0,C.W),y:rnd(0,C.H),vy:rnd(-.9,-.3),r:rnd(.8,2.6),ph:rnd(0,T)}))}},
  draw(c,t,S,C){const{W,H,A,cx,u}=C;c.globalCompositeOperation='screen';const fy=H*.8;const f=1+.08*sin(t/90)+.05*sin(t/37);glow(c,cx,fy-10*u,W*.28*f,A,.5);for(let k=0;k<3;k++){c.fillStyle=`rgba(${A},${.5-k*.12})`;c.beginPath();c.moveTo(cx-(26-k*7)*u,fy);c.quadraticCurveTo(cx+sin(t/200+k)*6*u,fy-(60+k*-12)*u*f,cx+(26-k*7)*u,fy);c.fill()}
    for(const e of S.em){e.y+=e.vy;e.ph+=.05;e.x+=sin(e.ph)*.4;if(e.y<-6){e.y=fy;e.x=cx+rnd(-30,30)*u}c.fillStyle=`rgba(255,${180+e.r*20|0},90,${.7})`;c.beginPath();c.arc(e.x,e.y,e.r*u*.7,0,T);c.fill()}}},
sociology:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.6,W*.7,A,.18);c.fillStyle='rgba(6,16,26,.85)';for(let i=0;i<9;i++){const w=W*.1,x=i*W*.115,h=H*(.18+.12*((i*37)%5)/4);c.fillRect(x,H-h,w,h)}},
  init(C){return{n:Array.from({length:26},()=>({x:rnd(0,C.W),y:rnd(C.H*.2,C.H*.8),vx:rnd(-.25,.25),vy:rnd(-.2,.2)}))}},
  draw(c,t,S,C){const{W,A,u}=C;c.globalCompositeOperation='screen';for(const p of S.n){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>C.H)p.vy*=-1}
    for(let i=0;i<S.n.length;i++)for(let j=i+1;j<S.n.length;j++){const a=S.n[i],b=S.n[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<W*.28){c.strokeStyle=`rgba(${A},${.5*(1-d/(W*.28))})`;c.lineWidth=1.2*u;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
    for(const p of S.n){glow(c,p.x,p.y,9*u,A,.8);c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(p.x,p.y,2.2*u,0,T);c.fill()}}},
polity:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.55,W*.7,A,.2);c.fillStyle='rgba(18,14,4,.85)';c.fillRect(0,H*.84,W,H*.16);for(let i=0;i<6;i++){c.fillRect(W*(.12+i*.14),H*.34,W*.05,H*.5)}c.beginPath();c.moveTo(W*.06,H*.34);c.lineTo(W/2,H*.18);c.lineTo(W*.94,H*.34);c.fill()},
  init(C){return{p:Array.from({length:50},()=>({x:rnd(0,C.W),y:rnd(0,C.H),vy:rnd(-.5,-.1),r:rnd(.8,2.2),ph:rnd(0,T)}))}},
  draw(c,t,S,C){const{W,H,A,u,cx}=C;c.globalCompositeOperation='screen';for(const p of S.p){p.y+=p.vy;p.ph+=.03;if(p.y<0){p.y=H;p.x=rnd(0,W)}c.fillStyle=`rgba(${A},${.3+.3*sin(p.ph)})`;c.beginPath();c.arc(p.x+sin(p.ph)*4,p.y,p.r*u,0,T);c.fill()}
    const sw=sin(t/1400)*.12;c.save();c.translate(cx,H*.5);c.strokeStyle=`rgba(${A},.85)`;c.lineWidth=2.4*u;c.beginPath();c.moveTo(0,-H*.12);c.lineTo(0,H*.12);c.stroke();c.rotate(sw);c.beginPath();c.moveTo(-W*.22,0);c.lineTo(W*.22,0);c.stroke();for(const s of[-1,1]){c.beginPath();c.arc(s*W*.22,W*.07,W*.07,0,PI);c.stroke();glow(c,s*W*.22,W*.07,18*u,A,.35)}c.restore()}},
quantum:{bg(c,C){const{W,H,A}=C;glow(c,W/2,H*.2,W*.6,A,.18);glow(c,W/2,H*.8,W*.5,'120,80,255',.18);c.strokeStyle=`rgba(${A},.07)`;c.lineWidth=1;for(let i=0;i<=16;i++){c.beginPath();c.moveTo(i*W/16,0);c.lineTo(i*W/16,H);c.stroke();c.beginPath();c.moveTo(0,i*H/16);c.lineTo(W,i*H/16);c.stroke()}c.fillStyle='rgba(2,0,10,.9)';c.fillRect(W*.2,H*.12,W*.04,H*.05);c.fillRect(W*.76,H*.12,W*.04,H*.05);c.fillRect(W*.24,H*.12,W*.52,H*.014);c.fillRect(W*.24,H*.158,W*.52,H*.014)},
  init(C){return{pc:Array.from({length:240},()=>({a:rnd(0,T),b:rnd(0,T),r:rnd(.1,.48),sp:rnd(.3,1.2),h:rnd(0,T)}))}},
  draw(c,t,S,C){const{W,H,A,cx,cy,u}=C;c.globalCompositeOperation='screen';const s1=[W*.4,H*.14],s2=[W*.6,H*.14];
    c.lineWidth=1.3*u;for(const s of[s1,s2]){for(let k=0;k<22;k++){const r=((k*14*u+t*.04)%(W*.9));c.strokeStyle=`rgba(${A},${.45*(1-r/(W*.9))})`;ring(c,s[0],s[1],r,r,0)}glow(c,s[0],s[1],16*u,A,.9)}
    const by=H*.76;for(let x=0;x<W;x+=3){const d1=Math.hypot(x-s1[0],by-s1[1]),d2=Math.hypot(x-s2[0],by-s2[1]),v=cos((d1-d2)/(7*u)+t/500),I=v*v;c.fillStyle=`rgba(${A},${I*.6})`;c.fillRect(x,by-6*u*I*3,3,12*u*I*3+2)}
    for(let k=0;k<6;k++){c.beginPath();for(let x=0;x<=W;x+=6){const y=H*.9+sin(x*.03-t/500+k*.6)*Math.exp(-Math.pow((x-W/2)/(W*.25),2))*H*.05*(1-k*.12)-k*4*u;x?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle=`rgba(${A},${.5-k*.07})`;c.lineWidth=1.5*u;c.stroke()}
    for(let o=0;o<3;o++){c.save();c.translate(cx,cy);c.rotate(t/(7000+o*3000)*(o%2?-1:1)+o);const R=W*(.38-o*.08);c.fillStyle=`rgba(${A},${.1+o*.02})`;c.strokeStyle=`rgba(${A},.6)`;c.lineWidth=1.4*u;for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2+PI/4);c.beginPath();c.ellipse(R*.5,0,R*.5,R*.17,0,0,T);c.fill();c.stroke();c.restore()}c.restore()}
    c.save();c.translate(cx,cy);for(let i=0;i<3;i++){c.strokeStyle=`rgba(${A},.5)`;c.lineWidth=1.2*u;const a=t/4000+i*PI/3;ring(c,0,0,W*.44,Math.abs(cos(a))*W*.44,i*PI/3+t/20000)}c.restore();
    for(const p of S.pc){const a=p.a+t/1000*p.sp,b=p.b+t/1700*p.sp,r=p.r*W,x=cx+cos(a)*r*cos(b),y=cy+sin(b*1.3)*r*.9;c.fillStyle=`rgba(${A},${.3+.4*sin(a*2)})`;c.beginPath();c.arc(x,y,1.4*u,0,T);c.fill()}}}
};
/* foreground: soft bokeh that moves faster than the rest, plus twinkles around the bulb */
function frontLayer(A){let W=0,H=0,P=[],G=[];return{resize(w,h){W=w;H=h;P=Array.from({length:12},()=>({x:rnd(0,W),y:rnd(0,H),r:rnd(14,46),vy:rnd(-.4,-.1),vx:rnd(-.15,.15),a:rnd(.05,.14),ph:rnd(0,T)}));G=Array.from({length:9},()=>({a:rnd(0,T),d:rnd(.2,.36),ph:rnd(0,T),sp:rnd(.02,.06),r:rnd(4,9)}))},
  draw(c,t){const u=W/400;c.globalCompositeOperation='screen';for(const p of P){p.x+=p.vx;p.y+=p.vy;p.ph+=.01;if(p.y<-50){p.y=H+50;p.x=rnd(0,W)}const g=c.createRadialGradient(p.x,p.y,p.r*.3,p.x,p.y,p.r);g.addColorStop(0,`rgba(${A},${p.a*.5})`);g.addColorStop(.85,`rgba(${A},${p.a*(1.2+.4*sin(p.ph))})`);g.addColorStop(1,`rgba(${A},0)`);c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.r,0,T);c.fill()}
    for(const g of G){g.ph+=g.sp;const a=Math.max(0,sin(g.ph));if(a<.05)continue;sp4(c,W/2+cos(g.a)*W*g.d*1.1,H*.52+sin(g.a)*H*g.d*1.1,g.r*u*a,'255,246,220',a)}}}}

const ACC={psir:'201,164,92',history:'217,164,65',geography:'242,182,109',environment:'224,195,90',world:'232,166,90',communism:'242,193,78',astronomy:'159,211,255',physics:'255,181,71',chemistry:'127,224,196',biology:'166,227,107',quantum:'199,146,255',anthropology:'232,149,90',sociology:'95,196,232',polity:'230,195,90'};
let cur=null,raf=0,ro=null;
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function active(){return cur&&document.visibilityState==='visible'&&document.body.dataset.view!=='lesson'&&(document.body.dataset.view==='home'||!document.body.dataset.view)}
function size(){if(!cur)return;const r=cur.el.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(cur.W===w&&cur.H===h)return;cur.W=w;cur.H=h;cur.back.width=cur.front.width=w;cur.back.height=cur.front.height=h;const C={W:w,H:h,u:w/400,A:cur.A,cx:w/2,cy:h*.5};cur.C=C;
  const sc=SCENES[cur.id];cur.cache=document.createElement('canvas');cur.cache.width=w;cur.cache.height=h;sc.bg(cur.cache.getContext('2d'),C);cur.S=sc.init(C);cur.sf.resize(w,h)}
function frame(t){raf=0;if(!cur)return;if(!active()){raf=requestAnimationFrame(frame);return}size();if(cur.C){const c=cur.bc,W=cur.C.W,H=cur.C.H;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.drawImage(cur.cache,0,0);SCENES[cur.id].draw(c,t,cur.S,cur.C);cur.fc.globalCompositeOperation='source-over';cur.fc.clearRect(0,0,W,H);cur.sf.draw(cur.fc,t)}
  if(!CALM)raf=requestAnimationFrame(frame)}
function mount(host,id,pose){unmount();if(!SCENES[id])return false;const A=ACC[id]||'201,164,92';
  host.innerHTML=`<div class="lh"><div class="lhp"></div><canvas class="lhb"></canvas><div class="lhl"><figure><img src="art/lumen/${pose}.webp" alt="" decoding="async"></figure></div><canvas class="lhf"></canvas></div>`;
  const el=host.firstChild,back=el.querySelector('.lhb'),front=el.querySelector('.lhf');
  cur={el,id,A,back,front,bc:back.getContext('2d'),fc:front.getContext('2d'),sf:frontLayer(A),W:0,H:0};
  const px=e=>{const r=el.getBoundingClientRect();el.style.setProperty('--px',((e.clientX-r.left)/r.width-.5).toFixed(3));el.style.setProperty('--py',((e.clientY-r.top)/r.height-.5).toFixed(3))};
  host.addEventListener('pointermove',px,{passive:true});
  if(window.ResizeObserver){ro=new ResizeObserver(()=>{if(cur){cur.W=0}});ro.observe(el)}
  raf=requestAnimationFrame(frame);return true}
function unmount(){if(raf)cancelAnimationFrame(raf);raf=0;if(ro){ro.disconnect();ro=null}cur=null}
document.addEventListener('visibilitychange',()=>{if(cur&&!raf)raf=requestAnimationFrame(frame)});
window.LiveHero={mount,unmount,has:id=>!!SCENES[id]};
})();
