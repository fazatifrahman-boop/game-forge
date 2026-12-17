// ---- GAME: city driving engine (Three.js) ----
const BS=80,N=7,SZ=BS*N,CB=14.5,PI=Math.PI; // block period, blocks per side, city size, block collision edge
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],wrp=a=>Math.atan2(Math.sin(a),Math.cos(a));
const keys={};let R,S,Cam,sun,SKY,GLOW,ST='menu',camMode=0,FX=true,pc=null,traf=[],peds=[],pol=[],coins=[],steer=0,drag=0,shake=0,last=0,rainL,rainP,mmBase;
let G={wanted:0,heat:0,bust:0,dist:0,acc:0,sp:0,jt:0};
const M=p=>new THREE.MeshStandardMaterial(p);

addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='KeyC')camMode=(camMode+1)%3;if(e.code=='KeyF')FX=!FX;if(e.code=='Escape'&&ST=='play')show('title');
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
const wheel=$('#wheel');
function wm(e){const r=wheel.getBoundingClientRect();steer=cl(Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))/2.2,-1,1)}
wheel.onpointerdown=e=>{drag=1;wheel.setPointerCapture(e.pointerId);wm(e)};wheel.onpointermove=e=>drag&&wm(e);wheel.onpointerup=wheel.onpointercancel=()=>drag=0;

// ---------- audio ----------
let AC,eo,eg,so,sg;
function audio(){if(AC)return;AC=new AudioContext();eo=AC.createOscillator();eg=AC.createGain();eo.type='sawtooth';const f=AC.createBiquadFilter();f.frequency.value=500;eo.connect(f);f.connect(eg);eg.connect(AC.destination);eo.start();
 so=AC.createOscillator();sg=AC.createGain();so.type='square';sg.gain.value=0;so.connect(sg);sg.connect(AC.destination);so.start()}
function snd(){if(!AC)return;eo.frequency.value=45+Math.abs(pc.v)*3.2;eg.gain.value=ST=='play'?.05:0;sg.gain.value=ST=='play'&&pol.length?.012:0;so.frequency.value=(AC.currentTime*2%1<.5)?700:900}
function crash(){if(FX&&navigator.vibrate)navigator.vibrate(70);if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='sawtooth';o.frequency.value=80;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AC.destination);o.start();o.stop(t+.3)}

// ---------- scene ----------
function sky(){const c=document.createElement('canvas');c.width=8;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
 [[0,'#141a4a'],[.28,'#4a3a85'],[.42,'#cc5f7e'],[.5,'#ffa45c'],[1,'#ffa45c']].forEach(([o,k])=>g.addColorStop(o,k));x.fillStyle=g;x.fillRect(0,0,8,256);
 return new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),side:THREE.BackSide,fog:false}))}
function winTex(){const a=document.createElement('canvas'),b=document.createElement('canvas');a.width=a.height=b.width=b.height=256;const x=a.getContext('2d'),y=b.getContext('2d');
 x.fillStyle='#9097a8';x.fillRect(0,0,256,256);y.fillStyle='#000';y.fillRect(0,0,256,256);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle='#1b2540';x.fillRect(i*32+6,j*32+7,20,18);if(Math.random()<.4){y.fillStyle=Math.random()<.5?'#ffd37a':'#ffeec0';y.fillRect(i*32+6,j*32+7,20,18)}}
 return[a,b].map(c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})}

