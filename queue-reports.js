/* Reports: real numbers for Today / This Week / This Month / Custom. No students yet = 0 everywhere. */
(function(){
const $=id=>document.getElementById(id),T=(id,v)=>{const e=$(id);if(e)e.textContent=v};
let f="today",custom=null;
const sod=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x},eod=d=>{const x=new Date(d);x.setHours(23,59,59,999);return x};
const L=d=>d.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}),S=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
function range(){const n=new Date();
if(f==="week"){const a=sod(n);a.setDate(a.getDate()-((a.getDay()+6)%7));const b=eod(a);b.setDate(b.getDate()+6);return{a,b,label:S(a)+" – "+L(b),word:"this week"}}
if(f==="month")return{a:new Date(n.getFullYear(),n.getMonth(),1),b:eod(new Date(n.getFullYear(),n.getMonth()+1,0)),label:n.toLocaleDateString("en-US",{month:"long",year:"numeric"}),word:"this month"};
if(f==="custom"){const c=custom||{a:sod(n),b:eod(n)};return{a:c.a,b:c.b,label:c.a.toDateString()===c.b.toDateString()?L(c.a):L(c.a)+" – "+L(c.b),word:"in the selected dates"}}
return{a:sod(n),b:eod(n),label:L(n),word:"today"}}
function stats(s,r){const t=s.t.filter(x=>x.at>=r.a&&x.at<=r.b),n=t.length,done=t.filter(x=>x.st==="done").length,srv=t.filter(x=>x.st==="serving").length,wt=t.filter(x=>x.st==="waiting").length;
const d=(s.done||[]).filter(x=>x.at>=r.a&&x.at<=r.b&&x.w!=null),w=d.length?d.reduce((a,x)=>a+x.w,0)/d.length:0;
const c={R:0,N:0,M:0};t.forEach(x=>x.route.forEach(k=>c[k]++));return{n,done,srv,wt,w,c}}
const wf=ms=>ms<=0?"0 min":ms<60000?Math.round(ms/1000)+" s":Math.floor(ms/60000)+" min"+(Math.round(ms%60000/1000)?" "+Math.round(ms%60000/1000)+" s":"");
function draw(){const s=Q.load(),r=range(),x=stats(s,r),pct=x.n?Math.round(x.done/x.n*1000)/10:0;
T("selectedDateText",r.label);
T("statTotalQueues",x.n);T("statTotalSub",x.n?"Across all offices":"No students have enrolled yet");
T("statCompleted",x.done);T("statCompletedSub",pct+"% of "+x.n+" queue"+(x.n===1?"":"s")+" "+r.word);
T("statAvgWait",wf(x.w));T("barChartSub","Number of tickets issued "+r.word);
const mx=Math.max(1,x.c.R,x.c.N,x.c.M);
[["Registrar","R"],["Nurse","N"],["Mis","M"]].forEach(([nm,k])=>{T("val"+nm,x.c[k]);const b=$("bar"+nm);if(b)b.style.height=(x.c[k]?8+x.c[k]/mx*130:3)+"px"});
const top=["R","N","M"].sort((a,b)=>x.c[b]-x.c[a])[0];
T("chartFooterText",x.n?Q.OFF[top].n+" received the highest number of queues "+r.word+".":"No queues recorded "+r.word+".");
T("legendCompleted",x.done);T("legendServing",x.srv);T("legendWaiting",x.wt);
const tot=x.done+x.srv+x.wt,a1=tot?x.done/tot*360:0,a2=tot?a1+x.srv/tot*360:0;
const pie=$("interactivePieChart");if(pie)pie.style.background=tot?`conic-gradient(#0869d9 0deg ${a1}deg,#00b85a ${a1}deg ${a2}deg,#f8e900 ${a2}deg 360deg)`:"conic-gradient(#e3edf7 0deg 360deg)";
T("donutFooterNote",x.n+" total queue"+(x.n===1?"":"s")+" · Last updated live")}
let pop=null;
const fd=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}),same=(x,y)=>!!x&&!!y&&x.toDateString()===y.toDateString();
function closePop(){if(pop){pop.remove();pop=null}}
function pick(){if(pop){closePop();return}
const btn=$("datePickerBtn"),r=btn.getBoundingClientRect();let a=custom?new Date(custom.a):null,b=custom?new Date(custom.b):null,base=new Date((a||new Date()).getFullYear(),(a||new Date()).getMonth(),1);
pop=document.createElement("div");
pop.style.cssText="position:absolute;z-index:60;left:"+Math.max(8,r.left+scrollX)+"px;top:"+(r.bottom+scrollY+6)+"px;background:#fff;border:1px solid #d2e1ef;border-radius:12px;box-shadow:0 8px 24px rgba(8,52,100,.18);padding:12px;width:272px;font-size:13px;color:#12345a";
document.body.appendChild(pop);
const nb="border:0;background:#eaf3fe;border-radius:6px;width:28px;height:28px;cursor:pointer;color:#12345a";
function render(){const y=base.getFullYear(),m=base.getMonth(),first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),today=new Date();
let h=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><button type="button" data-nav="-1" style="${nb}">‹</button><b>${base.toLocaleDateString("en-US",{month:"long",year:"numeric"})}</b><button type="button" data-nav="1" style="${nb}">›</button></div><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center">`+["S","M","T","W","T","F","S"].map(d=>`<span style="color:#6685a5;font-weight:600">${d}</span>`).join("");
for(let i=0;i<first;i++)h+="<span></span>";
for(let d=1;d<=days;d++){const dt=new Date(y,m,d),inr=a&&b&&dt>=sod(a)&&dt<=eod(b),end=same(dt,a)||same(dt,b);
h+=`<button type="button" data-d="${d}" style="padding:6px 0;border:0;border-radius:6px;cursor:pointer;background:${end?"#0875df":inr?"#dcebff":"transparent"};color:${end?"#fff":"inherit"};${same(dt,today)&&!end?"outline:1px solid #0875df":""}">${d}</button>`}
h+=`</div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px"><span style="color:#6685a5;font-size:12px">${a?(same(a,b)?fd(a):fd(a)+" – "+fd(b)):"Pick a date or a range"}</span><button type="button" data-apply style="border:0;background:#0875df;color:#fff;border-radius:8px;padding:6px 14px;cursor:pointer">Apply</button></div>`;pop.innerHTML=h}
pop.addEventListener("click",e=>{const n=e.target.closest("[data-nav]"),d=e.target.closest("[data-d]");
if(n){base=new Date(base.getFullYear(),base.getMonth()+Number(n.dataset.nav),1);render()}
else if(d){const dt=new Date(base.getFullYear(),base.getMonth(),Number(d.dataset.d));if(!a||!same(a,b)){a=dt;b=dt}else if(dt<a){b=a;a=dt}else b=dt;render()}
else if(e.target.closest("[data-apply]")&&a){custom={a:sod(a),b:eod(b)};f="custom";document.querySelectorAll(".pill-btn").forEach(p=>p.classList.toggle("active",p.dataset.filter==="custom"));closePop();draw()}});
render()}
document.addEventListener("click",e=>{if(pop&&!pop.contains(e.target)&&!e.target.closest("#datePickerBtn"))closePop();const p=e.target.closest(".pill-btn");
if(p){e.preventDefault();e.stopImmediatePropagation();f=p.dataset.filter;document.querySelectorAll(".pill-btn").forEach(b=>b.classList.toggle("active",b===p));if(f==="custom"&&!custom)pick();draw();return}
if(e.target.closest("#datePickerBtn")){e.preventDefault();e.stopImmediatePropagation();pick()}},true);
Q.sub(draw);
})();
