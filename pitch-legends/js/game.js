// ---- GAME: 3D match engine (Three.js) ----
const L=45,W=28,GW=4.5,dirOf=t=>t?-1:1,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const HOME=[[-42,0],[-24,-11],[-24,11],[-6,0],[10,0]]; // GK, DF, DF, MF, FW (team 0 attacks +x)
const KM={sprint:['ShiftLeft','ShiftRight'],shoot:['Space','KeyJ'],slide:['KeyK'],drib:['KeyL'],pass:['KeyE','KeyI']};
const keys={},hold={},cur={},dn={},up={},prev={},J={x:0,z:0};
const held=a=>hold[a]||KM[a].some(c=>keys[c]);
addEventListener('keydown',e=>{keys[e.code]=1;if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=0);
$$('.ab').forEach(b=>{const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();hold[a]=1};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>hold[a]=0});
const jy=$('#joy'),kn=$('#knob');let jd=0;
function jm(e){const r=jy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),z=(e.clientY-r.top-r.height/2)/(r.height/2),m=Math.hypot(x,z)||1,k=Math.min(1,m);J.x=x/m*k;J.z=z/m*k;kn.style.transform=`translate(${J.x*40}px,${J.z*40}px)`}
jy.onpointerdown=e=>{jd=1;jy.setPointerCapture(e.pointerId);jm(e)};jy.onpointermove=e=>jd&&jm(e);
jy.onpointerup=jy.onpointercancel=()=>{jd=0;J.x=J.z=0;kn.style.transform=''};

let R,S,Cam,ball,bs,ring,G=null,ctl=null,P=[],last=0;
const pg=new THREE.Group(),bl={x:0,y:.35,z:0,vx:0,vy:0,vz:0};
const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),spd=p=>6+p.r*.045;

function init(){
 R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));
 R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
 R.outputEncoding=THREE.sRGBEncoding;
 S=new THREE.Scene();S.background=new THREE.Color(0x87b9df);S.fog=new THREE.Fog(0x87b9df,105,220);
 Cam=new THREE.PerspectiveCamera(50,1,.1,400);
 S.add(new THREE.HemisphereLight(0xeaf5ff,0x31582d,1.15));
 const dl=new THREE.DirectionalLight(0xfff4dc,1.45);dl.position.set(-38,70,32);dl.castShadow=true;
 dl.shadow.mapSize.set(2048,2048);dl.shadow.camera.left=-70;dl.shadow.camera.right=70;dl.shadow.camera.top=55;dl.shadow.camera.bottom=-55;
 dl.shadow.camera.near=.5;dl.shadow.camera.far=180;dl.shadow.bias=-.00018;S.add(dl);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(260,32,20),
  new THREE.MeshBasicMaterial({color:0x87b9df,side:THREE.BackSide,fog:false}));S.add(sky);
 // pitch texture
 const c=document.createElement('canvas');c.width=1000;c.height=660;const x=c.getContext('2d');
 for(let i=0;i<20;i++){
  x.fillStyle=i%2?'#238a43':'#2e9d4c';
  x.fillRect(i*50,0,50,660);
  for(let y=0;y<660;y+=7){
   const n=((i*19+y*13)%17)/255;
   x.fillStyle=`rgba(255,255,255,${n*.08})`;x.fillRect(i*50,y,50,2);
  }
 }
 x.strokeStyle='#fff';x.lineWidth=4;const X=u=>(u+50)*10,Z=u=>(u+33)*10;
 x.strokeRect(X(-L),Z(-W),L*20,W*20);x.beginPath();x.moveTo(X(0),Z(-W));x.lineTo(X(0),Z(W));x.stroke();
 x.beginPath();x.arc(X(0),Z(0),90,0,7);x.stroke();
 for(const s of[-1,1]){x.strokeRect(s>0?X(L-12):X(-L),Z(-13),120,260);x.strokeRect(s>0?X(L-4):X(-L),Z(-GW-3),40,(GW+3)*20)}
 const pt=new THREE.CanvasTexture(c);pt.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(100,66),new THREE.MeshStandardMaterial({map:pt,roughness:.78,metalness:.02}));pl.rotation.x=-Math.PI/2;pl.receiveShadow=true;S.add(pl);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0x174a28,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.position.y=-.05;gr.receiveShadow=true;S.add(gr);
 // goals, boards, stands
 const wm=new THREE.MeshBasicMaterial({color:0xffffff});
 const bx=(w,h,d,X,Y,Z,m=wm)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.position.set(X,Y,Z);S.add(q);return q};
 for(const s of[-1,1]){
  bx(.2,2.6,.2,s*L,1.3,-GW);bx(.2,2.6,.2,s*L,1.3,GW);bx(.2,.2,GW*2,s*L,2.6,0);
  const n=new THREE.Mesh(new THREE.BoxGeometry(2.5,2.6,GW*2),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.35}));n.position.set(s*(L+1.25),1.3,0);S.add(n);
  bx(110,1,.4,0,.5,s*(W+3.5),new THREE.MeshStandardMaterial({color:s>0?0x1e3a8a:0x7f1d1d,roughness:.7}));
  bx(110,9,6,0,4.5,s*(W+9),new THREE.MeshStandardMaterial({color:0x33465f,roughness:.9}));
  for(let i=-48;i<=48;i+=8){const ad=bx(7.2,.9,.08,i,.55,s*(W+3.25),new THREE.MeshStandardMaterial({color:i%16==0?0xfacc15:0x2563eb,roughness:.55,emissive:i%16==0?0x3d3200:0x07142d,emissiveIntensity:.12}))}
 }
 ball=new THREE.Mesh(new THREE.SphereGeometry(.35,32,20),new THREE.MeshStandardMaterial({color:0xfafafa,roughness:.42,metalness:.04}));ball.castShadow=true;S.add(ball);
 bs=new THREE.Mesh(new THREE.CircleGeometry(.35,12),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35}));bs.rotation.x=-Math.PI/2;S.add(bs);
 ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,24),new THREE.MeshBasicMaterial({color:0xffd400,side:2}));ring.rotation.x=-Math.PI/2;S.add(ring);
 S.add(pg);resize();addEventListener('resize',resize);requestAnimationFrame(loop);
}
function resize(){R.setSize(innerWidth,innerHeight);Cam.aspect=innerWidth/innerHeight;Cam.updateProjectionMatrix()}