function city(){
 const wt=winTex(),sides=['#ffffff','#e8d6c4','#c4d6e8','#dcc4c4','#b9c8b0','#e6e2b0'].map(c=>M({map:wt[0],emissiveMap:wt[1],emissive:0xffffff,emissiveIntensity:.9,color:c,roughness:.75,metalness:.1}));
 const roof=M({color:0x44464e,roughness:.9}),walk=M({color:0x8d8d92,roughness:.95});
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),M({color:0x2b3a2b,roughness:1}));gr.rotation.x=-PI/2;gr.position.y=-.03;gr.receiveShadow=true;S.add(gr);
 // road texture: asphalt, yellow dashed centre line, white edge lines
 const rc=document.createElement('canvas');rc.width=rc.height=256;const x=rc.getContext('2d');x.fillStyle='#26262b';x.fillRect(0,0,256,256);
 for(let i=0;i<900;i++){x.fillStyle=Math.random()<.5?'#2d2d33':'#1f1f24';x.fillRect(Math.random()*256,Math.random()*256,3,3)}
 x.fillStyle='#e8e8e8';x.fillRect(0,5,256,4);x.fillRect(0,247,256,4);x.fillStyle='#f2c230';x.fillRect(0,124,128,8);
 const rt=new THREE.CanvasTexture(rc);rt.wrapS=rt.wrapT=THREE.RepeatWrapping;rt.repeat.set((SZ+24)/16,1);rt.anisotropy=8;
 const rm=M({map:rt,roughness:.5,metalness:.15});
 for(let k=0;k<=N;k++)for(const ax of[0,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(SZ+24,24),rm);m.rotation.set(-PI/2,0,ax?PI/2:0);m.position.set(ax?k*BS:SZ/2,.01+ax*.01,ax?SZ/2:k*BS);m.receiveShadow=true;S.add(m)}
 // blocks + buildings
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
  const cx=i*BS+BS/2,cz=j*BS+BS/2,sw=new THREE.Mesh(new THREE.BoxGeometry(BS-24,.3,BS-24),walk);sw.position.set(cx,.15,cz);sw.receiveShadow=true;S.add(sw);
  const n=Math.random()<.35?1:2,cs=46/n,dc=Math.hypot(cx-SZ/2,cz-SZ/2);
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   const w=cs-rnd(1.5,3.5),d=cs-rnd(1.5,3.5),h=rnd(12,30)+Math.max(0,1-dc/380)*rnd(0,50),geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv;
   for(let k=0;k<24;k++){const f=k>>2;if(f<2)uv.setXY(k,uv.getX(k)*d/10,uv.getY(k)*h/10);else if(f>3)uv.setXY(k,uv.getX(k)*w/10,uv.getY(k)*h/10)}
   const s=pick(sides),m=new THREE.Mesh(geo,[s,s,roof,roof,s,s]);m.position.set(cx-23+cs*(a+.5),h/2+.3,cz-23+cs*(b+.5));m.castShadow=m.receiveShadow=true;S.add(m)}
 }
 // street lamps + trees (instanced)
 const lp=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)for(const q of[1,-1])lp.push([i*BS+q*13.5,j*BS+q*13.5]);
 const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.1,.14,7,6),M({color:0x333840}),lp.length),head=new THREE.InstancedMesh(new THREE.SphereGeometry(.4,8,6),new THREE.MeshBasicMaterial({color:0xffe2a8}),lp.length),o=new THREE.Object3D();
 lp.forEach((p,i)=>{o.position.set(p[0],3.5,p[1]);o.updateMatrix();pole.setMatrixAt(i,o.matrix);o.position.y=7.1;o.updateMatrix();head.setMatrixAt(i,o.matrix)});pole.castShadow=true;S.add(pole,head);
 const tr=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++)for(let m=0;m<4;m++){const a=i*BS+21+m*13,b=j*BS+21+m*13;tr.push([a,j*BS+15.5],[a,(j+1)*BS-15.5],[i*BS+15.5,b],[(i+1)*BS-15.5,b])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.15,.2,2.2,6),M({color:0x4e342e}),tr.length),leaf=new THREE.InstancedMesh(new THREE.SphereGeometry(1.4,8,6),M({roughness:.9}),tr.length),c=new THREE.Color();
 tr.forEach((p,i)=>{o.position.set(p[0],1.4,p[1]);o.scale.set(1,1,1);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);o.position.y=3.4;const s=rnd(.8,1.2);o.scale.set(s,s,s);o.updateMatrix();leaf.setMatrixAt(i,o.matrix);leaf.setColorAt(i,c.setHSL(rnd(.25,.36),.5,rnd(.2,.32)))});
 trunk.castShadow=leaf.castShadow=true;S.add(trunk,leaf);
 // minimap base
 mmBase=document.createElement('canvas');mmBase.width=mmBase.height=160;const y=mmBase.getContext('2d'),s=160/(SZ+24);y.fillStyle='#0d1424';y.fillRect(0,0,160,160);y.fillStyle='#46567a';
 for(let k=0;k<=N;k++){y.fillRect(0,k*BS*s,160,24*s);y.fillRect(k*BS*s,0,24*s,160)}
}

