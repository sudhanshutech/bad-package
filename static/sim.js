// Game rules only, no graphics. x = right, y = towards the screen. Shared by the page and the tests.
(()=>{
const R=.33,GAP=.36,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),X=[-7.6,-3.8,0,3.8,7.6];
const WALLS=[[-7.5,-3.8,-1.08,-.92],[-2.2,.6,-1.08,-.92],[2.1,7.5,-1.08,-.92],[-2.08,-1.92,-5.05,-.95],[2.82,2.98,-5.05,-3.9],[2.82,2.98,-2.1,-.95],
 ...[-3.8,0,3.8].map(x=>[x-.09,x+.09,1.4,5]),...[0,1,2,3].flatMap(i=>{const c=(X[i]+X[i+1])/2;return[[X[i],c-1,.82,.98],[c+1,X[i+1],.82,.98]]}),
 [-7.3,-6.5,2,3.2],[-3.3,-3,3.3,4.8],[-.8,-.5,3.3,4.8],[1.15,2.65,3.7,4.6],[6.75,7.4,1.7,3],[-1.85,0,-4.4,-3.3],[4,7,-1.95,-1.15],[-7.3,-5.65,-2.1,-1.2],[-4.75,-3.05,-3.85,-2.15]];
const PILLARS=[[-5.7,3.3,.5],[-1.9,4,.42],[1.9,3.1,.44],[5.7,3.6,.46],[-.95,-2.7,.5]];
const LOOT=[{k:'env',n:'Environment variables',v:150,x:-5.7,y:3.3,c:'#ffc04d'},{k:'aws',n:'AWS credentials',v:400,x:-1.9,y:4,c:'#5fe3d0'},{k:'npm',n:'npm publish token',v:250,x:1.9,y:3.1,c:'#ff8a6b'},{k:'ssh',n:'SSH keys',v:200,x:5.7,y:3.6,c:'#8fc4ff'}];
const WALLET={k:'wal',n:'Crypto wallet',v:300,x:0,y:0,c:'#d9a6ff'};
const EGG={x:1.1,y:-3.7},EXIT={x:7.1,y:-3};
const LEVELS=[
 {n:'Weekend project',d:'A student’s laptop. Nothing is watching. Learn to steer.',time:48,drones:[],crates:[],lasers:[]},
 {n:'Startup laptop',d:'Two scanners. Also, the founder has a cat, and you look a lot like a toy.',cat:1,time:46,crates:[[0,.45],[3.8,-.55]],lasers:[],
  drones:[{s:1.7,w:[[-5.7,-.05],[5.7,-.05]]},{s:1.4,w:[[1.9,-.1],[1.9,2.1],[1.9,-.1],[1.4,-2.6]]}]},
 {n:'Someone careful',d:'Three scanners, tripwires, and one key is bait that spins the wrong way. There’s also a robot vacuum with a crypto wallet on it. Nobody knows why.',vac:[[-6.5,0],[-4.7,-.4],[-2.9,-.4],[-1,.4],[1,.4],[3,0],[6.5,0]],time:44,canary:1,crates:[[-3.8,.5],[0,-.5],[4.9,2.2]],lasers:[[-2.9,-.9,.90,0],[4.7,6.7,.9,1.4]],
  drones:[{s:1.9,w:[[-5.7,-.05],[.2,-.05],[.2,-.05]]},{s:1.7,w:[[5.7,2.2],[5.7,-.05],[1.6,-.05],[1.9,2]]},{s:1.4,w:[[1.4,-3],[5,-3.2]]}]},
 {n:'Team running PMG',d:'Threat intel and cooldown at the door, on by default. Inside: scanners, tripwires, the vacuum and the cat. The cat works here now.',cat:1,vac:[[-6.5,0],[-3,.4],[-.9,.4],[.1,-.4],[2.2,-.4],[6.5,0]],time:44,pmg:1,canary:1,crates:[[-1.9,-.45],[1.2,.45],[-5.2,1.9]],lasers:[[-6.7,-4.7,.9,.6],[.9,2.9,.9,1.9]],
  drones:[{s:2.2,w:[[-5.7,-.05],[-.2,-.05]]},{s:2.0,w:[[5.7,2.2],[5.7,-.05],[1.6,-.05]]},{s:1.7,w:[[1.4,-3],[5,-3.2]]}]},
 {n:'PMG with the sandbox on',d:'Same door. And whatever gets through runs in a sealed box.',time:17,pmg:1,box:1,drones:[],crates:[],lasers:[]}];
const WAYS=[{k:'typo',n:'Typosquat',c:50,time:0,hide:1,d:'Reuse an old kit under a name one typo away from something popular.'},{k:'token',n:'Stolen publish token',c:250,time:10,hide:2,d:'Ship a brand new version of a package people already trust.'},{k:'sleeper',n:'Sleeper',c:500,time:6,hide:3,d:'Publish something harmless, wait a month, then wake it up.'}];
// what happens at the door
const door=(lv,w)=>!LEVELS[lv].pmg?'in':w.k==='typo'?'known':w.k==='token'?'fresh':'in';
const MODS=[{n:'Office wifi is terrible',d:'8 more seconds.',time:8},{n:'The npm cache is warm',d:'5 fewer seconds.',time:-5},{n:'It’s Friday, 5pm',d:'Nobody is checking. Loot pays half again.',pay:1.5},{n:'Scanners are updating',d:'They move slower today.',slow:.7},{n:'The dev left for coffee',d:'5 more seconds, and slower scanners.',time:5,slow:.85}];
function make(lv,way,rnd=Math.random,mod=null){const L=LEVELS[lv],s={lv,L,x:-2.95,y:-1.55,a:Math.PI/2,v:0,n:7,trail:[],mod,rnd,stun:0,cat:L.cat?{st:'wait',t:5,x:0,y:0}:null,time:L.time+(L.box?0:way.time)+(mod?.time||0),max:0,sus:0,hide:0,charges:way.hide,phase:'run',egg:0,eggP:0,door:0,ev:[],t:0,seen:false,deny:0,bumps:0,dash:1,dashing:false,loot:0,grace:0};
 s.max=s.time;const c=L.canary?[0,2,3][rnd()*3|0]:-1;s.sec=LOOT.map((l,i)=>({...l,i,got:false,p:0,bait:i===c}));
 if(L.vac){s.sec.push({...WALLET,i:4,got:false,p:0,bait:false,x:L.vac[0][0],y:0});s.vac={w:[...L.vac,...L.vac.slice(1,-1).reverse()],i:1,a:0}}
 s.dr=L.drones.map(d=>({...d,off:0,s:d.s*(mod?.slow||1),x:d.w[0][0],y:d.w[0][1],i:1,hot:0}));s.rects=[...WALLS,...L.crates.map(([x,y])=>[x-.42,x+.42,y-.42,y+.42])];
 if(L.box){s.x=-2.62;s.y=-1.8}
 for(let i=0;i<260;i++)s.trail.push([s.x-i*.0,s.y-i*.02]);return s}
function collide(s){let hit=false;const B=s.L.box?[-5.6,-2.2,-4.7,-1.3]:[-7.42,7.25,-5.05,4.8];
 for(let k=0;k<3;k++){for(const[a,b,c,d]of s.rects){const px=cl(s.x,a,b),py=cl(s.y,c,d),dx=s.x-px,dy=s.y-py,q=dx*dx+dy*dy;if(q<R*R){if(q>1e-9){const l=Math.sqrt(q);s.x=px+dx/l*R;s.y=py+dy/l*R}else{const m=[s.x-a,b-s.x,s.y-c,d-s.y],j=m.indexOf(Math.min(...m));if(j<2)s.x=j?b+R:a-R;else s.y=j>2?d+R:c-R}}}
  if(s.door<1&&s.y>3-R&&s.y<3.35&&s.x>-3.1&&s.x<-.7)s.y=3-R;
  for(const[x,y,r]of PILLARS){const dx=s.x-x,dy=s.y-y,l=Math.hypot(dx,dy)||1;if(l<r+R){s.x=x+dx/l*(r+R);s.y=y+dy/l*(r+R)}}}
 const nx=cl(s.x,B[0]+R,B[1]-R),ny=cl(s.y,B[2]+R,B[3]-R);if(Math.abs(nx-s.x)+Math.abs(ny-s.y)>.004)hit=true;s.x=nx;s.y=ny;return hit}
const seg=(s,d)=>s.trail[Math.min(s.trail.length-1,Math.round(d/.06))];
function caught(s){if(s.egg&&s.egg<2){s.egg=2;s.sus=0;s.x=EGG.x;s.y=EGG.y+.6;s.a=Math.PI/2;s.trail=s.trail.map(()=>[s.x,s.y]);s.grace=2.2;s.ev.push('revive');return}s.phase='caught';s.ev.push('caught')}
function step(s,inp,dt){if(s.phase!=='run')return;s.t+=dt;s.time-=dt;s.deny-=dt;s.grace-=dt;
 s.stun=Math.max(0,s.stun-dt);if(s.stun>0){inp.x=inp.y=0;s.v=0}
 const m=Math.hypot(inp.x,inp.y);s.dashing=inp.dash&&s.dash>0&&m>.1&&!s.L.box;s.dash=cl(s.dash+(s.dashing?-.55:.16)*dt,0,1);
 if(s.dash<=0)inp.dash=false;
 if(inp.hide&&s.charges>0&&s.hide<=0){s.charges--;s.hide=2.8;s.ev.push('hide')}inp.hide=false;s.hide=Math.max(0,s.hide-dt);
 if(m>.1){let d=Math.atan2(inp.y,inp.x)-s.a;d=Math.atan2(Math.sin(d),Math.cos(d));s.a+=cl(d,-9*dt,9*dt);const al=Math.max(.25,Math.cos(d));s.v+=((s.dashing?6.6:s.hide>0?2.9:3.9)*al*Math.min(1,m)-s.v)*Math.min(1,dt*9)}else s.v+=(0-s.v)*Math.min(1,dt*9);
 const ox=s.x,oy=s.y,sub=Math.ceil(s.v*dt/.1)||1;let bump=false;for(let i=0;i<sub;i++){s.x+=Math.cos(s.a)*s.v*dt/sub;s.y+=Math.sin(s.a)*s.v*dt/sub;bump=collide(s)||bump}
 let[lx,ly]=s.trail[0],q=Math.hypot(s.x-lx,s.y-ly);while(q>=.06){const k=.06/q;lx+=(s.x-lx)*k;ly+=(s.y-ly)*k;s.trail.unshift([lx,ly]);q=Math.hypot(s.x-lx,s.y-ly)}s.trail.length=Math.min(s.trail.length,420);
 if(s.L.box){if(bump&&s.deny<=0&&m>.1){s.deny=.75;s.bumps++;s.ev.push('deny')}if(s.time<=0){s.time=0;s.phase='boxed'}return}
 // the cat: aims at whatever wriggles, then slaps it. Scanners in the way get slapped too.
 if(s.cat){const c=s.cat;c.t-=dt;if(c.st==='wait'&&c.t<=0&&s.time>3){c.st='aim';c.t=1.25;c.x=s.x;c.y=s.y;s.ev.push('meow')}
  else if(c.st==='aim'){if(c.t>.6){c.x+=(s.x-c.x)*Math.min(1,dt*7);c.y+=(s.y-c.y)*Math.min(1,dt*7)}if(c.t<=0){c.st='slam';c.t=.6;s.ev.push('slam');if(Math.hypot(s.x-c.x,s.y-c.y)<1.05){s.stun=1.15;s.ev.push('flat')}for(const d of s.dr)if(Math.hypot(d.x-c.x,d.y-c.y)<1.6){d.off=6;d.hot=0;s.ev.push('drone')}}}
  else if(c.st==='slam'&&c.t<=0){c.st='wait';c.t=4.5+s.rnd()*4}}
 if(s.vac){const v=s.vac,c=s.sec[4],w=v.w[v.i%v.w.length],dx=w[0]-c.x,dy=w[1]-c.y,l=Math.hypot(dx,dy),sp=2.1*dt;if(l<=sp){c.x=w[0];c.y=w[1];v.i++}else{c.x+=dx/l*sp;c.y+=dy/l*sp;v.a=Math.atan2(dy,dx)}}
 // vault swings open when you wait at it
 if(s.door<1&&Math.hypot(s.x+1.9,s.y-2.6)<1){const o=s.door;s.door=Math.min(1,s.door+dt*1.3);if(!o)s.ev.push('door')}
 for(const c of s.sec){if(c.got)continue;const near=Math.hypot(s.x-c.x,s.y-c.y)<1.12&&(c.k!=='aws'||s.door>=1);c.p=cl(c.p+(near?dt/1.15:-dt),0,1);if(c.p>=1){c.got=true;if(c.bait){s.sus=Math.max(s.sus,0)+62;s.ev.push('bait')}else{s.loot+=c.v;s.n+=3;s.ev.push('got:'+c.i)}}}
 if(!s.egg){const near=Math.hypot(s.x-EGG.x,s.y-EGG.y)<.85;s.eggP=cl(s.eggP+(near?dt/1.1:-dt),0,1);if(s.eggP>=1){s.egg=1;s.ev.push('egg')}}
 // scanners
 let see=0;for(const d of s.dr){if(d.off>0){d.off-=dt;continue}const w=d.w[d.i%d.w.length],dx=w[0]-d.x,dy=w[1]-d.y,l=Math.hypot(dx,dy),sp=d.s*(d.hot>.2?.55:1)*dt;if(l<=sp){d.x=w[0];d.y=w[1];d.i++}else{d.x+=dx/l*sp;d.y+=dy/l*sp}
  let h=0;if(s.hide<=0&&s.grace<=0){if(Math.hypot(d.x-s.x,d.y-s.y)<1.15)h=1;else for(let i=1;i<=s.n;i++){const p=seg(s,i*GAP);if(Math.hypot(d.x-p[0],d.y-p[1])<1.05){h=.55;break}}}
  d.hot=cl(d.hot+(h?dt*5:-dt*2),0,1);see=Math.max(see,h)}
 for(const l of s.L.lasers){const on=(s.t+l[3])%3.4<1.9;if(on&&s.grace<=0&&s.hide<=0){let y=false;if(s.x>l[0]&&s.x<l[1]&&Math.abs(s.y-l[2])<R)y=true;if(y&&!(l.z>s.t)){l.z=s.t+1.2;s.sus+=38;s.ev.push('trip')}}}
 if(see&&!s.seen)s.ev.push('spot');s.seen=!!see;s.sus=cl(s.sus+(see?see*50:-13)*dt,0,100);
 if(s.sus>=100)return caught(s);
 if(s.time<=0){s.time=0;s.phase='late';s.ev.push('late');return}
 if(s.x>6.35&&Math.abs(s.y-EXIT.y)<.95){if(s.loot>0){s.phase='out';s.ev.push('out')}}}
const g=typeof window==='undefined'?globalThis:window;g.SIM={make,step,seg,door,LEVELS,WAYS,LOOT,EGG,EXIT,R,GAP,collide,MODS,WALLET};
})();