function mk(t,i,kit,r){
 const g=new THREE.Group(),gk=i==0,k=gk?{c1:t?'#ff9800':'#7cfc00',c2:'#111',c3:'#111',pat:'plain'}:kit;g.rotation.order='YXZ';
 const M=(c,o)=>new THREE.MeshStandardMaterial(o||{color:c,roughness:.6,metalness:.02}),cy=(a,b,h,y,m,x=0)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,16),m);q.position.set(x,y,0);q.castShadow=true;q.receiveShadow=true;g.add(q)};
 const limb=(parent,top,bottom,len,mat)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,len,12),mat);q.position.y=-len/2;q.castShadow=true;q.receiveShadow=true;parent.add(q);return q};
 const tx=new THREE.CanvasTexture(kitTex(k));tx.wrapS=THREE.RepeatWrapping;
 const jersey=M(0,{map:tx}),shorts=M(k.c3),skin=M(['#e0b08c','#c68642','#8d5524','#f1c27d'][(i+t*2)%4]);
 cy(.42,.37,.9,1.55,jersey);cy(.38,.38,.4,.95,shorts);
 const legs=[],arms=[];
 for(const sx of[-.18,.18]){
  const hip=new THREE.Group();hip.position.set(sx,.79,0);g.add(hip);
  limb(hip,.135,.11,.4,shorts);
  const knee=new THREE.Group();knee.position.y=-.4;hip.add(knee);
  const joint=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);joint.castShadow=true;knee.add(joint);
  limb(knee,.095,.075,.34,shorts);
  const foot=new THREE.Mesh(new THREE.BoxGeometry(.22,.13,.38),M(0x111111,{roughness:.4,metalness:.08}));
  foot.position.set(0,-.34,.1);foot.castShadow=true;knee.add(foot);
  legs.push({hip,knee});
  const arm=new THREE.Group();arm.position.set(sx*2.35,1.84,0);g.add(arm);
  limb(arm,.115,.105,.36,jersey);
  const elbow=new THREE.Group();elbow.position.y=-.36;arm.add(elbow);
  const elbowJoint=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),skin);elbowJoint.castShadow=true;elbow.add(elbowJoint);
  limb(elbow,.08,.07,.31,skin);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);hand.position.y=-.34;hand.castShadow=true;elbow.add(hand);
  arms.push({arm,elbow});
 }
 const h=new THREE.Mesh(new THREE.SphereGeometry(.27,20,14),skin);h.position.y=2.2;h.castShadow=true;g.add(h);
 for(const sx of[-.18,.18]){const b=new THREE.Mesh(new THREE.BoxGeometry(.22,.14,.4),M(0x111111,{roughness:.35,metalness:.15}));b.position.set(sx,.07,.12);b.castShadow=true;g.add(b)}
 return{t,i,g,r,gk,limbs:{legs,arms},animTime:0,run:0,animX:null,animZ:null,x:0,z:0,fa:t?-1.57:1.57,stun:0,slide:0,scd:0,drib:0,dcd:0,ht:0,sv:[0,0],home:{x:HOME[i][0]*dirOf(t),z:HOME[i][1]}}
}

