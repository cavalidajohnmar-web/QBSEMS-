/* Queue Management page (any office via the Office dropdown). Call / recall / skip / transfer / done. */
(function(){
let cur=localStorage.getItem("qbsems_console_office")||"N",auto=!localStorage.getItem("qbsems_console_office"),os;
const $=id=>document.getElementById(id),sel=$("officeSelect"),o=()=>sel?(Q.key(sel.value)||"N"):cur;
const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
["callNext","completeStudent","completeScreening","skipStudent","recallStudent","transferStudent"].forEach(id=>{const b=$(id);if(b)b.replaceWith(b.cloneNode(true))});
const act=async(n,...a)=>{const r=await Q.act(n,...a);if((n==="call"||n==="recall")&&r&&!r.msg&&!r.err){const l=Q.load().last;if(l)Q.announce(l)}else if(n==="recall"&&r&&r.msg)Q.beep();return r};
const toast=m=>{let e=$("qbToast");if(!e){e=document.createElement("div");e.id="qbToast";e.style.cssText="position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:10px;opacity:0;transition:.25s;pointer-events:none;z-index:9999;max-width:90%";document.body.appendChild(e)}e.textContent=m;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,3200)};
const run=async p=>{const r=await p;if(r&&(r.msg||r.err))toast(r.msg||r.err);await Q.pull();draw()},on=(id,fn)=>{const b=$(id);if(b)b.addEventListener("click",()=>run(fn(o())))};
on("callNext",async k=>{const r=await act("call",k);if(r.msg==="No one is waiting"){const s=Q.load(),ot=Object.keys(Q.OFF).filter(x=>x!==k&&Q.wait(s,x).length);
if(ot.length)r.msg="No one is waiting at "+Q.OFF[k].n+". Students are waiting at: "+ot.map(x=>Q.OFF[x].n+" ("+Q.wait(s,x).length+")").join(", ")+". Change the Office above.";}return r});on("completeStudent",k=>Q.act("finish",k,"done"));on("completeScreening",k=>Q.act("finish",k,"done"));
on("skipStudent",k=>Q.act("finish",k,"skipped"));on("recallStudent",k=>act("recall",k));
on("transferStudent",k=>{const to=Q.key(prompt("Transfer to which online office? (Registrar / Nurse / MIS)")||"");return to&&to!==k?Q.act("transfer",k,to):Promise.resolve({msg:"Transfer cancelled"})});
const cn=$("callNext"),list=$("queueTable")||$("studentList");let st,avg;
if(cn){const bar=document.createElement("div");bar.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:10px 12px;background:#fff;border:1px solid #d2e1ef;border-radius:10px;font-size:13px";
avg=document.createElement("span");avg.style.fontWeight="600";const lb=document.createElement("label");lb.style.cssText="display:flex;align-items:center;gap:8px";lb.append("Window status");
st=document.createElement("select");st.innerHTML='<option value="open">Online</option><option value="break">On break</option><option value="closed">Offline</option>';st.style.cssText="padding:6px 10px;border:1px solid #d2e1ef;border-radius:8px;background:#fff;font:inherit";lb.append(st);const grp=document.createElement("div");grp.style.cssText="display:flex;gap:16px;flex-wrap:wrap;align-items:center";
if(!sel){const lo=document.createElement("label");lo.style.cssText="display:flex;align-items:center;gap:8px";lo.append("Office");os=document.createElement("select");os.style.cssText=st.style.cssText;
os.innerHTML=Object.keys(Q.OFF).map(k=>`<option value="${k}">${Q.OFF[k].n}</option>`).join("");os.value=cur;lo.append(os);grp.append(lo);
os.addEventListener("change",()=>{cur=os.value;auto=false;localStorage.setItem("qbsems_console_office",cur);draw()});
const h=[...document.querySelectorAll("h1")].find(e=>/^(Nurse Console|Queue Management)$/.test(e.textContent.trim()));if(h)h.textContent="Queue Management";
document.querySelectorAll(".student-tabs").forEach(e=>e.style.display="none")}
const ll=document.createElement("label");ll.style.cssText="display:flex;align-items:center;gap:8px";ll.append("Office location");const li=document.createElement("input");li.id="locInput";li.style.cssText="padding:6px 10px;border:1px solid #d2e1ef;border-radius:8px;background:#fff;font:inherit;min-width:200px";const lbn=document.createElement("button");lbn.type="button";lbn.textContent="Save";lbn.style.cssText="padding:6px 12px;border:1px solid #c9d1dc;border-radius:8px;background:#fff;cursor:pointer;font:inherit";
lbn.addEventListener("click",()=>run(Q.act("setLoc",o(),li.value)));ll.append(li,lbn);grp.append(ll);
grp.append(lb);bar.append(avg,grp);cn.parentNode.parentNode.insertBefore(bar,cn.parentNode);st.addEventListener("change",()=>run(Q.act("setStat",o(),st.value)))}
if(sel)sel.addEventListener("change",draw);
if(list)list.addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)run(act("call",o(),b.dataset.id))});
let sw=null;
if(list){sw=document.createElement("div");sw.style.cssText="margin-top:14px;padding:12px 14px;background:#eaf3fc;border-radius:12px";
sw.innerHTML='<div style="font:700 12px sans-serif;color:#3f6a96;letter-spacing:.5px;text-transform:uppercase;margin-bottom:6px">Waiting</div><div id="stfWait"></div><div style="font:700 12px sans-serif;color:#3f6a96;letter-spacing:.5px;text-transform:uppercase;margin:10px 0 6px">Served</div><div id="stfDone"></div>';
(list.closest(".student-queue-card")||list).insertAdjacentElement("afterend",sw)}
const chip=(x,d)=>'<span style="display:inline-block;margin:0 6px 6px 0;padding:3px 12px;border-radius:14px;font:700 14px sans-serif;border:1px solid '+(d?"#a8dfc0;background:#e6f7ee;color:#0b6b3a":x.pr?"#f0c96a;background:#fff4d6;color:#0c2540":"#d0e1f5;background:#fff;color:#0c2540")+'">'+Q.esc(x.id||x)+'</span>';
const chips=(a,d)=>a.length?a.map(x=>chip(x,d)).join(""):'<span style="color:#6685a5">\u2014</span>';
const dis=(id,v)=>{const b=$(id);if(b){b.disabled=v;b.style.opacity=v?.4:"";b.style.cursor=v?"not-allowed":""}};
const lab=(id,txt)=>{const b=$(id);if(!b)return;[...b.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());b.append(" "+txt)};
function draw(){const s=Q.load();{const k0=o(),c0=Q.find(s,s.sv[k0]),nx=c0&&c0.route[c0.step+1],txt=c0?(nx?"Done → "+Q.OFF[nx].n:"Done (finish)"):"Done";lab("completeStudent",txt);const on0=s.stat[k0]==="open";dis("callNext",!!c0||!on0);["recallStudent","completeStudent","completeScreening","skipStudent","transferStudent"].forEach(i=>dis(i,!c0))}
if(auto&&os&&Q.load().t.length){auto=false;const busy=Object.keys(Q.OFF).find(x=>Q.wait(s,x).length||s.sv[x]);if(busy&&!(Q.wait(s,cur).length||s.sv[cur]))cur=busy}
if(os)os.value=cur;
const k=o(),cr=Q.find(s,s.sv[k]),w=Q.wait(s,k),t=cr||w[0];
set("nowServing",cr?cr.id:"—");set("waitingCount",w.length);
if($("stfWait"))$("stfWait").innerHTML=chips(w.slice(0,8))+(w.length>8?'<span style="color:#6685a5">+'+(w.length-8)+" more</span>":"");if($("stfDone"))$("stfDone").innerHTML=chips(Q.served(s,k,5),true);
set("detailName",t?t.name||"—":"No student selected");set("detailTicket",t?"Ticket "+t.id+" · "+(t.pr?"PRIORITY":"Regular"):"");set("detailType",t?Q.routeText(t):"");
set("currentTicket",cr?cr.id:"—");set("currentName",cr?cr.name||"—":"—");set("currentType",cr?Q.routeText(cr):"—");
set("serviceTime",cr?new Date(cr.called).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):"—");
{const pl=document.querySelector(".office-status-pill,.office-open");if(pl){const d=Q.dis(s,k),v=s.stat[k],c=d?["Disabled","#eceff3","#5b6b7c"]:v==="closed"?["Offline","#fde8e8","#b3261e"]:v==="break"?["On break","#fff1d6","#8a5a00"]:["Online","#e3f8eb","#008f43"];
 pl.textContent=Q.OFF[k].n+" · "+c[0];pl.style.background=c[1];pl.style.color=c[2];pl.title="Live status of this office window. It is the same status the Dashboard and TV show. Change it with \"Window status\" below; Enable/Disable is in Settings."}}
