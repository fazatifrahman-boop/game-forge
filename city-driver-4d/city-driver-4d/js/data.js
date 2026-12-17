// ---- DATA: cars, colours, save game ----
// top = top speed (m/s), acc = acceleration, grip = steering, len/wid/h = body size, cl/ch/co = cabin length/height/offset
const CARS=[
 {id:'hatch',n:'City Hatch',p:0,top:36,acc:14,grip:2.3,len:3.9,wid:1.75,h:.5,cl:1.9,ch:.52,co:-.25},
 {id:'sedan',n:'Metro Sedan',p:1200,top:44,acc:16,grip:2.3,len:4.6,wid:1.85,h:.55,cl:2.3,ch:.5,co:-.3},
 {id:'coupe',n:'Apex Coupe',p:3000,top:52,acc:19,grip:2.5,len:4.4,wid:1.9,h:.5,cl:1.8,ch:.45,co:-.4},
 {id:'muscle',n:'Thunder V8',p:5500,top:58,acc:22,grip:2.1,len:4.9,wid:2,h:.6,cl:2,ch:.5,co:-.5},
 {id:'super',n:'Vortex GT',p:10000,top:72,acc:27,grip:2.6,len:4.5,wid:2.05,h:.42,cl:1.7,ch:.4,co:-.2},
 {id:'hyper',n:'Phantom X',p:20000,top:88,acc:32,grip:2.8,len:4.7,wid:2.1,h:.38,cl:1.6,ch:.36,co:-.1}];
const COL=['#c62828','#1565c0','#f9a825','#2e7d32','#6a1b9a','#ef6c00','#eceff1','#212121'];
const PRICE={spoiler:300,neon:400,eng:400,tire:350}; // engine/tire cost = price * (level+1), max level 3

let SAVE={coins:500,owned:['hatch'],sel:'hatch',cust:{}};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem('cd4_save')))}catch(e){}
const store=()=>{try{localStorage.setItem('cd4_save',JSON.stringify(SAVE))}catch(e){}};
// per-car customisation: spoiler/neonOn 0 = not bought, 1 = on, 2 = off
const custOf=id=>SAVE.cust[id]||(SAVE.cust[id]={paint:'#c62828',rim:'#cfd8dc',neon:'#00e5ff',neonOn:0,spoiler:0,eng:0,tire:0});
const carStats=()=>{const c=CARS.find(c=>c.id==SAVE.sel),u=custOf(c.id);return{c,u,top:c.top*(1+.07*u.eng),acc:c.acc*(1+.06*u.eng),grip:c.grip*(1+.07*u.tire)}};