// ---------- car builder ----------
function mk(c,paint,o={}){
 const g=new THREE.Group(),W=c.wid,Lh=c.len,H=c.h,y0=.38;
 const body=M({color:paint,metalness:.7,roughness:.28}),glass=M({color:0x101826,metalness:.9,roughness:.08}),dark=M({color:0x111111,roughness:.6});
 const bx=(w,h,d,x,y,z,m,sh=1)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=!!sh;g.add(q);return q};
 bx(W,H,Lh,0,y0+H/2,0,body);bx(W*.82,c.ch,c.cl,0,y0+H+c.ch/2,c.co,glass);bx(W*.86,.06,c.cl+.1,0,y0+H+c.ch+.03,c.co,body);
 bx(W*1.02,.12,.25,0,.3,Lh/2,dark);bx(W*1.02,.12,.25,0,.3,-Lh/2,dark);bx(W*.5,.14,.05,0,y0+H*.45,Lh/2+.01,dark,0);
 const hl=M({color:0xffffff,emissive:0xfff2c0,emissiveIntensity:2}),tl=M({color:0x550000,emissive:0xff1010,emissiveIntensity:.8});
 for(const s of[-1,1]){bx(.4,.14,.08,s*W*.36,y0+H*.7,Lh/2+.01,hl,0);bx(.4,.12,.08,s*W*.36,y0+H*.7,-Lh/2-.01,tl,0)}
 const fw=[],sp=[];
 for(const[sx,sz]of[[-1,1],[1,1],[-1,-1],[1,-1]]){
  const pv=new THREE.Group(),s=new THREE.Group();pv.position.set(sx*(W/2-.05),.38,sz*Lh*.32);
  const t=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.28,20),dark),r=new THREE.Mesh(new THREE.CylinderGeometry(.26,.26,.3,6),M({color:o.rim||'#cfd8dc',metalness:1,roughness:.2}));
  t.rotation.z=r.rotation.z=PI/2;t.castShadow=true;s.add(t,r);pv.add(s);g.add(pv);sp.push(s);if(sz>0)fw.push(pv)}
 if(o.spoiler){for(const s of[-1,1])bx(.08,.35,.08,s*W*.3,y0+H+.15,-Lh/2+.3,dark);bx(W*.95,.06,.45,0,y0+H+.35,-Lh/2+.3,body)}
 if(o.neon){const n=new THREE.Mesh(new THREE.PlaneGeometry(W+2.4,Lh+2.4),new THREE.MeshBasicMaterial({map:GLOW,color:o.neon,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));n.rotation.x=-PI/2;n.position.y=.06;g.add(n)}
 let bar=null;
 if(o.police){bx(W+.03,H*.5,Lh*.45,0,y0+H*.5,0,M({color:0xf2f2f2,roughness:.4}),0);
  bar=[M({color:0x300000,emissive:0xff0000,emissiveIntensity:0}),M({color:0x000030,emissive:0x2060ff,emissiveIntensity:0})];
  bx(.5,.12,.3,-.3,y0+H+c.ch+.12,c.co,bar[0],0);bx(.5,.12,.3,.3,y0+H+c.ch+.12,c.co,bar[1],0)}
 return{g,fw,sp,tl,bar}
}

