// ---- UI: title, shop, garage ----
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function show(id){
 $$('.scr').forEach(s=>s.classList.toggle('on',s.id==id));$('#hud').classList.toggle('on',id=='hud');
 $$('.coins').forEach(e=>e.textContent='Coins: '+SAVE.coins);
 if(id=='shop')drawShop();if(id=='garage')drawGarage();
 if(id=='hud')startDrive();else menuMode();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)show(b.dataset.go)});

function drawShop(){
 const l=$('#shopList');l.innerHTML='';
 CARS.forEach(c=>{
  const own=SAVE.owned.includes(c.id),d=document.createElement('div');d.className='card'+(SAVE.sel==c.id?' sel':'');
  const bar=v=>`<div class="bar"><i style="width:${v}%"></i></div>`;
  d.innerHTML=`<h3>${c.n}</h3>${bar(c.top/90*100)}${bar(c.acc/33*100)}${bar(c.grip/2.9*100)}<p>Speed · Accel · Handling</p><p>${c.p?c.p+' coins':'Free'}</p>`;
  const b=document.createElement('button');
  if(own){b.textContent=SAVE.sel==c.id?'Selected':'Select';b.disabled=SAVE.sel==c.id;b.onclick=()=>{SAVE.sel=c.id;store();buildPlayer();drawShop()}}
  else{b.textContent='Buy';b.disabled=SAVE.coins<c.p;b.onclick=()=>{SAVE.coins-=c.p;SAVE.owned.push(c.id);SAVE.sel=c.id;store();buildPlayer();show('shop')}}
  d.appendChild(b);l.appendChild(d)});
}

function drawGarage(){
 const u=custOf(SAVE.sel),g=$('#gbox');g.innerHTML='';
 const row=(t,el)=>{const d=document.createElement('label');d.append(t,el);g.appendChild(d)};
 const color=k=>{const i=document.createElement('input');i.type='color';i.value=u[k];i.oninput=()=>{u[k]=i.value;store();buildPlayer()};return i};
 const spend=(cost,fn)=>{if(SAVE.coins<cost)return;SAVE.coins-=cost;fn();store();buildPlayer();show('garage')};
 const btn=(t,fn,dis)=>{const b=document.createElement('button');b.textContent=t;b.disabled=!!dis;b.onclick=fn;return b};
 const chips=document.createElement('div');
 SAVE.owned.forEach(id=>{const b=btn(CARS.find(c=>c.id==id).n,()=>{SAVE.sel=id;store();buildPlayer();drawGarage()});b.className=id==SAVE.sel?'sel':'';chips.appendChild(b)});g.appendChild(chips);
 row('Paint',color('paint'));
 const sw=document.createElement('div');COL.forEach(c=>{const b=btn('',()=>{u.paint=c;store();buildPlayer();drawGarage()});b.style.cssText=`background:${c};width:28px;height:28px;padding:0`;sw.appendChild(b)});g.appendChild(sw);
 row('Rims',color('rim'));
 row('Neon underglow',u.neonOn?btn(u.neonOn==1?'Turn off':'Turn on',()=>{u.neonOn=u.neonOn==1?2:1;store();buildPlayer();drawGarage()}):btn('Buy '+PRICE.neon,()=>spend(PRICE.neon,()=>u.neonOn=1),SAVE.coins<PRICE.neon));
 if(u.neonOn)row('Neon colour',color('neon'));
 row('Spoiler',u.spoiler?btn(u.spoiler==1?'Remove':'Fit',()=>{u.spoiler=u.spoiler==1?2:1;store();buildPlayer();drawGarage()}):btn('Buy '+PRICE.spoiler,()=>spend(PRICE.spoiler,()=>u.spoiler=1),SAVE.coins<PRICE.spoiler));
 [['eng','Engine'],['tire','Tyres']].forEach(([k,n])=>{const c=PRICE[k]*(u[k]+1);row(`${n} level ${u[k]}/3`,u[k]>=3?btn('Maxed',0,1):btn('Upgrade '+c,()=>spend(c,()=>u[k]++),SAVE.coins<c))});
}
