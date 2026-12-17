// ---- UI: menus, shop, dressing room ----
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
function show(id){
 $$('.scr').forEach(s=>s.classList.toggle('on',s.id==id));$('#hud').classList.remove('on');
 $$('.coins').forEach(e=>e.textContent='Coins: '+SAVE.coins);
 if(id=='clubs')drawClubs();if(id=='shop')drawShop();if(id=='dress')drawDress();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(b)show(b.dataset.go);
 const m=e.target.closest('[data-mode]');if(m)startMatch(m.dataset.mode);
});

function drawClubs(){
 const l=$('#clubList');l.innerHTML='';
 CLUBS.concat([{id:'mine'}]).forEach(c=>{
  c=getClub(c.id);const d=document.createElement('div');d.className='card'+(SAVE.sel==c.id?' sel':'');
  d.appendChild(kitTex(c,160,80));const h=document.createElement('h3');h.textContent=c.n;d.appendChild(h);
  d.onclick=()=>{SAVE.sel=c.id;store();show('modes')};l.appendChild(d)});
}

function drawShop(){
 const rs=SAVE.owned.map(id=>allP(id)).sort((a,b)=>b.r-a.r).slice(0,5);
 $('#squad').textContent='Starting five (best rated play automatically): '+rs.map(p=>p.n+' '+p.r).join(', ');
 const l=$('#shopList');l.innerHTML='';
 SHOP.forEach(p=>{
  const own=SAVE.owned.includes(p.id),d=document.createElement('div');d.className='card';
  d.innerHTML=`<h3>${p.n}</h3><p>Rating ${p.r}</p><p>${p.p} coins</p>`;
  const b=document.createElement('button');b.textContent=own?'Owned':'Buy';b.disabled=own||SAVE.coins<p.p;
  b.onclick=()=>{SAVE.coins-=p.p;SAVE.owned.push(p.id);store();show('shop')};
  d.appendChild(b);l.appendChild(d)});
}

function drawDress(){
 const c=SAVE.club,k=c.kits[c.a];
 $('#cname').value=c.n;['c1','c2','c3'].forEach(f=>$('#'+f).value=k[f]);$('#pat').value=k.pat;
 $$('.ktab').forEach((b,i)=>b.classList.toggle('sel',i==c.a));
 const x=$('#prev').getContext('2d');x.clearRect(0,0,200,170);
 x.drawImage(kitTex(k,160,90),20,6);
 x.fillStyle=k.c3;x.fillRect(40,100,120,38);
 x.fillStyle=k.c1;x.fillRect(48,138,40,28);x.fillRect(112,138,40,28);
}
$$('.ktab').forEach(b=>b.onclick=()=>{SAVE.club.a=+b.dataset.k;store();drawDress()});
$('#cname').oninput=e=>{SAVE.club.n=e.target.value||'My Club';store()};
['c1','c2','c3','pat'].forEach(f=>$('#'+f).oninput=e=>{const c=SAVE.club;c.kits[c.a][f]=e.target.value;store();drawDress()});
show('title');