function buildPlayer(){
 const st=carStats(),u=st.u,keep=pc?{x:pc.x,z:pc.z,h:pc.h,v:pc.v}:{x:212,z:246,h:PI/2,v:0};if(pc)S.remove(pc.m.g);
 const m=mk(st.c,u.paint,{rim:u.rim,spoiler:u.spoiler==1,neon:u.neonOn==1&&u.neon});
 for(const s of[-1,1]){const l=new THREE.SpotLight(0xfff0d0,1.6,60,.5,.5,1);l.position.set(s*.6,.8,st.c.len/2);l.target.position.set(s*.6,0,st.c.len/2+20);m.g.add(l,l.target)}
 S.add(m.g);pc={m,...keep};
}
function startDrive(){audio();AC&&AC.resume();ST='play';G={wanted:0,heat:0,bust:0,dist:0,acc:0,sp:0,jt:0};pol.forEach(p=>S.remove(p.m.g));pol=[];place()}
function menuMode(){ST='menu';$('#jail').classList.remove('on')}
function place(){pc.x=212;pc.z=246;pc.h=PI/2;pc.v=0;steer=0}

// ---------- world pieces ----------
function bpush(o){ // push object out of building blocks, true if hit
 o.x=cl(o.x,-8,SZ+8);o.z=cl(o.z,-8,SZ+8);
 if(o.x<=0||o.x>=SZ||o.z<=0||o.z>=SZ)return false;
 const lx=(o.x%BS+BS)%BS,lz=(o.z%BS+BS)%BS;if(!(lx>CB&&lx<BS-CB&&lz>CB&&lz<BS-CB))return false;
 const e=[lx-CB,BS-CB-lx,lz-CB,BS-CB-lz],m=Math.min(...e),i=e.indexOf(m);
 if(i==0)o.x-=m;else if(i==1)o.x+=m;else if(i==2)o.z-=m;else o.z+=m;return true;
}
function addTraffic(){
 const c=pick(CARS.slice(0,4)),m=mk(c,pick(COL)),ax=Math.random()<.5?0:1,k=1+(Math.random()*(N-1)|0),sg=Math.random()<.5?1:-1,t=rnd(0,SZ);
 S.add(m.g);const T={m,ax,sg,line:k*BS,v:0,sp:rnd(11,17),hit:0,kx:0,kz:0,li:-9,h:0};
 T.x=ax?k*BS-6*sg:t;T.z=ax?t:k*BS+6*sg;traf.push(T);
}
function obst(){return(ST=='play'?[pc]:[]).concat(traf,pol)}
function updT(T,dt){
 const dx=T.ax?0:T.sg,dz=T.ax?T.sg:0;
 if(T.hit>0){T.hit-=dt;T.x+=T.kx*dt;T.z+=T.kz*dt;T.kx*=.93;T.kz*=.93;T.v=0;T.h+=dt*2}
 else{
  let tv=T.sp;
  for(const o of obst()){if(o==T)continue;const ex=o.x-T.x,ez=o.z-T.z,al=ex*dx+ez*dz,la=Math.abs(-ex*dz+ez*dx);if(al>0&&al<11&&la<2.6){tv=0;break}}
  T.v+=(tv-T.v)*Math.min(1,dt*(tv?1.5:6));
  if(!T.ax){T.x+=T.sg*T.v*dt;T.z+=(T.line+6*T.sg-T.z)*Math.min(1,dt*3)}else{T.z+=T.sg*T.v*dt;T.x+=(T.line-6*T.sg-T.x)*Math.min(1,dt*3)}
  const a=T.ax?T.z:T.x,ii=Math.round(a/BS);
  if(Math.abs(a-ii*BS)<1.5&&T.li!=ii){T.li=ii;
   if(!(ii+T.sg>=0&&ii+T.sg<=N)||Math.random()<.4){T.ax=1-T.ax;T.line=ii*BS;const b=T.ax?T.z:T.x,bi=Math.round(b/BS);let s=Math.random()<.5?1:-1;if(bi+s<0||bi+s>N)s=-s;T.sg=s;T.li=bi}}
  T.h+=wrp(Math.atan2(T.ax?0:T.sg,T.ax?T.sg:0)-T.h)*Math.min(1,dt*5);
 }
 T.m.tl.emissiveIntensity=T.v<2?3:.8;
}
const PG=[new THREE.CylinderGeometry(.22,.2,.9,8),new THREE.SphereGeometry(.17,8,6),new THREE.BoxGeometry(.32,.5,.2)],legM=M({color:0x222831}),skins=['#e0b08c','#c68642','#8d5524','#f1c27d'];
function addPed(){
 const g=new THREE.Group();g.rotation.order='YXZ';
 const b=new THREE.Mesh(PG[0],M({color:pick(['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#fb8c00','#eeeeee','#37474f']),roughness:.8})),h=new THREE.Mesh(PG[1],M({color:pick(skins)})),l=new THREE.Mesh(PG[2],legM);
 b.position.y=1;h.position.y=1.6;l.position.y=.35;g.add(b,h,l);S.add(g);const P={g};initPed(P);peds.push(P);
}
function initPed(p){p.ax=Math.random()<.5?0:1;p.k=Math.random()*(N+1)|0;p.off=(Math.random()<.5?-1:1)*13.2;p.toff=p.off;p.t=rnd(10,SZ-10);p.tt=rnd(10,SZ-10);p.sp=rnd(1.3,2);p.dead=0;p.g.rotation.x=0;
 p.x=p.ax?p.k*BS+p.off:p.t;p.z=p.ax?p.t:p.k*BS+p.off;p.g.position.set(p.x,.3,p.z)}
