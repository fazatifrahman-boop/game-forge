// ---- DATA: clubs, players, save game ----
const KIT=(c1,c2,c3,pat)=>({c1,c2,c3,pat});
const CLUBS=[
 {id:'lions',n:'Red Lions',...KIT('#d32f2f','#ffffff','#111111','stripes')},
 {id:'sharks',n:'Blue Sharks',...KIT('#1e66f5','#ffffff','#0b1f4d','hoops')},
 {id:'eagles',n:'Golden Eagles',...KIT('#f5c400','#111111','#111111','plain')},
 {id:'vipers',n:'Green Vipers',...KIT('#1b9c4a','#ffffff','#ffffff','half')},
 {id:'panthers',n:'Black Panthers',...KIT('#1a1a1a','#e91e63','#1a1a1a','stripes')},
 {id:'kings',n:'Purple Kings',...KIT('#7b2fbf','#ffd54f','#4a148c','hoops')}];
// stock players you start with (r = rating)
const STOCK=[{id:'s1',n:'Tom Baker',r:58},{id:'s2',n:'Jin Park',r:60},{id:'s3',n:'Ali Hasan',r:61},{id:'s4',n:'Marco Vidal',r:59},{id:'s5',n:'Ravi Das',r:62}];
// shop players (p = price in coins) - add more here
const SHOP=[
 {id:'p1',n:'Leo Marquez',r:92,p:6000},{id:'p2',n:'K. Mbaye',r:90,p:5000},{id:'p3',n:'Erik Hansen',r:87,p:3500},
 {id:'p4',n:'Diego Alves',r:84,p:2500},{id:'p5',n:'Yuki Tanaka',r:81,p:1800},{id:'p6',n:'Sam Carter',r:78,p:1200},
 {id:'p7',n:'Omar Nasser',r:75,p:800},{id:'p8',n:'Luca Ferri',r:72,p:550},{id:'p9',n:'Noah Brown',r:69,p:350},{id:'p10',n:'Ivan Petrov',r:66,p:200}];
const allP=id=>STOCK.concat(SHOP).find(p=>p.id==id);

let SAVE={coins:300,owned:STOCK.map(p=>p.id),wins:0,sel:'lions',
 club:{n:'My Club',a:0,kits:[KIT('#ff6a00','#111111','#111111','hoops'),KIT('#ffffff','#1e66f5','#1e66f5','stripes'),KIT('#111111','#ffd400','#111111','half')]}};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem('pl_save')))}catch(e){}
const store=()=>{try{localStorage.setItem('pl_save',JSON.stringify(SAVE))}catch(e){}};

function getClub(id){if(id=='mine'){const c=SAVE.club;return{id:'mine',n:c.n,...c.kits[c.a]}}return CLUBS.find(c=>c.id==id)}

// draws a shirt pattern; used for 3D player shirts and menu previews
function kitTex(k,w=128,h=64){
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.fillStyle=k.c1;x.fillRect(0,0,w,h);x.fillStyle=k.c2;
 if(k.pat=='stripes')for(let i=1;i<8;i+=2)x.fillRect(i*w/8,0,w/8,h);
 if(k.pat=='hoops')for(let i=1;i<6;i+=2)x.fillRect(0,i*h/6,w,h/6);
 if(k.pat=='half')x.fillRect(w/2,0,w/2,h);
 return c}