if(st)st.value=s.stat[k];if(avg)avg.textContent="Avg service time (real): "+Q.fmt(Q.avg(s,k))+" · Served today: "+s.done.filter(x=>x.o===k&&x.at>=new Date().setHours(0,0,0,0)).length;{const li=$("locInput");if(li&&document.activeElement!==li)li.value=Q.OFF[k].loc}
if(list){const hd=document.querySelector(".queue-table-header");if(hd&&!hd.dataset.fx){hd.dataset.fx=1;hd.style.gridTemplateColumns="2fr 1.4fr 1.2fr";hd.innerHTML="<span>STUDENT NAME</span><span>ROUTE</span><span>TYPE</span>"}
list.innerHTML=w.length?w.map(t=>`<div style="display:grid;grid-template-columns:2fr 1.4fr 1.2fr;gap:8px;align-items:center;padding:10px 15px;border-bottom:1px solid #edf3f8"><span><b>${t.id}</b> ${Q.esc(t.name)||"—"}${t.vis.length?' <span style="font-size:11px;border:1px solid #d2e1ef;border-radius:99px;padding:1px 8px">from '+Q.OFF[t.vis[t.vis.length-1]].n+"</span>":""}</span><span style="font-size:12px;color:#6685a5">${Q.routeText(t)}</span><span style="display:flex;gap:8px;align-items:center;justify-content:space-between">${t.pr?'<b style="color:#b87500;font-size:11px">PRIORITY</b>':'<span style="font-size:12px;color:#6685a5">Regular</span>'}<button data-id="${t.id}" style="padding:4px 10px;border-radius:8px;border:1px solid #c9d1dc;background:#fff;cursor:pointer">Call</button></span></div>`).join(""):'<div style="padding:14px;color:#6685a5">Nobody waiting.</div>'}}
Q.sub(draw);
})();