function clear(){while(pg.children.length)pg.remove(pg.children[0]);P=[]}
function startMatch(mode){
 clear();const mine=getClub(SAVE.sel),opts=CLUBS.filter(c=>c.id!=SAVE.sel),op=opts[Math.random()*opts.length|0];
 const rs=SAVE.owned.map(id=>allP(id).r).sort((a,b)=>b-a),mr=[2,3,4,1,0].map(j=>rs[j]);
 const lvl=52+Math.min(SAVE.wins,18)*1.7+(mode=='h2h'?5:0);
 for(const t of[0,1])for(let i=0;i<5;i++){const p=mk(t,i,t?op:mine,t?lvl+Math.random()*8-4:mr[i]);P.push(p);pg.add(p.g)}
 P.forEach(p=>{p.sx=p.t?5+p.i*2.6:-5-p.i*2.6;p.sz=(p.t?-1:1)*(W+12);p.x=p.sx;p.z=p.sz});
 const T=mode=='attack'?90:120;
 G={mode,mine,op,score:[0,0],tot:T,time:T,st:'intro',it:0,hold:null,nk:null,nkT:0,pcd:0,sw:0,stam:100,ch:0,rt:0,gt:0,conc:0,skip:0};
 $$('.scr').forEach(s=>s.classList.remove('on'));$('#hud').classList.add('on');say(mine.n+' vs '+op.n,5);
}
function kickoff(t){
 P.forEach(p=>{p.x=p.home.x;p.z=p.home.z;p.stun=p.slide=p.drib=0;p.fa=p.t?-1.57:1.57});
 const f=P.find(p=>p.t==t&&p.i==4);f.x=-dirOf(t)*1.5;f.z=0;G.hold=f;G.pcd=.3;bl.vx=bl.vy=bl.vz=0;if(t==0)ctl=f;G.st='play';say('KICK OFF!',1.2)}

let bt;function say(s,sec=1.8){const b=$('#banner');b.textContent=s;b.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>b.classList.remove('on'),sec*1000)}

