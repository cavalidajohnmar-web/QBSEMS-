/* QBSEMS queue engine (from Enrollment Queue System prototype v2). Same code runs in the browser and in the Node backend. */
(function(root){
const OFF={R:{n:"Registrar",loc:"Window 1, Ground Floor"},N:{n:"Nurse",loc:"Clinic Room, Ground Floor"},M:{n:"MIS",loc:"Room 204, 2nd Floor"}};
const KEY="qbsems_queue_v3";
const fresh=()=>({t:[],c:0,seq:0,sv:{R:null,N:null,M:null},stat:{R:"open",N:"open",M:"open"},en:{R:true,N:true,M:true},done:[],last:null,log:[]});
const dis=(s,k)=>!!(s.en&&s.en[k]===false);                // disabled in Settings > Office Configuration
const up=(s,k)=>s.stat[k]!=="closed"&&!dis(s,k);               // online = open or on break
const find=(s,id)=>s.t.find(t=>t.id===id);
const wait=(s,o)=>s.t.filter(t=>t.o===o&&t.st==="waiting").sort((a,b)=>(b.pr-a.pr)||(a.seq-b.seq));
const lg=(s,m)=>{s.log.unshift({at:Date.now(),m});s.log.length=Math.min(s.log.length,25)};
const avg=(s,o)=>{const d=s.done.filter(x=>!o||x.o===o);return d.length?d.reduce((a,x)=>a+x.ms,0)/d.length:null};
const E={
issue(s,route,name,pr,course){route=[...new Set(route)].filter(k=>OFF[k]&&up(s,k));if(!route.length)return{err:"No selected office is online."};s.c++;
 const t={id:"S-"+String(s.c).padStart(3,"0"),o:route[0],route,step:0,vis:[],name:String(name||"").slice(0,80),course:String(course||"").slice(0,60),pr:!!pr,st:"waiting",seq:++s.seq,at:Date.now(),qat:Date.now()};
 s.t.push(t);lg(s,t.id+" issued → "+route.map(k=>OFF[k].n).join(" → "));return{t}},
call(s,o,id){if(!OFF[o])return"Unknown office";if(s.stat[o]!=="open")return OFF[o].n+" window is "+(s.stat[o]==="break"?"on break":"closed");if(s.sv[o])return"Finish the current ticket first";
 const t=id?find(s,id):wait(s,o)[0];if(!t||t.st!=="waiting"||t.o!==o)return"No one is waiting";t.st="serving";t.called=Date.now();s.sv[o]=t.id;s.last={id:t.id,o,at:Date.now()};lg(s,"Now serving "+t.id+" at "+OFF[o].n)},
recall(s,o){const t=find(s,s.sv[o]);if(!t)return"Nobody is being served";s.last={id:t.id,o,at:Date.now()}},
finish(s,o,how){const t=find(s,s.sv[o]);if(!t)return"Nobody is being served";t.st=how;s.sv[o]=null;
 if(how!=="done"){lg(s,t.id+" skipped at "+OFF[o].n);return t.id+" skipped"}
 s.done.push({o,id:t.id,ms:Date.now()-t.called,at:Date.now(),w:t.called-(t.qat||t.at)});t.vis.push(o);
 let n=t.step+1;while(n<t.route.length&&!up(s,t.route[n]))n++;      // skip offices that are offline
 let m;if(n<t.route.length){t.step=n;t.o=t.route[n];t.st="waiting";t.seq=++s.seq;t.qat=Date.now();m=t.id+" keeps its number → "+OFF[t.o].n}else{t.st="done";m=t.id+" finished all offices"}
 lg(s,m);return m},
transfer(s,o,to){const t=find(s,s.sv[o]);if(!t)return"Nobody is being served";if(!OFF[to]||to===o)return"Choose another office";if(!up(s,to))return OFF[to].n+" is offline";
 t.vis.push(o);t.route.splice(t.step+1,0,to);t.step++;t.o=to;t.st="waiting";t.seq=++s.seq;t.qat=Date.now();s.sv[o]=null;const m=t.id+" transferred → "+OFF[to].n;lg(s,m);return m},
setStat(s,o,v){if(!OFF[o]||!["open","break","closed"].includes(v))return"Invalid";s.stat[o]=v;lg(s,OFF[o].n+" is now "+(v==="closed"?"offline":v==="break"?"on break":"online"))},
setLoc(s,o,v){v=String(v||"").trim().slice(0,80);if(!OFF[o])return"Unknown office";if(!v)return"Location can't be empty";s.loc=s.loc||{};s.loc[o]=v;OFF[o].loc=v;lg(s,OFF[o].n+" location updated → "+v);return OFF[o].n+" location updated"},
setEn(s,o,v){if(!OFF[o])return"Unknown office";s.en=s.en||{R:true,N:true,M:true};if(s.en[o]===!!v)return;s.en[o]=!!v;lg(s,OFF[o].n+" office "+(v?"enabled":"disabled")+" in Settings");return OFF[o].n+" office "+(v?"enabled":"disabled")},
voidT(s,id){const t=find(s,id);if(t&&t.st==="waiting"){t.st="void";lg(s,id+" voided")}},
reset(s){const st=s.stat,lc=s.loc,en=s.en;Object.assign(s,fresh(),{stat:st,en:en||fresh().en});if(lc)s.loc=lc;lg(s,"Queue reset for a new day")}
};
function run(s,name,args){if(!E[name])return{err:"Unknown action"};const x=E[name](s,...(args||[]));return typeof x==="string"?{msg:x}:(x||{})}
if(typeof module!=="undefined"&&module.exports){module.exports={E,run,fresh,OFF};return}
let S=null,mode="local";
const sync=s=>{if(s&&s.loc)for(const k in s.loc)if(OFF[k])OFF[k].loc=s.loc[k];return s};
const ls=()=>{try{return JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){return fresh()}};
const fmt=ms=>ms==null?"no data yet":Math.floor(ms/60000)+" min "+String(Math.round(ms%60000/1000)).padStart(2,"0")+" s";
let ac=null;
const unlock=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==="suspended")ac.resume();try{speechSynthesis.getVoices()}catch(e){}}catch(e){}};
if(typeof window!=="undefined")["click","keydown","touchstart"].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
const beep=()=>{try{unlock();const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=880;g.gain.setValueAtTime(.25,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.6);o.start();o.stop(ac.currentTime+.6)}catch(e){}};
const say=x=>String(x).replace(/\bMIS\b/g,"M I S");   // spell the letters instead of reading "MIS" as a word
const announce=l=>{if(!l)return;beep();try{const O=OFF[l.o],u=new SpeechSynthesisUtterance(say("Number S "+Number(l.id.slice(2))+", please proceed to the "+O.n+", "+O.loc));u.rate=.9;u.volume=1;speechSynthesis.cancel();setTimeout(()=>speechSynthesis.speak(u),700)}catch(e){}};
const served=(s,o,n)=>s.done.filter(x=>x.o===o&&x.id).slice(-n).reverse().map(x=>x.id);
const Q={OFF,up,dis,find,wait,avg,fmt,unlock,beep,announce,served,mode:()=>mode,load:()=>S||ls(),
est:(s,o)=>(avg(s,o)||240000)/60000,
key(x){x=String(x||"");return/reg/i.test(x)?"R":/nurse/i.test(x)?"N":/mis/i.test(x)?"M":""},
esc:s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),
routeText:t=>t.route.map((k,i)=>(t.st==="done"||i<t.step?"✓ ":i===t.step?"▶ ":"")+OFF[k].n).join(" → "),
base:()=>/^https?:/.test(location.protocol)?location.origin:(localStorage.getItem("qbsems_base")||""),
phoneUrl:id=>Q.base()+"/Student%20Phone/Phone.html?t="+id,
async pull(){if(/^https?:/.test(location.protocol)){try{const r=await fetch("/api/queue/state",{cache:"no-store"});if(r.ok){S=sync((await r.json()).state);mode="api";return}}catch(e){}}mode="local";S=sync(ls())},
async act(name,...a){if(mode==="api"){try{const r=await fetch("/api/queue/"+name,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({args:a})});const j=await r.json();if(j.state)S=sync(j.state);return j}catch(e){mode="local"}}
 const s=ls(),x=run(s,name,a);localStorage.setItem(KEY,JSON.stringify(s));S=sync(s);return x},
sub(fn){const go=()=>Q.pull().then(fn).then(()=>{document.querySelectorAll("[data-upd]").forEach(e=>e.textContent=new Date().toLocaleTimeString())});go();setInterval(go,1500);addEventListener("storage",e=>{if(e.key===KEY)go()})}};
root.Q=Q;
})(typeof window!=="undefined"?window:globalThis);