function updPed(p,dt,tm){
 if(p.dead){p.life+=dt;p.vy-=14*dt;p.y=Math.max(.1,p.y+p.vy*dt);if(p.y<=.1){p.vy=0;p.vx*=.9;p.vz*=.9}p.x+=p.vx*dt;p.z+=p.vz*dt;
  p.g.position.set(p.x,p.y,p.z);p.g.rotation.x=Math.min(PI/2,p.g.rotation.x+dt*7);if(p.life>6)initPed(p);return}
 const dO=p.toff-p.off;
 if(Math.abs(dO)>.15)p.off+=Math.sign(dO)*p.sp*dt;
 else{const dT=p.tt-p.t;if(Math.abs(dT)<.5){if(Math.random()<.3)p.toff=-p.off;else p.tt=rnd(10,SZ-10)}else p.t+=Math.sign(dT)*p.sp*dt}
 const qx=p.ax?p.k*BS+p.off:p.t,qz=p.ax?p.t:p.k*BS+p.off,dx=qx-p.x,dz=qz-p.z;if(dx||dz)p.g.rotation.y=Math.atan2(dx,dz);
 p.x=qx;p.z=qz;p.g.position.set(p.x,.3+Math.abs(Math.sin(tm*8+p.sp*9))*.06,p.z);
}
function killPed(p,vx,vz){p.dead=1;p.life=0;p.vx=vx;p.vz=vz;p.vy=4+Math.hypot(vx,vz)*.12;p.y=.5}
const coinG=new THREE.CylinderGeometry(.6,.6,.12,16),coinM=M({color:0xffc400,metalness:1,roughness:.3,emissive:0x553300});
function addCoin(){const m=new THREE.Mesh(coinG,coinM);m.rotation.x=PI/2;const ax=Math.random()<.5,k=Math.random()*(N+1)|0,t=rnd(10,SZ-10),l=rnd(-6,6);
 const w=new THREE.Group();w.add(m);w.position.set(ax?t:k*BS+l,1.2,ax?k*BS+l:t);S.add(w);coins.push(w)}

