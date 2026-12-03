/* Waiting-room TV: live board with Now Serving, Next and waiting count per office, plus chime + spoken announcement on every call */
(function(){
const P={R:"reg",N:"nurse",M:"mis"},$=id=>document.getElementById(id),flash={};let seen=null;
// small styles for the sound button + flash animation
const sty=document.createElement("style");
sty.textContent="#soundBtn{position:fixed;bottom:16px;right:16px;z-index:9999;padding:12px 18px;border:0;border-radius:10px;background:#ffd84d;color:#111;font:600 16px sans-serif;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.3)}@keyframes tvfl{50%{transform:scale(1.08);text-shadow:0 0 18px #ffd84d}}";document.head.appendChild(sty);
const MSG=["Welcome to enrollment day","Please prepare your requirements","Priority lane available for PWD, seniors, and pregnant students"];document.addEventListener("DOMContentLoaded",()=>{const t=$("tickerText");if(t)t.textContent=MSG.join("   \u2726   ")});
// browsers only allow sound after one click on the page
function unlock(){Q.unlock();const b=$("soundBtn");if(b)b.remove()}
document.addEventListener("DOMContentLoaded",()=>{const b=document.createElement("button");b.id="soundBtn";b.textContent="\uD83D\uDD0A Click here to enable sound";b.onclick=unlock;document.body.appendChild(b)});
["click","keydown","touchstart"].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
function draw(){const s=Q.load();
for(const k in P){const p=P[k],w=Q.wait(s,k),st=s.stat[k],sv=$(p+"Serving");
if(sv){sv.textContent=Q.dis(s,k)?"CLOSED":st==="closed"?"OFFLINE":st==="break"?"ON BREAK":(s.sv[k]||"—");sv.style.color=flash[k]>Date.now()?"#ffd84d":"";sv.style.animation=flash[k]>Date.now()?"tvfl .6s ease-in-out 8":""}
if($(p+"Next"))$(p+"Next").textContent=w.slice(0,3).map(t=>t.id).join(" · ")||"—";
if($(p+"Loc"))$(p+"Loc").textContent=Q.OFF[k].loc;
if($(p+"Waiting"))$(p+"Waiting").textContent=w.length+" waiting";}
const l=s.last;if(seen===null)seen=l?l.at:0;else if(l&&l.at>seen){seen=l.at;flash[l.o]=Date.now()+6000;Q.announce(l)}
if($("dateTime"))$("dateTime").textContent=new Date().toLocaleString([],{dateStyle:"medium",timeStyle:"short"})}
Q.sub(draw);
})();
