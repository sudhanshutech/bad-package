import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
const {LEVELS,WAYS,LOOT,EGG,MODS}=SIM,ALL=[...SIM.LOOT,SIM.WALLET],$=i=>document.getElementById(i),P=(x,y,z)=>new T.Vector3(x,z,-y);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k,sg=(t,a,b)=>cl((t-a)/(b-a)),sm=k=>k*k*(3-2*k),ss=(t,a,b)=>sm(sg(t,a,b));
const back=k=>1+2.7*(k-1)**3+1.7*(k-1)**2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,money=v=>(v<0?'-$':'$')+Math.abs(v);
const fresh=()=>({lv:0,cash:100,loans:100,hist:[0,0,0,0,0],won:[0,0,0,0,0],tries:0,egged:0,slaps:0,hat:0});
let mod=null,paused=false,idle=0;let G=fresh(),scr='title',s=null,way=WAYS[0],it=0,outT=0,open=0,clock=0,snd=true,shake=0,ready=false,manual=false;
const inp={x:0,y:0,dash:false,hide:false},keys={};let stick=null;

// ---------- renderer: same laptop as the Detonation Room, at night ----------
let R;try{R=new T.WebGLRenderer({canvas:$('c'),powerPreference:'high-performance'})}catch(e){$('start').textContent='This game needs WebGL';throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
let ratio=Math.min(devicePixelRatio||1,1.6);
const S=new T.Scene;S.background=new T.Color('#0a1f2a');S.fog=new T.Fog('#0a1f2a',40,90);
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture,cam=new T.PerspectiveCamera(34,1,.1,160);
const moon=new T.DirectionalLight('#8fc0ff',.75);moon.position.set(-13,24,10);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-20,right:20,top:20,bottom:-20,far:70});moon.shadow.bias=-.0004;moon.shadow.normalBias=.03;S.add(moon);
const hemi=new T.HemisphereLight('#7fb4d8','#2a1c28',.5);S.add(hemi);
const wl=new T.PointLight('#ff5a34',0,8,1.5);S.add(wl);
const comp=new EffectComposer(R,new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(S,cam));
const bloom=new UnrealBloomPass(new T.Vector2(4,4),.45,.6,.95);comp.addPass(bloom);comp.addPass(new OutputPass());
const lens=new ShaderPass({uniforms:{tDiffuse:{value:null},h:{value:0},n:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D tDiffuse;uniform float h,n;varying vec2 v;void main(){vec2 c=v-.5;float d=dot(c,c);vec2 o=c*d*(.004+h*.03);vec3 k=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);k*=1.-d*1.05;k=mix(k,k*vec3(1.35,.7,.62),h*smoothstep(.05,.45,d));k+=(fract(sin(dot(gl_FragCoord.xy+n,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(k,1.);}`});comp.addPass(lens);
let asp=1.6;function size(){const w=innerWidth,h=innerHeight;asp=w/h;R.setPixelRatio(ratio);R.setSize(w,h,false);comp.setPixelRatio(ratio);comp.setSize(w,h);cam.aspect=asp;cam.fov=asp>1.5?34:Math.min(58,2*Math.atan(Math.tan(17*Math.PI/180)*1.5/asp)*180/Math.PI);cam.updateProjectionMatrix()}

// ---------- terminal on the lid ----------
const tc=document.createElement('canvas');tc.width=1240;tc.height=780;const g=tc.getContext('2d'),tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;let tk='';
function term(){const pct=s?Math.floor((1-s.time/s.max)*100):0,al=s&&scr==='run'&&s.sus>45,k=[scr,G.lv,pct,al,it>1.7].join();if(k===tk)return;tk=k;
 g.fillStyle=al?'#2a0f10':'#0a171c';g.fillRect(0,0,1240,780);g.font="600 40px 'JetBrains Mono',monospace";const L=[];
 if(scr==='title'){g.fillStyle='#4fd6c2';g.fillText('~/app $',50,110);g.fillStyle='#f6eedf';g.fillText('npm install',240,110)}
 else{L.push([(LEVELS[G.lv].pmg?'pmg ':'')+'npm install','#f6eedf']);if(scr==='run'||scr==='intro'){L.push(['installing  '+pct+'%','#a5b9c2']);const n=Math.floor(pct/3.4);L.push(['['+'#'.repeat(n)+'.'.repeat(29-n)+']','#a5b9c2']);if(al)L.push(['scanner: unusual file reads','#ff7a5c'])}
  if(scr==='res')L.push([s?.phase==='out'?'added 3 packages, no errors':'process killed','#a5b9c2']);L.forEach((l,i)=>{g.fillStyle=l[1];g.fillText(l[0],50,110+i*72)})}tt.needsUpdate=true}

// ---------- load and build ----------
const X={},shell={},st={};const std=(c,o={})=>new T.MeshStandardMaterial({color:c,envMap:env,envMapIntensity:.35,roughness:.5,...o}),lit=(c,i=1.6)=>new T.MeshStandardMaterial({color:'#000',emissive:c,emissiveIntensity:i});
const add=(geo,m,p=S)=>{const o=new T.Mesh(geo,m);p.add(o);return o},gls=(c,o)=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.05,envMap:env,side:T.DoubleSide,depthWrite:false});
const addb=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
async function boot(){
 const r=await fetch('scene.glb');if(!r.ok)throw Error('scene');const rd=r.body.getReader(),b=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;b.push(value);n+=value.length;$('start').textContent='Loading, '+(n/1e6).toFixed(1)+' MB'}
 const bin=await new Blob(b).arrayBuffer(),dl=new DRACOLoader().setDecoderPath('draco/'),gl=await new Promise((a,e)=>new GLTFLoader().setDRACOLoader(dl).parse(bin,'',a,e));dl.dispose();
 const TL=new T.TextureLoader;for(const k of['house','laptop','desk','tray']){const o=gl.scene.getObjectByName(k),lm=await TL.loadAsync('lm_'+k+'.webp');lm.flipY=false;lm.colorSpace=T.SRGBColorSpace;st[k]=[];
  o.traverse(m=>{if(!m.isMesh)return;const q=m.material=m.material.clone();lm.channel=m.geometry.attributes.uv1?1:0;q.lightMap=lm;q.envMap=env;q.envMapIntensity=.12;m.receiveShadow=true;m.castShadow=q.name!=='desk';q.userData.e=q.emissiveIntensity;st[k].push(q)});const h=new T.Group;S.add(h);h.add(o);shell[k]=h}
 const pull=k=>{const o=gl.scene.getObjectByName(k);o.removeFromParent();o.position.set(0,0,0);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material=m.material.clone();m.material.envMap=env;m.material.envMapIntensity=.4}});return o},O={};
 for(const k of['crate_body','crate_lid','worm_seg','worm_head','s_env','s_aws','s_npm','s_ssh','vault_door','robot_body','robot_head','egg','gate'])O[k]=pull(k);
 const lid=new T.Group;lid.position.copy(P(0,5.75,.95));lid.rotation.x=-16*Math.PI/180;S.add(lid);const sc=add(new T.PlaneGeometry(15.1,9.5),new T.MeshBasicMaterial({map:tt,toneMapped:false}),lid);sc.position.set(0,5.2,.078);sc.material.color.setScalar(.8);
 const slg=X.slg=new T.PointLight('#7fd0ff',9,15,1.4);slg.position.copy(P(0,3.2,5));S.add(slg);
 const crate=()=>{const c=new T.Group,l=O.crate_lid.clone();c.add(O.crate_body.clone(),l);c.lid=l;S.add(c);return c};X.crate=crate();X.obs=[0,1,2].map(()=>{const c=crate();c.lid.position.y=1.7;c.scale.setScalar(.47);return c});
 X.head=O.worm_head;S.add(X.head);X.seg=[...Array(22)].map(()=>{const o=O.worm_seg.clone();o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();if(m.material.name==='worm')o.core=m.material}});S.add(o);return o});
 const bx=new T.BoxGeometry(.6,.6,.6),tp=new T.BoxGeometry(.61,.61,.14);X.boxes=[...Array(23)].map(()=>{const q=new T.Group;for(const[a,m]of[[bx,std('#c99a62',{roughness:.85})],[tp,std('#8f673a')]]){const e=add(a,m,q);e.castShadow=true}S.add(q);return q});
 X.loot=LOOT.map((l,i)=>{const o=O['s_'+l.k];S.add(o);const ring=add(new T.TorusGeometry(.72,.055,8,60),lit(l.c,2));ring.rotation.x=-Math.PI/2;const base=add(new T.RingGeometry(.66,.78,48),addb(l.c,.28));base.rotation.x=-Math.PI/2;const L=new T.PointLight(l.c,3.2,4.2,1.4);S.add(L);return{o,ring,base,L}});
 X.door=O.vault_door;X.door.position.copy(P(-3.05,3.25,.36));X.door.scale.x=1.08;S.add(X.door);
 X.rb=O.robot_body;X.rb.scale.setScalar(1.25);X.rb.position.copy(P(-.95,-2.7,.33));S.add(X.rb);X.rh=O.robot_head;X.rh.position.set(0,1.03,0);X.rb.add(X.rh);X.eyes=[-.14,.14].map(x=>{const e=add(new T.SphereGeometry(.055,16,12),lit('#7ff5e4'),X.rh);e.position.set(x,.26,.325);return e});
 X.egg=O.egg;X.egg.position.copy(P(EGG.x,EGG.y,.3));S.add(X.egg);X.er=add(new T.TorusGeometry(.55,.05,8,60),lit('#ff5a3c',2));X.er.rotation.x=-Math.PI/2;X.er.position.copy(P(EGG.x,EGG.y,.34));X.eb=add(new T.RingGeometry(.5,.6,40),addb('#ff6a48',.35));X.eb.rotation.x=-Math.PI/2;X.eb.position.copy(P(EGG.x,EGG.y,.33));
 // scanners
 X.dr=[0,1,2].map(()=>{const d=new T.Group,bd=add(new T.SphereGeometry(.42,32,20),std('#eef2ee',{roughness:.3}),d);bd.scale.y=.72;bd.castShadow=true;const rg=add(new T.TorusGeometry(.56,.07,10,40),std('#33474c',{metalness:.4}),d);rg.rotation.x=Math.PI/2;const ey=d.eye=add(new T.SphereGeometry(.17,20,14),lit('#5fe8ff',2.4),d);ey.position.y=-.26;
  const cn=d.cone=add(new T.ConeGeometry(1.12,2.5,40,1,true),addb('#5fe8ff',.13),d);cn.position.y=-1.5;const ds=d.disc=add(new T.CircleGeometry(1.12,44),addb('#5fe8ff',.2),d);ds.rotation.x=-Math.PI/2;ds.position.y=-2.72;const rm=d.rim=add(new T.TorusGeometry(1.12,.025,6,60),lit('#5fe8ff',1.6),d);rm.rotation.x=Math.PI/2;rm.position.y=-2.7;const L=d.L=new T.PointLight('#5fe8ff',5,4.5,1.2);L.position.y=-1.6;d.add(L);S.add(d);return d});
 X.las=[0,1].map(()=>{const q=new T.Group;q.b=[.5,.85].map(y=>{const e=add(new T.CylinderGeometry(.028,.028,1,8),lit('#ff3018',3.4),q);e.rotation.z=Math.PI/2;e.position.y=y;return e});q.p=[-.5,.5].map(()=>{const e=add(new T.BoxGeometry(.13,1,.2),std('#22292b'),q);e.position.y=.65;e.castShadow=true;return e});S.add(q);return q});
 X.gate=O.gate;S.add(X.gate);X.gate.position.copy(P(-12.6,-3,0));X.lamp=add(new T.BoxGeometry(.5,.16,3.2),lit('#4fd6c2',2),X.gate);X.lamp.position.y=4.38;{const c=document.createElement('canvas');c.width=512;c.height=118;const x=c.getContext('2d');x.fillStyle='#0b7a6d';x.fillRect(0,0,512,118);x.fillStyle='#fff';x.font="700 84px 'Familjen Grotesk',sans-serif";x.textAlign='center';x.fillText('PMG',256,88);const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;const e=add(new T.PlaneGeometry(2.7,.62),new T.MeshBasicMaterial({map:q}),X.gate);e.rotation.y=-Math.PI/2;e.position.set(-.41,3.9,0)}
 X.beam=add(new T.PlaneGeometry(2.6,2.4),addb('#4fd6c2',.35));X.beam.rotation.y=Math.PI/2;
 X.cage=[0,1,2,3].map(i=>{const e=add(new T.TorusGeometry(1.42,.05,8,4),lit('#ff3b1f',2.4));e.rotation.set(Math.PI/2,0,Math.PI/4);return e});
 X.dome=add(new T.SphereGeometry(1.75,40,20,0,7,0,Math.PI/2),gls('#bfeaff',.1));X.dome.position.copy(P(-12.6,-7.6,.05));X.dome.scale.y=1.25;
 X.box=new T.Group;const bm=add(new T.BoxGeometry(3.5,3.3,3.5),gls('#5fd8c8',.06),X.box);bm.position.y=1.65;X.bem=lit('#4fd6c2',1.6);for(const y of[0,3.3])for(let i=0;i<4;i++){const q=new T.Group,e=add(new T.BoxGeometry(3.56,.06,.06),X.bem,q);q.rotation.y=i*Math.PI/2;e.position.set(0,y,1.75);X.box.add(q)}for(const x of[-1.75,1.75])for(const z of[-1.75,1.75]){const e=add(new T.BoxGeometry(.06,3.3,.06),X.bem,X.box);e.position.set(x,1.65,z)}X.box.position.copy(P(-3.9,-3,.31));S.add(X.box);
 X.pc=new T.CatmullRomCurve3([[7.35,-3,1.35],[9.4,-3,1.35],[12,-2.4,1.9],[15,.5,4.6],[18,5,9],[22,12,17]].map(p=>P(...p)));add(new T.TubeGeometry(X.pc,100,.78,24),gls('#6fc9bd',.08));
 X.exit=new T.PointLight('#4ff0d8',8,6,1.3);X.exit.position.copy(P(6.6,-3,1.4));S.add(X.exit);X.arrow=add(new T.ConeGeometry(.26,.6,4),lit('#4ff0d8',2.4));X.arrow.rotation.z=-Math.PI/2;
 fun();
 // sparks
 X.sp=new T.InstancedMesh(new T.IcosahedronGeometry(.07,0),new T.MeshBasicMaterial({toneMapped:false}),160);X.sp.frustumCulled=false;X.sd=[...Array(160)].map(()=>({l:0,p:new T.Vector3,v:new T.Vector3}));for(let i=0;i<160;i++)X.sp.setColorAt(i,new T.Color('#fff'));S.add(X.sp);
 await Promise.race([document.fonts.load("600 40px 'JetBrains Mono'"),new Promise(q=>setTimeout(q,2000))]).catch(()=>{});
 const hd=window.claude?.hot;hd?.snapshot?.(()=>({G,scr:scr==='title'?scr:scr==='deb'?'deb':'board'}));const go=d=>{if(d?.G){G=d.G;if(d.scr==='board')board();else if(d.scr==='deb')debrief()}};hd?.ready?hd.ready(go):go(hd?.data);
 size();addEventListener('resize',size);ready=true;$('start').disabled=false;$('start').textContent='Play';
 window.game={cut(){cutN=1;render(1e-4);cutN=0;comp.render()},get s(){return s},get G(){return G},get scr(){return scr},inp,WAYS,manual(){manual=true},tick(d,draw){update(d);if(draw)render(d)},play,board,debrief,setLv(l,c){G.lv=l;G.cash=c}};requestAnimationFrame(loop)}
// hats, cat and vacuum are built from simple shapes
function fun(){const m=(c,o)=>std(c,{roughness:.8,...o}),A=(geo,mat,p,pos,scl,rot)=>{const e=add(geo,mat,p);e.position.set(...pos);if(scl)e.scale.set(...scl);if(rot)e.rotation.set(...rot);e.castShadow=true;return e};
 const cy=(a,b,h,n=28)=>new T.CylinderGeometry(a,b,h,n),sp=new T.SphereGeometry(1,28,20),red=m('#e4472b'),gold=m('#f2b431',{metalness:.6,roughness:.3}),wh=m('#fff6e8'),bl=m('#23282c'),or=m('#e8893a'),cr=m('#ffe3c0'),pk=m('#f08c93'),bl2=m('#3d7fc4');
 X.hats=[1,2,3,4].map(k=>{const h=new T.Group;
  if(k===1){A(cy(0,.27,.68),bl2,h,[0,.34,0]);A(cy(.13,.185,.13),gold,h,[0,.24,0],[1.06,1,1.06]);A(sp,red,h,[0,.7,0],[.1,.1,.1])}
  if(k===2){A(new T.BoxGeometry(.66,.07,.66),m('#ff6a21'),h,[0,.03,0]);A(cy(.05,.25,.66),m('#ff6a21'),h,[0,.38,0]);A(cy(.112,.16,.16),wh,h,[0,.4,0],[1.07,1,1.07])}
  if(k===3){A(cy(.42,.42,.05,36),bl,h,[0,.03,0]);A(cy(.29,.25,.52,36),bl,h,[0,.3,0]);A(cy(.262,.257,.12,36),red,h,[0,.12,0],[1.03,1,1.03])}
  if(k===4){A(cy(.31,.27,.2,36),gold,h,[0,.1,0]);for(let i=0;i<7;i++){const a=i/7*6.283;A(cy(0,.09,.24,10),gold,h,[Math.cos(a)*.27,.3,Math.sin(a)*.27]);A(sp,i%2?red:bl2,h,[Math.cos(a)*.27,.44,Math.sin(a)*.27],[.045,.045,.045])}}
  S.add(h);return h});
 // paw: sole at the origin, arm rising away from the camera
 const p=X.paw=new T.Group;A(sp,or,p,[0,.42,0],[.86,.46,.82]);for(const x of[-.56,-.2,.2,.56])A(sp,cr,p,[x,.3,.62-Math.abs(x)*.32],[.25,.27,.3]);A(sp,pk,p,[0,.06,.02],[.38,.1,.3]);
 const arm=new T.Group;arm.rotation.x=-.42;arm.position.y=.45;p.add(arm);A(cy(.62,.62,9,32),or,arm,[0,4.5,0]);for(let i=0;i<6;i++)A(cy(.635,.635,.3,32),i%2?cr:m('#c9661f'),arm,[0,1.2+i*1.2,0]);S.add(p);
 X.sh=add(new T.CircleGeometry(1.05,44),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.6,depthWrite:false}));X.sh.rotation.x=-Math.PI/2;X.shr=add(new T.RingGeometry(.98,1.1,48),addb('#ffb35c',.9));X.shr.rotation.x=-Math.PI/2;
 // the cat, behind the lid
 const c=X.cat=new T.Group;A(sp,or,c,[0,0,0],[2.3,1.85,1.7]);A(sp,cr,c,[0,-.7,1.05],[1.05,.75,.8]);A(sp,pk,c,[0,-.32,1.83],[.17,.12,.1]);for(const q of[-1,1]){A(cy(0,.72,1.35,4),or,c,[q*1.35,1.75,0],[1,1,.55],[0,.78,-q*.28]);A(cy(0,.42,.85,4),pk,c,[q*1.33,1.66,.2],[1,1,.5],[0,.78,-q*.28]);A(sp,m('#c9661f'),c,[q*.42,1.5,.75],[.13,.42,.3])}
 X.ce=[-1,1].map(q=>{const e=new T.Group;e.position.set(q*.85,.22,1.52);A(sp,m('#c8f06a',{emissive:new T.Color('#8fb83a'),emissiveIntensity:.7,roughness:.2}),e,[0,0,0],[.42,.42,.24]);e.pu=A(sp,bl,e,[0,0,.17],[.14,.34,.12]);c.add(e);return e});S.add(c);
 // robot vacuum with a wallet on top
 const v=X.vac=new T.Group;A(cy(.56,.58,.24,44),m('#2c3438',{roughness:.35}),v,[0,.16,0]);A(cy(.4,.4,.05,40),m('#e8ecea'),v,[0,.3,0]);A(sp,lit('#7fffd0',2.5),v,[.47,.27,0],[.05,.04,.05]);A(new T.BoxGeometry(.5,.13,.36),m('#7a4a2a'),v,[0,.44,0]);X.coin=A(cy(.15,.15,.05,28),lit('#d9a6ff',1.3),v,[0,.68,0],null,[Math.PI/2,0,0]);
 X.vr=add(new T.TorusGeometry(.72,.055,8,60),lit('#d9a6ff',2));X.vr.rotation.x=-Math.PI/2;S.add(v)}
let bub={t:0},bcool={};const pickl=a=>a[Math.random()*a.length|0];
function speak(k,who,force){if(!force&&(bub.t>0||(bcool[k]||0)>clock))return;bcool[k]=clock+7;bub={t:2.6,who};const b=$('bub');b.textContent=pickl(LINES[k]);b.dataset.w=who;b.hidden=false}
function bubble(dt){if(bub.t<=0)return;bub.t-=dt;const b=$('bub'),w=bub.who;if(bub.t<=0||scr!=='run'){bub.t=0;b.hidden=true;return}
 if(w==='bot')v1.copy(X.rb.position).setY(2.6);else if(w==='worm')v1.copy(X.head.position).setY(X.head.position.y+1);else{const d=X.dr[+w];v1.copy(d.position);v1.y+=.6}
 v1.project(cam);const W=b.offsetWidth/2+8;b.style.left=cl((v1.x+1)/2*innerWidth,W,innerWidth-W)+'px';b.style.top=cl((1-v1.y)/2*innerHeight,150,innerHeight-120)+'px'}
let si=0;function sparks(p,c,n=22,f=4){const col=new T.Color(c);for(let i=0;i<n;i++){const d=X.sd[si=(si+1)%160];d.l=.5+Math.random()*.5;d.p.copy(p);d.v.set(Math.random()-.5,Math.random()*.9+.2,Math.random()-.5).normalize().multiplyScalar(f*(.4+Math.random()));X.sp.setColorAt(si,col)}X.sp.instanceColor.needsUpdate=true}

// ---------- sound ----------
let AC,mas,beat=0,nextB=0,nb;const audio=()=>{if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext);mas=AC.createGain();mas.gain.value=snd?.5:0;mas.connect(AC.destination);nextB=AC.currentTime+.1}catch{}};
function tone(a,b,d,v=.2,ty='sine',at=0,lp){if(!AC||!snd)return;const o=AC.createOscillator(),q=AC.createGain(),n=AC.currentTime+at;o.type=ty;o.frequency.setValueAtTime(a,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,b),n+d);q.gain.setValueAtTime(v,n);q.gain.exponentialRampToValueAtTime(.0008,n+d);if(lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;o.connect(f);f.connect(q)}else o.connect(q);q.connect(mas);o.start(n);o.stop(n+d+.05)}
function noise(d,f0,v=.3,q=.8,f1=f0,at=0){if(!AC||!snd)return;if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const o=AC.createBufferSource(),f=AC.createBiquadFilter(),a=AC.createGain(),n=AC.currentTime+at;o.buffer=nb;o.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(f);f.connect(a);a.connect(mas);o.start(n,Math.random()*.5);o.stop(n+d+.05)}
function music(){if(!AC||!snd||AC.state!=='running')return;const run=scr==='run',hot=run&&s.sus>40,late=run&&s.time<10,sp=late?.105:.135;if(nextB<AC.currentTime-.3)nextB=AC.currentTime+.05;while(nextB<AC.currentTime+.12){const at=nextB-AC.currentTime,i=beat++%32,b=[0,0,7,0,10,0,7,5,0,0,7,0,12,10,7,3][i%16]+(i>15?-2:0);
  if(run){tone(55*2**(b/12),52*2**(b/12),.16,.2,'sawtooth',at,hot?900:380);if(i%4===0)tone(120,38,.16,.4,'sine',at);if(i%2)noise(.04,7500,.09,1,7000,at);if(hot&&i%4===2)tone(880,860,.07,.06,'square',at)}else if(i%8===0)tone(55*2**((i>15?-2:0)/12),54,.95,.13,'sawtooth',at,240);nextB+=sp}}
const FX={go(){tone(200,600,.18,.2,'triangle')},slide(){noise(1.6,300,.3,.7,900)},thud(){tone(110,38,.3,.6);noise(.18,240,.5)},burst(){noise(.7,1800,.7,.5,180);tone(180,28,.9,.6,'sawtooth')},got(){[523,784,1046].forEach((f,i)=>tone(f,f*1.01,.22,.16,'triangle',i*.06));noise(.15,1600,.3)},door(){tone(90,60,.7,.3,'square',0,300);noise(.7,400,.25,2,200)},hide(){noise(.25,700,.4,1,1500);tone(300,150,.15,.2,'triangle')},spot(){tone(740,740,.09,.2,'square');tone(990,990,.13,.2,'square',.1)},trip(){tone(1200,300,.3,.25,'sawtooth')},bait(){for(let i=0;i<4;i++)tone(i%2?620:880,i%2?620:880,.14,.22,'square',i*.15)},egg(){tone(90,260,.5,.35,'sawtooth',0,700)},revive(){tone(60,520,.7,.4,'sawtooth',0,900);noise(.6,300,.4,.7,2000)},caught(){tone(420,50,.9,.45,'sawtooth',0,1200);noise(.6,900,.5,.5,120)},late(){tone(330,330,.2,.25,'triangle');tone(247,247,.5,.25,'triangle',.22)},out(){[392,523,659,784,1046].forEach((f,i)=>tone(f,f,.3,.16,'triangle',i*.08));noise(1.2,300,.35,.7,3000)},deny(){tone(170,60,.22,.45,'triangle');tone(1800,1500,.35,.07)},scan(){for(let i=0;i<3;i++)tone(620,980,.3,.09,'sine',i*.45)},meow(){for(const[f,v]of[[520,.2],[1040,.1]]){tone(f,f*1.55,.16,v,'sawtooth',0,1500);tone(f*1.55,f*.85,.42,v,'sawtooth',.15,1300)}},slam(){tone(120,32,.35,.8);noise(.2,300,.6)},flat(){tone(700,120,.4,.25,'triangle',.03)},drone(){tone(1400,200,.6,.15,'square')},no(){tone(210,205,.22,.3,'square');tone(150,146,.4,.3,'square',.24)}};

// ---------- flow ----------
const show=k=>{scr=k;for(const i of['title','board','res','deb'])$(i).hidden=i!==k;$('hud').hidden=k!=='run';if(k!=='run'){stick=null;$('stick').hidden=true}};
function board(){s=null;const L=LEVELS[G.lv],need=G.lv>2?500:50;let lent=0;if(G.cash<need){lent=need-G.cash;G.cash+=lent;G.loans+=lent}
 $('dots').innerHTML=LEVELS.map((_,i)=>`<i class="${i===G.lv?'n':i<G.lv?(G.won[i]?'l':'w'):''}"></i>`).join('');$('bn').textContent=L.n;$('bd').textContent=L.d;mod=G.tries&&G.lv<4?pickl(MODS):null;$('bm').hidden=!mod;$('bm').textContent=mod?`Today: ${mod.n[0].toLowerCase()+mod.n.slice(1)}. ${mod.d}`:'';$('bf').textContent=money(G.cash);$('bl').textContent=lent?'You borrowed '+money(lent):'to spend';
 $('ways').innerHTML='';WAYS.forEach(w=>{const b=document.createElement('button');b.disabled=w.c>G.cash;b.id='w-'+w.k;for(const[t,x]of[['b',w.n],['span',w.d],['em',`${w.hide} disguise${w.hide>1?'s':''}${w.time?', '+w.time+' s longer':''}`],['strong',money(w.c)]]){const e=document.createElement(t);e.textContent=x;b.append(e)}b.onclick=()=>{audio();FX.go();play(w)};$('ways').append(b)});show('board');$('ways').querySelector('button:not(:disabled)')?.focus({preventScroll:true})}
function play(w){way=w;G.cash-=w.c;G.tries++;s=SIM.make(G.lv,w,Math.random,mod);idle=0;bcool={};bub={t:0};$('bub').hidden=true;it=0;outT=0;fired={};tips={};show('intro');setTimeout(()=>FX.slide(),50)}
let cutN=0,fired={},tips={};const once=(k,f)=>{if(!fired[k]){fired[k]=1;f()}};
function result(k){const w=way,win=k==='out',L=LEVELS[G.lv],pay=win?Math.round(s.loot*(mod?.pay||1)):0,net=pay-w.c;G.cash+=pay;const first=win&&!G.won[G.lv];G.hist[G.lv]+=net;if(win)G.won[G.lv]=1;
 const M={out:['You got out',G.lv===3?'It worked, but look at what it took: a month of waiting and the most expensive way in. Most attackers don’t bother.':G.lv===0?'Nothing on this laptop was even looking. npm said the install went fine.':s.sec.every(c=>c.got||c.bait)?'You took everything worth taking. They’ll find out from their cloud bill.':'Not a clean sweep, but they still have to replace every key you touched.'],
  caught:['Caught in the act',s.egg?'The hook bought you one more try, and they found that too.':'The scanner saw something crawling through a home directory and killed it. A hook near the robot would have given you a second life.'],
  late:['The install finished','npm exited and took you with it. Whatever you copied never left the laptop.'],
  known:['Known malware','PMG looked up your package and SafeDep had already flagged that kit. The install stopped before any of your code ran.'],
  fresh:['Too new','Your version is minutes old, and PMG skips anything under 2 days by default. The install took the older, clean one. You could wait, but waiting is when people find you.'],
  boxed:['Nothing to steal',`You got in and your code ran. You hit the walls ${s.bumps} time${s.bumps===1?'':'s'} and never saw a single key.`]}[k];
 $('rt').textContent=M[0];$('rx').textContent=M[1];const rows=win?s.sec.filter(c=>c.got&&!c.bait).map(c=>[c.n,c.v]):[];if(pay>s.loot)rows.push(['Friday bonus',pay-s.loot]);if(first)G.hat=Math.min(4,G.lv+1);$('rq').textContent=`The developer, later: “${pickl(AFTER[k])}”`;$('rh').hidden=!first;if(first)$('rh').textContent='New hat: '+HATS[G.hat].toLowerCase()+'. It does nothing.';const mt=k==='out'?MEET.out[w.k]:MEET[k];$('rg').textContent='What does “'+mt.toLowerCase()+'” mean?';$('rg').onclick=()=>gloss(mt);rows.push([w.n,-w.c],[net<0?'You lost':'You made',Math.abs(net)]);$('rows').innerHTML=rows.map(r=>`<li><span>${r[0]}</span><span>${money(r[1])}</span></li>`).join('');
 const a=$('ra');a.innerHTML='';const bt=(x,c,f)=>{const b=document.createElement('button');b.className=c;b.textContent=x;b.onclick=()=>{audio();FX.go();f()};a.append(b);return b};let f;
 if(k==='boxed')f=bt('See what it cost you','go',debrief);else if(win)f=bt('Next target','go',()=>{G.lv++;board()});else{f=bt('Try another way in','go',board);if(G.lv<4)bt('Skip this target','sec',()=>{G.lv++;board()});else bt('Give up','sec',debrief)}
 show('res');f.focus({preventScroll:true})}
function debrief(){s=null;const net=G.cash-G.loans,mx=Math.max(400,...G.hist.map(Math.abs));let best=net;try{best=Math.max(net,+(localStorage.getItem('badpkg-best')??-1e9));localStorage.setItem('badpkg-best',best)}catch{}
 const rank=RANKS.filter(q=>net>=q[0]).pop()[1];$('dr').textContent=`Rank: ${rank}${G.slaps?`. Slapped by a cat ${G.slaps} time${G.slaps>1?'s':''}`:''}`;$('sh').onclick=async()=>{const x=`I ${net>0?'made '+money(net):'lost '+money(-net)} as malware in Bad package. Rank: ${rank}.${G.slaps?' A cat slapped me '+G.slaps+' time'+(G.slaps>1?'s':'')+'.':''}`;try{await navigator.clipboard.writeText(x);$('sh').textContent='Copied'}catch{$('sh').textContent=x}};$('dt').textContent=net>0?`You walked away with ${money(net)}`:`You ended ${money(-net)} down`;$('dx').textContent=`${G.tries} attack${G.tries===1?'':'s'}. ${(e=>{const p=G.hist[3]+G.hist[4];return e>p?`The other three laptops ${e<0?'cost you '+money(-e):'made you '+money(e)}. The two running PMG ${p<0?'cost you '+money(-p):'made you '+money(p)}.`:`The two laptops running PMG ${p<0?'cost you '+money(-p):'made you '+money(p)}.`})(G.hist[0]+G.hist[1]+G.hist[2])} You can’t make an attack impossible, but you can make it a bad job.${best>net?' Your best is '+money(best)+'.':''}`;
 $('bars').innerHTML=LEVELS.map((l,i)=>`<div class="br"><span>${l.n}</span><i><b class="${G.hist[i]<0?'neg':''}" style="width:${Math.abs(G.hist[i])/mx*100}%"></b></i><span>${money(G.hist[i])}</span></div>`).join('');show('deb')}
const begin=()=>{if(!ready||scr!=='title')return;audio();if(G.tries||G.lv)board();else{mod=null;play(WAYS[0])}};$('start').onclick=begin;
// ---------- glossary ----------
let gg='All',gback=null;function glist(){const q=$('gq').value.trim().toLowerCase();document.querySelectorAll('#gf button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===gg));const L=TERMS.filter(t=>(gg==='All'||t[1]===gg)&&(!q||t.join(' ').toLowerCase().includes(q)));$('gl').textContent='';for(const t of L){const d=document.createElement('article');for(const[k,x]of[['h3',t[0]],['p',t[2]],['em',t[3]]]){const e=document.createElement(k);e.textContent=x;d.append(e)}d.dataset.n=t[0];$('gl').append(d)}if(!L.length)$('gl').textContent='No term matches that. Try a shorter word.'}
function gloss(term){gback=document.activeElement;paused=true;for(const k in keys)keys[k]=0;stick=null;$('stick').hidden=true;gg='All';$('gq').value='';$('gls').hidden=false;glist();$('gls').scrollTop=0;if(term){const e=[...$('gl').children].find(x=>x.dataset.n===term);if(e){e.classList.add('hit');e.scrollIntoView({block:'center'})}}$('gx').focus({preventScroll:true})}
function unglo(){$('gls').hidden=true;paused=false;gback?.focus?.({preventScroll:true})}
$('gf').innerHTML=['All','Basics','Attacks','Defences'].map(x=>`<button>${x}</button>`).join('');$('gf').onclick=e=>{if(e.target.tagName==='BUTTON'){gg=e.target.textContent;glist()}};$('gq').oninput=glist;$('gx').onclick=unglo;$('gb').onclick=()=>gloss();$('tg').onclick=()=>gloss();$('gls').onclick=e=>{if(e.target===$('gls'))unglo()};$('again').onclick=()=>{G=fresh();board()};
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText('brew install safedep/tap/pmg');$('cp').textContent='Copied'}catch{$('cp').textContent='brew install safedep/tap/pmg'}};
$('snd').onclick=()=>{snd=!snd;audio();if(mas)mas.gain.value=snd?.5:0;$('snd').textContent=snd?'Sound on':'Sound off';$('snd').setAttribute('aria-pressed',snd);$('snd').blur()};

let cvSkip;
// ---------- input ----------
const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
const skip=()=>{const b=T0();if(scr==='intro'&&SIM.door(G.lv,way)==='in'&&it>.4&&it<b+2.5){it=b+2.55;fired.scan=fired.th=1}};cvSkip=skip;
addEventListener('keydown',e=>{if(!$('gls').hidden){if(e.key==='Escape')unglo();return}if(e.ctrlKey||e.metaKey||e.altKey)return;if(scr==='title'&&!e.target.closest?.('button')&&e.key!=='Tab'&&e.key!=='Shift'){e.preventDefault();begin();return}if(scr==='intro'&&(e.key==='Enter'||e.code==='Space')){e.preventDefault();skip();return}if(scr!=='run')return;if(K[e.code]){keys[K[e.code]]=1;e.preventDefault()}if(e.key==='Shift')keys.s=1;if(e.code==='Space'){e.preventDefault();if(!e.repeat)inp.hide=true}});
addEventListener('keyup',e=>{if(K[e.code])keys[K[e.code]]=0;if(e.key==='Shift')keys.s=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const cv=$('c');cv.addEventListener('pointerdown',e=>{if(scr==='intro'){cvSkip();return}if(scr!=='run')return;cv.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const q=$('stick');q.hidden=false;q.style.left=e.clientX+'px';q.style.top=e.clientY+'px';q.firstChild.style.transform=''});
cv.addEventListener('pointermove',e=>{if(stick?.id!==e.pointerId)return;let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y),k=l>48?48/l:1;stick.dx=x*k/48;stick.dy=-y*k/48;$('stick').firstChild.style.transform=`translate(${x*k}px,${y*k}px)`});
for(const ev of['pointerup','pointercancel'])cv.addEventListener(ev,e=>{if(stick?.id===e.pointerId){stick=null;$('stick').hidden=true}});
$('p-hide').onpointerdown=e=>{e.preventDefault();inp.hide=true};$('p-dash').onpointerdown=e=>{e.preventDefault();keys.p=1};for(const ev of['pointerup','pointercancel','pointerleave'])$('p-dash').addEventListener(ev,()=>keys.p=0);

// ---------- update ----------
const ENTER=new T.CatmullRomCurve3([[-3.9,-3,.3],[-3.9,-3,2.1],[-3.5,-2.3,2.6],[-3,-1.75,1.4],[-2.95,-1.55,.68]].map(p=>P(...p))),ENTB=new T.CatmullRomCurve3([[-3.9,-3,.3],[-3.9,-3,2.1],[-3.3,-2.4,2.5],[-2.7,-2,1.3],[-2.62,-1.8,.68]].map(p=>P(...p)));
const T0=()=>LEVELS[G.lv].pmg?3.1:0;let endT=0,endK='';
function update(dt){if(paused)return;clock+=dt;open=cl(open+(scr==='title'?-dt:dt)/1.7);
 if(scr==='intro'){it+=dt;const d=SIM.door(G.lv,way),b=T0();if(b&&it>1.3)once('scan',FX.scan);if(d!=='in'){if(it>3)once('no',FX.no);if(it>5.6)result(d);return}
  if(it>b+2.05)once('th',()=>{FX.thud();shake=.12});if(it>b+2.6)once('bu',()=>{FX.burst();shake=.35;sparks(P(-3.9,-3,2),'#ffd08a',40,6)});if(it>b+3.6){show('run');tip(G.lv===0?(matchMedia('(pointer:coarse)').matches?'Drag anywhere to steer':'Steer with the arrow keys or WASD'):G.lv===4?'Find something to steal':'Go',3)}return}
 if(scr!=='run')return;
 if(s.phase==='run'){inp.x=stick?stick.dx:(keys.r?1:0)-(keys.l?1:0)||inp.bx||0;inp.y=stick?stick.dy:(keys.u?1:0)-(keys.d?1:0)||inp.by||0;inp.dash=!!(keys.s||keys.p);SIM.step(s,inp,dt);
  const hp=P(s.x,s.y,.8);for(const e of s.ev){const[k,i]=e.split(':');(FX[k]||(()=>{}))();
   if(k==='got'){sparks(hp,ALL[i].c,30,5);shake=.08;tip(ALL[i].n+' copied. +'+money(ALL[i].v),2);if(i==4)speak('wal','worm',1);else if(s.n>15)speak('long','worm',1);else speak('got','worm',1)}
   if(k==='bait'){shake=.4;flash(.5);sparks(hp,'#ff4a2a',30,5);tip('That key was bait. Someone just got an alert.',2.6)}if(k==='trip'){shake=.25;flash(.3);tip('Tripwire',1.2)}
   if(k==='slam'){shake=.55;sparks(P(s.cat.x,s.cat.y,.5),'#ffe3c0',26,5)}if(k==='flat'){G.slaps++;speak('flat','worm',1)}if(k==='meow'&&!tips.cat){tips.cat=1;tip('That shadow is a paw. Move.',2)}if(k==='drone'){const j=s.dr.findIndex(d=>d.off>5.9);if(j>=0){sparks(P(s.dr[j].x,s.dr[j].y,3),'#5fe8ff',30,5);speak('off',j,1)}}
   if(k==='spot'){const j=s.dr.findIndex(d=>d.hot>0);if(j>=0)speak('spot',j)}if(k==='egg'){speak('robotEgg','bot',1);G.egged=1;tip('Hook planted. If they kill you, the next agent session brings you back.',3.2);sparks(P(EGG.x,EGG.y,.8),'#ff6a48',20,3)}
   if(k==='revive'){flash(.6);shake=.5;tip('Killed, then started again by your hook',2.6);sparks(hp,'#ff6a48',50,6)}if(k==='hide'){sparks(hp,'#c99a62',18,3);const j=s.dr.findIndex(d=>!(d.off>0)&&Math.hypot(d.x-s.x,d.y-s.y)<3);if(j>=0)speak('boxed',j,1)}
   if(k==='deny'){shake=.14;sparks(hp,'#ff8a5c',14,4);tip(['read ~/.aws/credentials: denied','read ~/.npmrc: denied','read ~/.ssh: denied','read env: not here','connect: denied'][s.bumps%5],1.3)}
   if(k==='caught'){flash(.8);shake=.6;sparks(hp,'#ff4a2a',70,7)}if(k==='out')sparks(hp,'#4ff0d8',50,7)}s.ev=[];hints();idle=s.v<.3&&!s.stun?idle+dt:0;if(idle>4.5&&!s.sec.some(c=>c.p>0&&!c.got)){speak('idle','worm');idle=0}if(s.L.box){if(s.t>1.5)speak('sand','worm')}else if(!s.egg&&Math.hypot(s.x+.95,s.y+2.7)<1.9)speak('robotNear','bot');
  if(s.phase!=='run'){endT=0;endK=s.phase;outT=0}}
 else{endT+=dt;outT+=dt;if(endT>(endK==='out'?1.8:1.5))result(endK)}
 hud()}
function hints(){if(s.L.box)return;const n=(x,y,r)=>Math.hypot(s.x-x,s.y-y)<r,h=(k,m,d=3.2)=>{if(!tips[k]&&tipT<.2){tips[k]=1;tip(m,d)}};
 if(G.lv===0){if(s.t>3)h('a','Stay close to a glowing secret to copy it');if(s.loot>=150&&s.t>8)h('b','The port on the right is your way out. Take more, or leave now.');if(s.y<-1.2&&s.x>.4&&s.x<2.6)h('c','Wait on the red ring to plant a hook. It’s a spare life.')}
 if(s.seen&&s.charges>0&&!tips.d&&G.lv<3){tips.d=1;tip(matchMedia('(pointer:coarse)').matches?'Spotted. Tap Box up to look like ordinary packages.':'Spotted. Press Space to look like ordinary packages.',2.6)}
 if(s.time<10&&!tips.t){tips.t=1;tip('Install nearly done. Get out.',2)}}
let tipT=0;function tip(m,d){$('say').textContent=m;$('say').style.opacity=1;tipT=d}
let fl=0;const flash=v=>fl=calm?v*.3:v;
function hud(){const pct=cl(1-s.time/s.max),w=innerWidth<641;$('nl').textContent=s.L.box?`sandboxed script, ${Math.ceil(s.time)} s left`:`npm install ${w?'':'is at '}${Math.floor(pct*100)}%, ${Math.ceil(s.time)} s left`;$('nb').style.width=pct*100+'%';$('nb').style.background=s.time<10?'#ff5a3c':'';$('cash').textContent=money(s.loot);
 $('sus').style.opacity=s.sus>2?1:0;$('sb').style.width=s.sus+'%';$('sl').textContent=s.hide>0?'Looking like packages':s.seen?'They can see you':'Suspicious';
 $('p-dash').querySelector('u').style.width=s.dash*100+'%';$('p-dash').hidden=!!s.L.box;$('p-hide').hidden=!!s.L.box;$('p-hide').classList.toggle('on',s.hide>0);$('hc').textContent=(matchMedia('(pointer:coarse)').matches?s.charges+' left':'Space, x'+s.charges)}

// ---------- draw ----------
const v1=new T.Vector3,v2=new T.Vector3,vx=new T.Vector3,vy=new T.Vector3,vz=new T.Vector3,M=new T.Matrix4,q4=new T.Matrix4,Q=new T.Quaternion,cp=new T.Vector3(-7,14,25),ct=new T.Vector3(0,3.6,-1.2),sv=new T.Vector3;
function face(o,a,b){vx.subVectors(a,b);if(vx.lengthSq()<1e-8)return;vx.normalize();vy.set(0,1,0);if(Math.abs(vx.y)>.96)vy.set(-1,0,0);vz.crossVectors(vx,vy).normalize();vy.crossVectors(vz,vx);M.makeBasis(vx,vy,vz);o.quaternion.setFromRotationMatrix(M)}
function render(dt){const tl=sm(open),lift=Math.sin(tl*Math.PI),hy=lerp(-1.95,0,back(cl(open*1.5-.5))),run=scr==='run',intro=scr==='intro',L=LEVELS[G.lv],E=s&&(run||intro),t=clock;
 shell.tray.position.copy(P(0,lerp(12.4,0,sm(cl(tl*1.15))),lerp(.66,0,sm(cl(tl*1.6-.6)))+lift*.9));shell.house.position.y=hy;const vis=open>.03;
 const al=run?s.sus/100:0,pulse=al>.4?.5+.5*Math.sin(t*9):0;
 for(const k in st)for(const m of st[k]){m.lightMapIntensity=Math.PI*(k==='house'?.62:.8);if(m.name==='lampw')m.emissiveIntensity=m.userData.e*.5;if(m.name==='lampt')m.emissiveIntensity=m.userData.e*(run&&s.loot?1.2+.5*Math.sin(t*5):.8)}
 X.slg.color.set(al>.45?'#ff5038':'#7fd0ff');X.slg.intensity=9+pulse*10;X.exit.intensity=run&&s.loot?9+4*Math.sin(t*5):4;
 // loot
 X.loot.forEach((q,i)=>{const c=s?.sec[i],l=LOOT[i];q.o.visible=vis;q.o.position.copy(P(l.x,l.y,(l.k==='aws'?1.05:l.k==='ssh'?1.45:1.3)));q.o.position.y+=hy+Math.sin(t*2+i)*.06;q.o.rotation.y=(c?.bait?-1:1)*t*1.3+i;const got=c?.got;q.o.scale.setScalar(got?.62:1+(c?c.p*.25:0));q.L.intensity=vis&&!got?3.2:0;q.L.position.copy(q.o.position);q.L.position.y+=.5;
  const zr=l.k==='aws'?.8:l.k==='npm'?.9:1;q.base.visible=q.ring.visible=E&&!got&&!L.box&&hy>-.05;q.base.position.copy(P(l.x,l.y,zr));q.ring.position.copy(P(l.x,l.y,zr+.02));q.ring.geometry.setDrawRange(0,Math.floor(60*(c?.p||0))*6*1)});
 X.loot.forEach(q=>{const c=q.ring;c.visible=c.visible&&c.geometry.drawRange.count>0});
 const vc=E&&s.vac?s.sec[4]:null;X.vac.visible=!!vc;X.vr.visible=!!vc&&!vc.got&&vc.p>.02;if(vc){X.vac.position.copy(P(vc.x,vc.y,.32));X.vac.rotation.y=s.vac.a;X.coin.visible=!vc.got;X.coin.rotation.z=t*2.5;X.vr.position.copy(P(vc.x,vc.y,.75));X.vr.geometry.setDrawRange(0,Math.floor(60*vc.p)*6)}
 const ca=run&&s.cat;X.paw.visible=!!ca&&ca.st!=='wait'||!!ca&&ca.t>0&&s.t>4&&ca.up>0;X.sh.visible=X.shr.visible=!!ca&&ca.st==='aim';
 if(ca){const aim=ca.st==='aim',z=aim?lerp(1.5,9,ca.t<.14?ca.t/.14*.55:.55+ca.t*.35):ca.st==='slam'?.3:0;if(ca.st==='slam')ca.up=.5;else if(ca.st==='wait'&&ca.up>0)ca.up-=dt;X.paw.position.copy(P(ca.x,ca.y,ca.st==='wait'?.3+(1-ca.up*2)*11:ca.t<.14&&aim?.3+ca.t*40:z));X.paw.scale.y=ca.st==='slam'?1-.25*Math.max(0,ca.t-.4)*5:1;X.sh.position.copy(P(ca.x,ca.y,.36));X.shr.position.copy(X.sh.position);const k=1.25-ca.t;X.sh.scale.setScalar(.35+.65*cl(k/1.1));X.sh.material.opacity=.3+.35*cl(k);X.shr.material.opacity=.4+.5*Math.sin(t*22)}
 const pk=scr==='title'||scr==='board'||scr==='res'||scr==='deb'||(intro&&L.cat);X.cat.visible=pk;if(pk){X.cat.position.copy(P(3.1+Math.sin(t*.35)*.8,9.4,10.5+Math.sin(t*.6)*.25));X.cat.rotation.set(.12,Math.sin(t*.35)*-.3-.12,Math.sin(t*.8)*.04);X.ce.forEach(e=>{e.scale.y=t%4.3<.13?.1:1;e.pu.position.x=Math.sin(t*.9)*.1})}
 X.door.visible=X.rb.visible=vis;X.door.position.y=.36+hy;X.door.rotation.y=sm(s?.door||0)*1.95;X.rb.position.y=.33+hy;const mad=s?.egg?1:0;X.eyes.forEach(e=>{e.material.emissive.set(mad?'#ff3018':'#7ff5e4');e.scale.y=t%3.7<.12?.15:1});X.rh.rotation.y=run?cl(Math.atan2(s.x+.95,-s.y-2.7)*.6,-1.3,1.3):Math.sin(t*.7)*.3;
 const eg=E&&!L.box;X.egg.visible=eg&&mad>0;X.egg.scale.setScalar(1+.08*Math.sin(t*6));X.er.visible=eg&&!mad&&s.eggP>.02;if(X.er.visible)X.er.geometry.setDrawRange(0,Math.floor(60*s.eggP)*6);X.eb.visible=eg&&!mad;X.eb.material.opacity=.28+.14*Math.sin(t*4);
 // obstacles, tripwires, scanners
 X.obs.forEach((o,i)=>{const c=L.crates[i];o.visible=!!c&&vis&&scr!=='title';if(c){o.position.copy(P(c[0],c[1],.3));o.position.y+=hy;o.rotation.y=0}});
 X.las.forEach((o,i)=>{const l=E&&L.lasers[i];o.visible=!!l;if(!l)return;const on=(s.t+l[3])%3.4<1.9,w=l[1]-l[0];o.position.copy(P((l[0]+l[1])/2,l[2],.3));o.b.forEach(b=>{b.scale.y=w;b.visible=on});o.p.forEach((p,j)=>p.position.x=(j-.5)*w)});
 X.dr.forEach((o,i)=>{const d=E&&s.dr[i];o.visible=!!d;if(!d)return;const of=d.off>0;o.position.copy(P(d.x,d.y,of?lerp(3.05,.75,cl(Math.min((6-d.off)*4,d.off*2))):3.05+Math.sin(t*2+i)*.05));o.rotation.set(of?.5:0,of?t*7:0,of?.35:0);o.cone.visible=o.disc.visible=o.rim.visible=!of;o.L.visible=!of;const c=d.hot>.25?'#ff4a2a':'#5fe8ff';for(const m of[o.eye,o.rim])m.material.emissive.set(c);o.cone.material.color.set(c);o.disc.material.color.set(c);o.L.color.set(c);o.cone.material.opacity=.11+d.hot*.1;o.disc.material.opacity=.16+d.hot*.2});
 // the way in
 const b=T0(),pm=!!L.pmg&&scr!=='title',dk=E?SIM.door(G.lv,way):'in',c=X.crate;X.gate.visible=pm&&vis;c.visible=!!E;c.rotation.set(0,0,0);c.lid.position.set(0,1.7,0);c.lid.rotation.set(0,0,0);X.beam.visible=intro&&pm&&it>1.3&&it<2.9;X.beam.position.copy(P(-12.6+Math.sin(it*5)*.95,-3,2.4));
 let lc='#4fd6c2';X.cage.forEach(e=>e.visible=false);X.dome.visible=false;
 if(E){const u=intro?it:99;if(b&&u<3.1||dk!=='in')c.position.copy(P(lerp(-30,-12.6,ss(u,0,1.3)),-3,1.29));else{const k=sg(u,b,b+1.4);c.position.copy(P(lerp(b?-12.6:-26,-7.7,b?sm(k):k),-3,1.29));const f=sg(u,b+1.4,b+2.05);if(f>0){c.position.copy(P(lerp(-7.7,-3.9,f),-3,lerp(1.29,.3,f*f)+Math.sin(f*Math.PI)*.45));c.rotation.z=-Math.sin(f*Math.PI)*.12}}
  if(dk==='known'&&u>3){lc='#ff3018';X.cage.forEach((e,i)=>{const k=back(sg(u,3+i*.1,3.4+i*.1));e.visible=u>3+i*.1;e.scale.setScalar(lerp(1.9,1,k));e.position.copy(c.position);e.position.y+=.15+i*.5})}
  if(dk==='fresh'&&u>3){lc='#ffb84d';const k=ss(u,3.1,4.2);c.position.copy(P(-12.6,lerp(-3,-7.6,k),lerp(1.29,.05,k)+Math.sin(k*Math.PI)*1.3));X.dome.visible=u>4.2;X.dome.scale.set(1,1.25,1).multiplyScalar(Math.max(.01,back(sg(u,4.2,4.8))))}
  if(dk==='in'&&u>b+2.6){const k=Math.min(.95,u-b-2.6);c.lid.position.set(-k*1.2,1.7+k*6-k*k*7.95,k*.9);c.lid.rotation.set(k*5.1,0,k*6.6);if(k>=.95){c.lid.position.set(-.9,.45,.35);c.lid.rotation.set(0,.2,.9)}}}
 X.lamp.material.emissive.set(lc);X.box.visible=!!E&&!!L.box&&dk==='in'&&(run||it>b+1.9);X.box.scale.y=run?1:Math.max(.01,ss(it,b+1.9,b+2.6));X.bem.emissive.set(run&&s.deny>.35?'#ff7a4d':'#4fd6c2');
 // worm
 const em=intro&&dk==='in'&&it>b+2.6,live=run||em,box=run&&s.hide>0,dead=run&&s.phase==='caught';X.head.visible=live&&!box&&!dead;const pos=(d,o)=>{if(em){const u=(it-b-2.6)/1,cv=L.box?ENTB:ENTER,l=cv.getLength(),q=sm(cl(u))*l-d;cv.getPointAt(cl(q/l),o);if(q<0)o.y+=q;return o}if(s.phase==='out'){const l=X.pc.getLength(),q=outT*outT*7-d;if(q>0)return X.pc.getPointAt(cl(q/l),o);const p=SIM.seg(s,-q);return o.copy(P(p[0],p[1],lerp(.68,1.35,cl((p[0]-4.6)/1.8))))}const p=d<.01?[s.x,s.y]:SIM.seg(s,d);o.copy(P(p[0],p[1],.68));o.y+=.05*(1+Math.sin(d*2.3+t*(s.v>.4?-9:-2)));return o};
 X.seg.forEach((o,i)=>{const on=live&&!dead&&i<s.n;o.visible=on&&!box;X.boxes[i+1].visible=on&&box;if(!on)return;pos(.46+i*SIM.GAP-.12,v1);const a=v1.clone();pos(.46+i*SIM.GAP+.12,v2);const k=(1.02-.5*(i/s.n)**1.6)*(1+.05*Math.sin(t*8-i*.9)),tgt=box?X.boxes[i+1]:o;tgt.position.lerpVectors(a,v2,.5);if(box){tgt.position.y=.62;tgt.rotation.set(0,i*1.3,0);tgt.scale.setScalar(k*(.9+.1*Math.sin(i*4)))}else{tgt.scale.setScalar(k);face(tgt,a,v2);
   let col=null,j=0;for(const q of s.sec)if(q.got&&!q.bait){if(i>=1+j*3&&i<3+j*3)col=q.c;j++}o.core.emissive.set(col||'#000');o.core.emissiveIntensity=col?.95:0}});
 X.boxes[0].visible=live&&box;if(live){pos(0,v1);const a=v1.clone();pos(.2,v2);X.head.position.copy(a);if(run&&s.phase==='run'){vx.set(Math.cos(s.a),0,-Math.sin(s.a));v2.copy(a).sub(vx)}face(X.head,a,v2);const bite=run&&s.sec.some(q=>!q.got&&q.p>.05)?1+.09*Math.sin(t*24):1;X.head.scale.setScalar(bite*1.04);X.boxes[0].position.copy(a).setY(.62);X.boxes[0].rotation.set(0,.4,0);wl.position.copy(a);wl.position.y+=1.1}wl.intensity=live&&!dead?(box?2:11):0;
 const fz=run&&s.stun>0?lerp(1,.22,cl(Math.min((1.15-s.stun)*14,s.stun*5))):1;if(fz<1){X.head.scale.set(1.1,fz,1.35);X.head.position.y=.34+.3*fz;X.head.rotation.set(0,s.a,0)}
 X.hats.forEach((h,i)=>{h.visible=live&&!dead&&G.hat===i+1;if(h.visible){h.position.copy(X.head.position);h.quaternion.copy(X.head.quaternion);if(box){h.position.y=.9;h.rotation.set(0,.4,0)}else h.translateY(.42*fz);h.scale.set(1.15,1.15*(.5+.5*fz),1.15)}});
 X.arrow.visible=run&&s.loot>0&&s.phase==='run'&&s.x<5;X.arrow.position.copy(P(5.6+Math.sin(t*5)*.2,-3,1.0));
 // sparks
 X.sd.forEach((d,i)=>{if(d.l>0){d.l-=dt;d.v.y-=9*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<.36){d.p.y=.36;d.v.y*=-.4}}q4.compose(d.p,Q.identity(),v1.setScalar(Math.max(0,d.l)*1.6));X.sp.setMatrixAt(i,q4)});X.sp.instanceMatrix.needsUpdate=true;
 // camera
 if(scr==='title'){cp.copy(P(-7+Math.sin(t/6)*(calm?0:1.3),-29,14));ct.copy(P(asp<1?1.5:-1,1,asp<1?3.2:4.4))}
 else if(intro&&b&&it<(dk==='in'?3.3:99)){const y=dk==='fresh'&&it>3.4;cp.copy(P(-18,y?-19:-15,y?8.5:7));ct.copy(P(-11.6,y?-5:-3,1.8))}
 else if(intro){cp.copy(P(-7,-15,11));ct.copy(P(-3.4,-2.2,.9))}
 else if(run&&L.box){cp.copy(P(-3.9+Math.sin(t*.5)*1.4,-13.5,8.5));ct.copy(P(-3.7,-3,1.2))}
 else if(run){const n=asp<1?.92:.5,h=asp<1?14.5:16;if(s.phase==='out'){cp.copy(P(3,-16,13));ct.copy(P(8,-1,2.6))}else{cp.copy(P(s.x*n,s.y*.35-10.6,h));ct.copy(P(s.x*n,s.y*.45+(asp<1?.2:.75),.3))}}
 else{cp.copy(P(-9+Math.sin(t/5)*1.5,-20,14));ct.copy(P(0,0,1.2))}
 const k=cutN?1:1-Math.exp(-dt*(run?5:3));cam.position.lerp(cp,k);sv.lerp(ct,k);cam.lookAt(sv);shake=Math.max(0,shake-dt*.9);if(!calm&&shake){cam.position.x+=Math.sin(t*71)*shake*.5;cam.position.y+=Math.sin(t*83)*shake*.5}
 fl=Math.max(0,fl-dt*1.6);$('flash').style.opacity=fl*.5;bubble(dt);if(tipT>0){tipT-=dt;if(tipT<=0)$('say').style.opacity=0}
 lens.uniforms.h.value=calm?al*.4:al*.7+pulse*.3;lens.uniforms.n.value=(t*60%97)|0;term();comp.render()}
let last=0,slow=0,cnt=0;function loop(now){if(manual)return;requestAnimationFrame(loop);if(paused){last=now;return}const raw=(now-last)/1000;last=now;const dt=Math.min(.05,raw);update(dt);music();render(dt);if(raw<.3){slow+=raw;if(++cnt===50){const a=slow/50;if(a>.027&&ratio>.7){ratio=Math.max(.7,ratio*.78);size()}else if(a>.045)bloom.enabled=false;slow=cnt=0}}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});sv.copy(ct);cam.position.copy(cp);
boot().catch(e=>{console.error(e);$('start').textContent='Couldn’t load. Reload to try again.'});
