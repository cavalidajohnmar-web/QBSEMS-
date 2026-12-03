/* Issue Ticket: choose the offices to visit (only online ones), priority lane, real ticket number, QR + print */
(function(){
const $=id=>document.getElementById(id),form=$("ticketForm"),sel=$("office"),box=$("routeBtns"),modal=$("ticketModal"),keys=Object.keys(Q.OFF);   // like the prototype: tap offices in the order the student will visit
let chosen=[],touched=false,pending=null;


const COL={R:"#0869d9",N:"#168a4a",M:"#8a4fd6"},ICO={R:"clipboard-list",N:"heart-pulse",M:"monitor"},DESC={R:"Enrollment records & assessment",N:"Medical screening & clearance",M:"Student information & technical support"};   // icons = same as Dashboard
let lastF=null;
{const st=document.createElement("style");st.textContent=".office-icon[data-o=R]{background:#e4efff!important}.office-icon[data-o=R] svg{color:#0869d9!important}.office-icon[data-o=N]{background:#e5f8ec!important}.office-icon[data-o=N] svg{color:#00b85a!important}.office-icon[data-o=M]{background:#f0e9fe!important}.office-icon[data-o=M] svg{color:#8b5cf6!important}";document.head.appendChild(st)}
const tkBox=document.createElement("div");tkBox.id="cmTicket";form.parentNode.appendChild(tkBox);
function tcard(t){const s=Q.load(),i=Q.wait(s,t.o).findIndex(x=>x.id===t.id),url=Q.base()?Q.phoneUrl(t.id):"";
tkBox.innerHTML=`<div style="border:2px dashed #c9d9ea;border-radius:12px;padding:16px;text-align:center;margin-top:18px"><div style="font-size:12px;color:#6685a5">Student number · first office: ${Q.OFF[t.o].n} · ${new Date(t.at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}</div>
<div style="font-size:46px;font-weight:800;line-height:1.15;color:${COL[t.o]}">${t.id}</div>
<div style="font-weight:700">${t.route.map(k=>`<span style="color:${COL[k]}">${Q.OFF[k].n}</span>`).join(" → ")}</div>
<div style="font-size:12px;color:#6685a5;margin-top:4px">${t.route.map(k=>Q.OFF[k].n+": "+Q.esc(Q.OFF[k].loc)).join(" · ")}</div>
${t.pr?'<div style="margin-top:6px"><span style="font-size:11px;font-weight:700;padding:2px 10px;border-radius:99px;background:#fff1d6;color:#7a4b00;border:1px solid #f0d392">PRIORITY</span></div>':""}
<div style="font-size:12px;color:#6685a5;margin-top:6px">${i>=0?"Position "+(i+1)+" · est. wait "+Math.round(i*Q.est(s,t.o))+" min":""}</div>
<div style="display:flex;justify-content:center;margin:10px 0">${window.qrSvg?qrSvg(url||t.id,132):""}</div>
<div style="font-size:12px;color:#6685a5">${url?"Scan to track on your phone. This number stays with you at every office.":'<span style="color:#c0392b">Open this system through the server (http://PC-IP:3000) so the QR opens the phone page.</span>'}</div>
<button type="button" id="openPhone" style="margin-top:10px;width:100%;padding:10px;border:1px solid #c9d1dc;border-radius:8px;background:#f3f8fd;cursor:pointer;font:inherit;font-weight:600">Open on student phone</button></div>`;
$("openPhone").onclick=()=>window.open(url||("../Student%20Phone/Phone.html?t="+t.id),"_blank")}
function info(t){const s=Q.load();let e=$("ticketInfo");if(!e){e=document.createElement("div");e.id="ticketInfo";e.style.cssText="text-align:center;font-size:13px;color:#517196;margin:8px 0";const d=document.querySelector(".ticket-details");d.parentNode.insertBefore(e,d.nextSibling)}
const i=Q.wait(s,t.o).findIndex(x=>x.id===t.id);
e.innerHTML=t.route.map(k=>Q.OFF[k].n+": "+Q.OFF[k].loc).join(" · ")+"<br>First office: <b>"+Q.OFF[t.o].n+"</b>"+(i>=0?" · Position "+(i+1)+" · est. wait "+Math.round(i*Q.est(s,t.o))+" min":"")+"<br>This number stays with the student at every office."}

const sty=document.createElement("style");sty.textContent=".cmt{margin:0}.cmt .cc{background:#fff;border:1px solid #d2e1ef;border-radius:12px;padding:14px}.cmt h3{margin:0 0 10px;font-size:16px}.cmt table{width:100%;border-collapse:collapse;font-size:14px}.cmt td,.cmt th{padding:7px 6px;border-bottom:1px solid #e3ecf6;text-align:left}.cmt .tg{display:inline-block;font-size:11px;font-weight:700;padding:1px 8px;border-radius:99px;border:1px solid #d2e1ef;margin-left:4px}.cmt .tg.p{background:#fff1d6;color:#7a4b00;border-color:#f0d392}.cmt button{border:1px solid #c9d1dc;background:#fff;border-radius:8px;padding:5px 12px;cursor:pointer;font:inherit}.cmt button.v{border-color:#c93434;color:#c93434}";document.head.appendChild(sty);
const cardCss="background:#fff;border:1px solid #d9e6f2;border-radius:9px;padding:20px;box-shadow:0 5px 15px rgba(27,65,105,.05)";
const cb=document.createElement("div");cb.className="cmt";cb.innerHTML='<div class="cc" style="'+cardCss+'"><h3>Live board</h3><table><thead><tr><th>Office</th><th>Now serving</th><th>Waiting</th></tr></thead><tbody id="cmBoard"></tbody></table><div style="margin-top:12px"><button type="button" id="cmDemo" style="width:100%">+ Add 6 sample students</button></div></div>';
const cr=document.createElement("div");cr.className="cmt";cr.style.marginTop="20px";cr.innerHTML='<div class="cc" style="'+cardCss+';grid-column:1/-1"><h3>Recent tickets</h3><div style="overflow-x:auto"><table><thead><tr><th>Ticket</th><th>Student</th><th>Status</th><th></th></tr></thead><tbody id="cmRecent"></tbody></table></div></div>';
const rc=document.querySelector(".right-column"),cg=document.querySelector(".content-grid");
if(rc)rc.appendChild(cb);else(document.querySelector("main")||document.body).appendChild(cb);
if(cg)cg.parentNode.insertBefore(cr,cg.nextSibling);else(document.querySelector("main")||document.body).appendChild(cr);
const cm={addEventListener:(ev,fn)=>{cb.addEventListener(ev,fn);cr.addEventListener(ev,fn)}};
function drawCm(s){$("cmBoard").innerHTML=Object.keys(Q.OFF).map(k=>`<tr><td>${Q.OFF[k].n}</td><td><b>${s.sv[k]||"—"}</b></td><td>${Q.wait(s,k).length}</td></tr>`).join("");
$("cmRecent").innerHTML=s.t.slice(-8).reverse().map(t=>`<tr><td><b>${t.id}</b><span class="tg">${Q.OFF[t.o].n}</span>${t.pr?'<span class="tg p">P</span>':""}</td><td>${Q.esc(t.name)||"—"}</td><td>${t.st==="done"?"finished":t.st==="void"?"voided":Q.OFF[t.o].n+": "+t.st} (${t.step+1}/${t.route.length})</td><td>${t.st==="waiting"?`<button type="button" class="v" data-void="${t.id}">Void</button>`:""}</td></tr>`).join("")||'<tr><td colspan="4" style="color:#6685a5">No tickets yet.</td></tr>'}
cm.addEventListener("click",async e=>{const v=e.target.closest("[data-void]");if(v){if(confirm("Void ticket "+v.dataset.void+"?")){await Q.act("voidT",v.dataset.void);await Q.pull();drawCm(Q.load())}return}
if(e.target.id==="cmDemo"&&confirm("Add 6 sample students to the queue (for testing)?")){const nm=["Ana","Ben","Carla","Dino","Ella","Franz"],rt=[["R","N"],["N","M"],["R","N","M"]];for(let i=0;i<6;i++)await Q.act("issue",rt[i%3],nm[i],i===4,"BSIT");await Q.pull();drawCm(Q.load())}});
function draw(){const s=Q.load(),on=keys.filter(k=>Q.up(s,k));drawCm(s);
chosen=touched?chosen.filter(k=>Q.up(s,k)):(Q.up(s,"R")?["R"]:on.slice(0,1));
if(box)box.innerHTML=keys.map(k=>{const i=chosen.indexOf(k),off=!Q.up(s,k);
return`<button type="button" data-k="${k}" ${off?"disabled":""} style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:8px;border:1px solid ${i>=0?"#0875df":"#c9d1dc"};background:${i>=0?"#e6f2ff":"#fff"};color:#12345a;cursor:${off?"not-allowed":"pointer"};opacity:${off?.5:1}"><span style="display:inline-grid;place-content:center;width:16px;height:16px;border:2px solid #0875df;border-radius:4px;background:${i>=0?"#0875df":"#fff"};color:#fff;font-size:11px">${i>=0?"✓":""}</span>${Q.OFF[k].n}${off?(Q.dis(s,k)?" (disabled)":" (offline)"):i>=0?" · "+(i+1):""}</button>`}).join("");
if($("officeStatus"))$("officeStatus").innerHTML=on.length?`<span style="color:#0a7a45">Online now (${on.length} of ${keys.length}): ${on.map(k=>Q.OFF[k].n).join(", ")}</span>`:'<span style="color:#c0392b">No office is online. Tickets cannot be released.</span>';
const f=chosen[0]||on[0];
if(f&&f!==lastF){lastF=f;const ic=document.querySelector(".office-icon");if(ic){ic.dataset.o=f;ic.innerHTML='<i data-lucide="'+ICO[f]+'"></i>';if(window.lucide)lucide.createIcons()}
 if($("officeTitle"))$("officeTitle").textContent=Q.OFF[f].n;if($("officeDescription"))$("officeDescription").textContent=DESC[f]}
if(f){const op=[...sel.options].find(o=>Q.key(o.value)===f);if(op&&sel.value!==op.value){sel.value=op.value;sel.dispatchEvent(new Event("change"))}
if($("nowServing"))$("nowServing").textContent=s.sv[f]||"—";if($("waitTime"))$("waitTime").textContent="~ "+Math.round(Q.wait(s,f).length*Q.est(s,f))+" minutes · real avg "+Q.fmt(Q.avg(s,f))}}
if(box)box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const k=b.dataset.k,i=chosen.indexOf(k);touched=true;i>=0?chosen.splice(i,1):chosen.push(k);draw()});
form.addEventListener("submit",e=>{const s=Q.load();
if(!keys.some(k=>Q.up(s,k))){e.preventDefault();e.stopImmediatePropagation();alert("No office is online right now.");return}
if(!chosen.length){e.preventDefault();e.stopImmediatePropagation();alert("Select at least one office for the student to visit.");return}
pending={route:chosen.slice(),name:$("studentName").value.trim(),course:($("courseProgram")||{}).value,pr:!!($("priorityLane")&&$("priorityLane").checked)}},true);
$("generatedTicket").insertAdjacentHTML("afterend",'<div id="ticketQR" style="display:flex;justify-content:center;margin:8px 0"></div><div id="ticketQRText" style="text-align:center;font-size:12px"></div><button type="button" id="printTicket" style="margin:8px auto;display:block;padding:8px 16px;border:1px solid #0875df;border-radius:8px;background:#fff;color:#0875df;cursor:pointer">Print ticket</button>');
$("printTicket").onclick=()=>window.print();
form.addEventListener("submit",async()=>{if(!pending||!modal.classList.contains("show"))return;const p=pending;pending=null;
const r=await Q.act("issue",p.route,p.name,p.pr,p.course);if(r.err){alert(r.err);return}const t=r.t;
$("generatedTicket").textContent=t.id;info(t);tcard(t);$("ticketOffice").textContent=t.route.map(k=>Q.OFF[k].n).join(" → ")+(p.pr?" · PRIORITY":"");
const q=$("ticketQR");q.innerHTML=window.qrSvg?qrSvg(Q.base()?Q.phoneUrl(t.id):t.id,128):"";
$("ticketQRText").innerHTML=Q.base()?"Scan with your phone to track your queue":'<span style="color:#c0392b">Open this system through the server (http://PC-IP:3000) to get a QR code.</span>';
touched=false;if($("priorityLane"))$("priorityLane").checked=false;draw()});
Q.sub(draw);
})();