function loop(ts){
 requestAnimationFrame(loop);const dt=Math.min((ts-last)/1000||0,.05);last=ts;
 for(const a in KM){const n=!!held(a);cur[a]=n;dn[a]=n&&!prev[a];up[a]=!n&&prev[a];prev[a]=n}
 if(G){const s=G.st;if(s=='intro')intro(dt);else if(s=='play')play(dt);else if(s=='goal'){G.gt-=dt;if(G.gt<0)kickoff(G.conc)}}
 if(G)cam(dt);else{bl.x=bl.z=0;bl.y=.35;Cam.position.set(Math.sin(ts/7000)*55,22,Math.cos(ts/7000)*55);Cam.lookAt(0,0,0)}
 sync(dt);R.render(S,Cam)
}
function sync(dt){
 P.forEach(p=>{
  const speed=p.animX===null?0:Math.hypot(p.x-p.animX,p.z-p.animZ)/Math.max(dt,.001);
  p.animX=p.x;p.animZ=p.z;
  p.run+=(cl((speed-1)/3.5,0,1)-p.run)*Math.min(1,dt*9);
  p.animTime+=dt*(7+Math.min(speed,10)*.9);
  const swing=Math.sin(p.animTime)*.72*p.run;
  p.limbs.legs.forEach((leg,j)=>{
   const phase=j?Math.PI:0;
   leg.hip.rotation.x=Math.sin(p.animTime+phase)*.72*p.run;
   leg.knee.rotation.x=Math.max(0,Math.sin(p.animTime+phase+1))* .7*p.run;
  });
  p.limbs.arms.forEach((arm,j)=>{
   const phase=j?Math.PI:0;
   arm.arm.rotation.x=-Math.sin(p.animTime+phase)*.62*p.run;
   arm.elbow.rotation.x=-.18-Math.max(0,Math.sin(p.animTime+phase))* .35*p.run;
  });
  p.g.position.set(p.x,Math.abs(swing)*.035,p.z);p.g.rotation.y=p.fa;p.g.rotation.x+=((p.stun>0?-1.45:0)-p.g.rotation.x)*.2;p.g.rotation.z=p.drib>0?Math.sin(p.drib*30)*.3:0
 });
 ball.position.set(bl.x,bl.y,bl.z);bs.position.set(bl.x,.03,bl.z);bs.scale.setScalar(Math.max(.4,1-bl.y*.2));
 ring.visible=!!(G&&G.st=='play'&&ctl);if(ring.visible)ring.position.set(ctl.x,.06,ctl.z);
}
function cam(dt){
 if(G.st=='intro'){const k=Math.min(G.it/5.5,1),e=k*k*(3-2*k);Cam.position.set(-30+e*30,7+e*20,50-e*14);Cam.lookAt(0,1,(1-e)*20)}
 else{const tx=cl(bl.x*.85,-L+14,L-14);Cam.position.lerp(new THREE.Vector3(tx,24,36),Math.min(dt*4,1));Cam.lookAt(Cam.position.x,0,3)}
}
function intro(dt){
 G.it+=dt;const k=Math.min(G.it/5.5,1),e=k*k*(3-2*k);
 P.forEach(p=>{const ox=p.x,oz=p.z;p.x=p.sx+(p.home.x-p.sx)*e;p.z=p.sz+(p.home.z-p.sz)*e;p.fa=k<1?(Math.atan2(p.x-ox,p.z-oz)||p.fa):(p.t?-1.57:1.57)});
 bl.x=bl.z=0;bl.y=.35;if(G.it>6.2||G.skip)kickoff(0);
}

function near(t){return P.filter(p=>p.t==t&&p.i&&!p.stun).sort((a,b)=>D(a,bl)-D(b,bl))[0]}
function nearRank(p){return P.filter(q=>q.t==p.t&&q.i&&q!=p&&D(q,bl)<D(p,bl)).length}
function kick(p,dx,dz,pw,ly){G.hold=null;G.nk=p;G.nkT=.4;G.pcd=.15;bl.vx=dx*pw;bl.vz=dz*pw;bl.vy=ly;bl.x=p.x+dx*.9;bl.z=p.z+dz*.9}
function shoot(p,ch){
 const d=dirOf(p.t),fx=Math.sin(p.fa),fz=Math.cos(p.fa),tz=cl(p.z*.3+(Math.random()-.5)*6,-3.7,3.7),gx=d*L-p.x,gz=tz-p.z,gl=Math.hypot(gx,gz)||1;
 let dx=fx,dz=fz;if((fx*gx+fz*gz)/gl>.6){dx=fx*.45+gx/gl*.55;dz=fz*.45+gz/gl*.55;const n=Math.hypot(dx,dz);dx/=n;dz/=n}
 kick(p,dx,dz,15+ch*15+p.r*.1,1.2+ch*3.3);
}
function pass(p,ix,iz,mv){
 const fx=mv?ix:Math.sin(p.fa),fz=mv?iz:Math.cos(p.fa);let best=null,bsc=-9;
 P.forEach(q=>{if(q.t!=p.t||q==p||q.stun)return;const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1,s=(dx*fx+dz*fz)/d*2-d/40;if(s>bsc){bsc=s;best=q}});
 if(!best)return;const dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;
 kick(p,dx/d,dz/d,cl(d*1.6+7,10,26),.4);if(p.t==0){ctl=best;G.sw=.6}
}
function steal(s,h){G.hold=s;h.stun=.7;h.drib=0;G.pcd=.2}
function bound(p){p.x=cl(p.x,-L-3,L+3);p.z=cl(p.z,-W-3,W+3)}