// ---------- police + wanted ----------
function spawnPol(){
 const ic=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const d=Math.hypot(i*BS-pc.x,j*BS-pc.z);if(d>70&&d<220)ic.push([i*BS,j*BS])}
 if(!ic.length)return;const[x,z]=pick(ic),m=mk(CARS[1],'#15171c',{police:1});S.add(m.g);pol.push({m,x,z,h:Math.atan2(pc.x-x,pc.z-z),v:0,avo:0,side:1});
}
function crime(n){if(!G.wanted)say('WANTED!',1.5);G.wanted=cl(Math.max(G.wanted,1)+n,1,3);G.heat=Math.max(G.heat,40)}
function updPol(P,dt){
 let want=Math.atan2(pc.x-P.x,pc.z-P.z);if(P.avo>0){P.avo-=dt;want+=P.side*1.3}
 const dh=wrp(want-P.h);P.h+=cl(dh,-2.4*dt,2.4*dt);
 const tv=(40+G.wanted*7)*(Math.abs(dh)>1.2?.5:1);P.v+=(tv-P.v)*Math.min(1,dt*1.2);
 P.x+=Math.sin(P.h)*P.v*dt;P.z+=Math.cos(P.h)*P.v*dt;
 if(bpush(P)){P.v*=.6;if(P.avo<=0){P.avo=.9;P.side=Math.random()<.5?1:-1}}
 for(const o of pol)if(o!=P){const d=Math.hypot(o.x-P.x,o.z-P.z);if(d<3&&d>0){P.x+=(P.x-o.x)/d*.15;P.z+=(P.z-o.z)/d*.15}}
 const d=Math.hypot(pc.x-P.x,pc.z-P.z);
 if(d<2.8&&d>0){const nx=(pc.x-P.x)/d,nz=(pc.z-P.z)/d,o=2.8-d;pc.x+=nx*o*.6;pc.z+=nz*o*.6;P.x-=nx*o*.4;P.z-=nz*o*.4;pc.v*=.7;P.v*=.5;shake=.4;crash()}
}
function jail(){
 ST='jail';G.jt=6;const f=Math.min(SAVE.coins,150);SAVE.coins-=f;store();$('#jail').classList.add('on');$('#jmsg').textContent='Fine: '+f+' coins';
 pol.forEach(p=>S.remove(p.m.g));pol=[];G.wanted=G.heat=G.bust=0;
}

// ---------- player driving ----------
function drive(dt){
 const st=carStats(),up=keys.KeyW||keys.ArrowUp,dn=keys.KeyS||keys.ArrowDown,hb=keys.Space;
 if(!drag){const t=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);steer+=(t-steer)*Math.min(1,dt*(t?5:7))}
 let v=pc.v;
 if(up)v+=st.acc*(1-Math.max(0,v)/st.top)*dt*(v<0?2:1);
 if(dn){v-=(v>.5?38:st.acc*.6)*dt;v=Math.max(v,-st.top*.25)}
 if(!up&&!dn)v*=1-.4*dt;
 if(hb)v*=1-1.6*dt;
 pc.h-=steer*st.grip*cl(v/7,-1,1)*(1-Math.min(.9,Math.abs(v)/(st.top*1.7)))*dt*(hb?1.5:1);
 pc.x+=Math.sin(pc.h)*v*dt;pc.z+=Math.cos(pc.h)*v*dt;pc.v=v;
 pc.m.tl.emissiveIntensity=(dn&&v>.5)||hb?4:.8;
 if(bpush(pc)){if(Math.abs(pc.v)>8){shake=.7;crash()}pc.v*=1-4*dt}
 // pedestrians
 for(const p of peds)if(!p.dead&&Math.hypot(p.x-pc.x,p.z-pc.z)<1.7&&Math.abs(pc.v)>3){killPed(p,Math.sin(pc.h)*pc.v*.9,Math.cos(pc.h)*pc.v*.9);crime(1);shake=.5;crash()}
 // traffic
 for(const T of traf){const d=Math.hypot(T.x-pc.x,T.z-pc.z);if(d<2.7&&d>0){const nx=(pc.x-T.x)/d,nz=(pc.z-T.z)/d,o=2.7-d;pc.x+=nx*o*.6;pc.z+=nz*o*.6;T.x-=nx*o*.4;T.z-=nz*o*.4;
  if(T.hit<=0&&Math.abs(pc.v)>4){T.hit=1.5;T.kx=-nx*Math.abs(pc.v)*.7;T.kz=-nz*Math.abs(pc.v)*.7;crime(0);shake=.6;crash()}pc.v*=.6}}
 // coins
 for(const c of coins)if(Math.hypot(c.position.x-pc.x,c.position.z-pc.z)<3){SAVE.coins+=30;store();c.position.set(rnd(0,SZ),1.2,Math.round(rnd(0,N))*BS+rnd(-6,6))}
 // distance reward
 G.acc+=Math.abs(v)*dt;if(G.acc>=10){const n=G.acc/10|0;SAVE.coins+=n;G.acc-=n*10}
 // police logic
 if(G.wanted>0){
  if(pol.length<G.wanted+1&&(G.sp-=dt)<=0){spawnPol();G.sp=3}
  pol.forEach(p=>updPol(p,dt));
  const md=Math.min(...pol.map(p=>Math.hypot(p.x-pc.x,p.z-pc.z)),999);
  G.heat-=dt*(md>90?3:.4);
  if(md<5&&Math.abs(pc.v)<9)G.bust+=dt;else G.bust=Math.max(0,G.bust-dt*1.5);
  if(G.bust>2.2)return jail();
  if(G.heat<=0){G.wanted=0;pol.forEach(p=>S.remove(p.m.g));pol=[];SAVE.coins+=300;store();say('ESCAPED! +300',2.2)}
 }
}