function user(dt){
 const p=ctl;if(!p)return;
 let ix=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+J.x,iz=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+J.z;
 const m=Math.hypot(ix,iz);if(m>1){ix/=m;iz/=m}
 const mv=m>.15,spr=cur.sprint&&mv&&G.stam>0&&!p.stun;G.stam=cl(G.stam+(spr?-28:12)*dt,0,100);
 if(dn.slide&&p.scd<=0&&G.hold!=p&&!p.stun){p.slide=.6;p.scd=1.4;p.sv=[Math.sin(p.fa)*13,Math.cos(p.fa)*13]}
 if(dn.drib&&p.dcd<=0&&!p.stun){p.drib=.6;p.dcd=.9}
 if(p.stun>0){}
 else if(p.slide>0){const f=p.slide/.6+.3;p.x+=p.sv[0]*dt*f;p.z+=p.sv[1]*dt*f}
 else if(mv){const s=spd(p)*(spr?1.35:1)*(p.drib>0?1.2:1);p.x+=ix*s*dt;p.z+=iz*s*dt;p.fa=Math.atan2(ix,iz)}
 if(cur.shoot&&G.hold==p)G.ch=Math.min(G.ch+dt*1.5,1);
 if(up.shoot){if(G.hold==p||(D(p,bl)<1.6&&bl.y<1.2))shoot(p,G.ch);G.ch=0}
 if(dn.pass&&G.hold==p)pass(p,ix,iz,mv);
 bound(p);
}

function ai(p,dt){
 if(p.stun>0)return;const h=G.hold,d=dirOf(p.t),mine=h&&h.t==p.t,sp=spd(p)*(p.t?.93:.97);
 if(p.slide>0){const f=p.slide/.6+.3;p.x+=p.sv[0]*dt*f;p.z+=p.sv[1]*dt*f;return}
 let tx,tz;
 if(p.gk){
  if(h==p){p.ht+=dt;if(p.ht>.9)kick(p,d,(Math.random()-.5)*.6,20,4)}
  tx=p.home.x;tz=cl(bl.z*.7,-GW+.6,GW-.6);
 }else if(h==p){
  tx=d*L;tz=p.z;const o=P.find(q=>q.t!=p.t&&!q.stun&&!q.gk&&(q.x-p.x)*d>0&&Math.abs(q.x-p.x)<5&&Math.abs(q.z-p.z)<3);if(o)tz=p.z+(p.z>o.z?6:-6);
  if(G.mode!='attack'&&Math.abs(d*L-p.x)<22&&Math.random()<dt*1.3){p.fa=Math.atan2(d*L-p.x,-p.z);shoot(p,.3+Math.random()*.4);return}
  if(P.some(q=>q.t!=p.t&&!q.stun&&D(q,p)<3)&&Math.random()<dt*.8){pass(p,0,0,false);return}
 }else if(!mine&&nearRank(p)<2){
  const tg=h||bl;tx=tg.x;tz=tg.z;
  if(h&&D(p,h)<3.8&&p.scd<=0&&Math.random()<dt*(G.mode=='attack'?3:2)){const m=D(p,h)||1;p.slide=.6;p.scd=1.6;p.sv=[(h.x-p.x)/m*13,(h.z-p.z)/m*13];p.fa=Math.atan2(p.sv[0],p.sv[1])}
 }else{tx=p.home.x+bl.x*.5+(mine?d*9:0);tz=p.home.z+bl.z*.3}
 const dx=tx-p.x,dz=tz-p.z,m=Math.hypot(dx,dz);
 if(m>.4){p.x+=dx/m*sp*dt;p.z+=dz/m*sp*dt;p.fa=Math.atan2(dx,dz)}bound(p);
}