// ---------- loop / camera / hud ----------
let bt;function say(s,sec=1.8){const b=$('#banner');b.textContent=s;b.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('on'),sec*1000)}
function camUpd(dt){
 const sp=Math.abs(pc.v),f=[Math.sin(pc.h),Math.cos(pc.h)],c=carStats().c;let fov=60;
 if(ST=='menu'||ST=='jail'){const a=performance.now()/4000;Cam.position.set(pc.x+Math.sin(a)*8,2.8,pc.z+Math.cos(a)*8);Cam.lookAt(pc.x,1,pc.z);fov=50}
 else if(camMode==0){Cam.position.lerp(new THREE.Vector3(pc.x-f[0]*9,3.8,pc.z-f[1]*9),Math.min(1,dt*6));Cam.lookAt(pc.x+f[0]*6,1.2,pc.z+f[1]*6);fov=62+(FX?sp*.35:0)}
 else if(camMode==1){Cam.position.set(pc.x+f[1]*.4+f[0]*.1,.38+c.h+c.ch*.7,pc.z-f[0]*.4+f[1]*.1);Cam.lookAt(pc.x+f[0]*20,1.1,pc.z+f[1]*20);fov=70+(FX?sp*.3:0)}
 else{Cam.position.lerp(new THREE.Vector3(pc.x-f[0]*14,16,pc.z-f[1]*14),Math.min(1,dt*4));Cam.lookAt(pc.x,0,pc.z);fov=55}
 if(FX&&ST=='play'){const k=shake+sp*.0015;Cam.position.x+=(Math.random()-.5)*k;Cam.position.y+=(Math.random()-.5)*k}
 shake=Math.max(0,shake-dt*3);Cam.fov+=(fov-Cam.fov)*.1;Cam.updateProjectionMatrix();
}
function hud(tm){
 const sp=Math.abs(pc.v);$('#kmh').textContent=Math.round(sp*3.6);$('#stars').textContent='★'.repeat(G.wanted)+'☆'.repeat(3-G.wanted);
 $$('.coins').forEach(e=>e.textContent='Coins: '+SAVE.coins);wheel.style.transform=`rotate(${steer*126}deg)`;
 $('#hud').classList.toggle('cock',camMode==1);$('#spd').style.opacity=FX?cl((sp-30)/50,0,.8):0;
 $('#hint').textContent=`Camera ${['Chase','Driver','High'][camMode]} [C] · 4D effects ${FX?'ON':'OFF'} [F]`;
 const x=$('#mm').getContext('2d'),s=160/(SZ+24),X=v=>(v+12)*s;x.drawImage(mmBase,0,0);
 x.fillStyle='#ffd400';coins.forEach(c=>x.fillRect(X(c.position.x)-1,X(c.position.z)-1,3,3));
 x.fillStyle=tm%.4<.2?'#ff3030':'#3070ff';pol.forEach(p=>x.fillRect(X(p.x)-3,X(p.z)-3,6,6));
 x.save();x.translate(X(pc.x),X(pc.z));x.rotate(-pc.h+PI);x.fillStyle='#fff';x.beginPath();x.moveTo(0,-6);x.lineTo(4,5);x.lineTo(-4,5);x.fill();x.restore();
}
function rain(dt){
 rainL.visible=FX;if(!FX)return;const p=rainP,c=Cam.position;
 for(let i=0;i<p.length;i+=6){let a=p[i],b=p[i+1]-55*dt,d=p[i+2];if(b<0)b+=40;if(a-c.x>40)a-=80;if(a-c.x<-40)a+=80;if(d-c.z>40)d-=80;if(d-c.z<-40)d+=80;
  p[i]=a;p[i+1]=b;p[i+2]=d;p[i+3]=a+.1;p[i+4]=b+.8;p[i+5]=d}
 rainL.geometry.attributes.position.needsUpdate=true;
}
function loop(ts){
 requestAnimationFrame(loop);const dt=Math.min((ts-last)/1000||0,.05);last=ts;const tm=ts/1000;
 if(ST=='play')drive(dt);
 else if(ST=='jail'){G.jt-=dt;$('#jt').textContent=Math.max(0,Math.ceil(G.jt));if(G.jt<=0){$('#jail').classList.remove('on');place();ST='play'}}
 traf.forEach(t=>updT(t,dt));peds.forEach(p=>updPed(p,dt,tm));coins.forEach(c=>c.rotation.y=tm*3);
 pol.forEach(p=>{const f=tm%.3<.15;p.m.bar[0].emissiveIntensity=f?4:.1;p.m.bar[1].emissiveIntensity=f?.1:4});
 // sync meshes
 const all=[pc].concat(traf,pol);
 all.forEach(o=>{const m=o.m;m.g.position.set(o.x,0,o.z);m.g.rotation.y=o.h;m.sp.forEach(s=>s.rotation.x+=(o.v||0)*dt/.38)});
 pc.m.fw.forEach(w=>w.rotation.y=-steer*.45);
 sun.target.position.set(pc.x,0,pc.z);sun.position.set(pc.x+70,60,pc.z-45);
 snd();camUpd(dt);SKY.position.copy(Cam.position);hud(tm);rain(dt);R.render(S,Cam);
}
function init(){
 R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.1;
 S=new THREE.Scene();S.fog=new THREE.Fog(0xf0a070,90,540);Cam=new THREE.PerspectiveCamera(60,1,.1,1500);
 SKY=sky();S.add(SKY);const pm=new THREE.PMREMGenerator(R),es=new THREE.Scene();es.add(sky());S.environment=pm.fromScene(es,0,.1,2000).texture;
 S.add(new THREE.HemisphereLight(0x8fa0e0,0x3a3340,.7));
 sun=new THREE.DirectionalLight(0xffb070,1.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-70;sc.right=sc.top=70;sc.near=1;sc.far=300;S.add(sun,sun.target);
 const gc=document.createElement('canvas');gc.width=gc.height=64;const gx=gc.getContext('2d'),gg=gx.createRadialGradient(32,32,2,32,32,32);gg.addColorStop(0,'#fff');gg.addColorStop(.6,'#fff6');gg.addColorStop(1,'#0000');gx.fillStyle=gg;gx.fillRect(0,0,64,64);GLOW=new THREE.CanvasTexture(gc);
 city();buildPlayer();for(let i=0;i<18;i++)addTraffic();for(let i=0;i<70;i++)addPed();for(let i=0;i<26;i++)addCoin();
 rainP=new Float32Array(900*6);for(let i=0;i<rainP.length;i+=6){rainP[i]=rnd(100,400);rainP[i+1]=rnd(0,40);rainP[i+2]=rnd(100,400)}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.BufferAttribute(rainP,3));rainL=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xbfd0ff,transparent:true,opacity:.35}));rainL.frustumCulled=false;S.add(rainL);
 const rs=()=>{R.setSize(innerWidth,innerHeight);Cam.aspect=innerWidth/innerHeight;Cam.updateProjectionMatrix()};rs();addEventListener('resize',rs);
 requestAnimationFrame(loop);
}
init();
show('title');