function slides(dt){
 const h=G.hold;if(!h)return;
 P.forEach(s=>{
  if(s.t==h.t||s.stun)return;const d=D(s,h);
  if(s.slide>0&&d<3.2&&h.drib>0){s.slide=0;s.stun=1.6;if(h.t==0)say('ANKLE BREAK!',1.6)}
  else if(s.slide>0&&d<1.5&&h.drib<=0)steal(s,h);
  else if(d<1.05&&s.slide<=0&&h.drib<=0&&Math.random()<dt*1.6)steal(s,h);
 });
}
function goal(t){
 G.score[t]++;G.st='goal';G.gt=2.6;G.conc=1-t;G.hold=null;bl.x=(t?-1:1)*(L+.5);bl.y=.35;bl.vx=bl.vy=bl.vz=0;
 say('GOAL! '+(t?G.op.n:G.mine.n),2.4);
}

function play(dt){
 G.time-=dt;if(G.time<=0)return end();
 P.forEach(p=>{p.stun=Math.max(0,p.stun-dt);p.slide=Math.max(0,p.slide-dt);p.drib=Math.max(0,p.drib-dt);p.scd-=dt;p.dcd-=dt});
 G.nkT-=dt;G.pcd-=dt;
 const h=G.hold;
 if(h&&h.t==0)ctl=h;else if(!ctl||(G.sw-=dt)<=0){G.sw=.25;ctl=near(0)||ctl}
 user(dt);P.forEach(p=>{if(p!=ctl)ai(p,dt)});slides(dt);
 if(G.hold){const o=G.hold,w=o.drib>0?.6:.9;bl.x=o.x+Math.sin(o.fa)*w;bl.z=o.z+Math.cos(o.fa)*w;bl.y=.35;bl.vx=bl.vy=bl.vz=0}
 else{
  bl.x+=bl.vx*dt;bl.y+=bl.vy*dt;bl.z+=bl.vz*dt;bl.vy-=18*dt;
  if(bl.y<.35){bl.y=.35;bl.vy=bl.vy<-2?-bl.vy*.5:0}
  if(bl.y<.4){const f=Math.max(0,1-1.2*dt);bl.vx*=f;bl.vz*=f}
  if(Math.abs(bl.z)>W+1.5){bl.z=Math.sign(bl.z)*(W+1.5);bl.vz*=-.5}
  if(Math.abs(bl.x)>L){if(Math.abs(bl.z)<GW&&bl.y<2.6)return goal(bl.x>0?0:1);bl.x=Math.sign(bl.x)*L;bl.vx*=-.4}
  let best=null,bd=9;
  P.forEach(p=>{
   if(p.stun>0||p.slide>0||G.pcd>0||(p==G.nk&&G.nkT>0))return;
   const d=D(p,bl);if(p.gk?(bl.y<2.6&&d<1.9):(bl.y<1.3&&d<1.15)){if(d<bd){best=p;bd=d}}});
  if(best){
   const sp=Math.hypot(bl.vx,bl.vz);
   if(best.gk&&sp>10&&Math.random()>.35+best.r/300){bl.vx*=-.4;bl.vz+=(Math.random()-.5)*10;bl.vy=3;G.nk=best;G.nkT=.5}
   else{G.hold=best;best.ht=0}
  }
 }
 if(G.mode=='attack'){ // rival never keeps the ball in VS Attack
  if(G.hold&&G.hold.t==1){G.rt+=dt;if(G.rt>.9){const q=P[3];G.hold=q;ctl=q;q.x=-8;q.z=0;G.rt=0}}else G.rt=0}
 const mn=Math.floor((1-G.time/G.tot)*90);
 $('#sc').textContent=`${G.mine.n} ${G.score[0]} - ${G.score[1]} ${G.op.n}  ${mn}'`;
 $('#stam i').style.width=G.stam+'%';$('#chg i').style.width=G.ch*100+'%';
}
function end(){
 const[a,b]=G.score,w=a>b?1:a==b?0:-1,g=(w>0?300:w==0?100:40)+a*80;
 SAVE.coins+=g;if(w>0)SAVE.wins++;store();
 $('#rTitle').textContent=w>0?'VICTORY!':w==0?'DRAW':'DEFEAT';$('#rScore').textContent=`${G.mine.n} ${a} - ${b} ${G.op.n}`;$('#rCoins').textContent=`+${g} coins earned`;
 G=null;ctl=null;clear();show('result');
}
$('#menu').onclick=()=>{G=null;ctl=null;clear();show('title')};
$('#skip').onclick=()=>{if(G)G.skip=1};
init();
