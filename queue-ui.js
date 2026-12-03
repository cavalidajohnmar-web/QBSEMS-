/* All pages: footer + "last updated"; Dashboard / Reports / notifications show only real queue data */
(function(){
const $=id=>document.getElementById(id),T=(id,v)=>{const e=$(id);if(e)e.textContent=v};
document.body.insertAdjacentHTML("beforeend",'<footer id="qbFooter">QBSEMS · Queue-Based Student Enrollment Management System · CTU – Ginatilan Extension Campus · Last updated <b data-upd>—</b></footer>');
const D=[["registrar","R","Registrar"],["nurse","N","Nurse"],["mis","M","Mis"]];
function draw(){const s=Q.load();
D.forEach(([p,k,c])=>{const w=Q.wait(s,k),on=Q.up(s,k),nx=w[0]?w[0].id:"—";
T(p+"Serving",Q.dis(s,k)?"DISABLED":!on?"OFFLINE":s.sv[k]||"—");T(p+"Next",nx);T(p+"Waiting",w.length);T(p+"StatusWait",on?w.length+" students waiting · ~"+Math.round(w.length*Q.est(s,k))+" min":(Q.dis(s,k)?"Disabled in Settings":"Offline"));T("modal"+c,Q.dis(s,k)?"DISABLED":!on?"OFFLINE":s.sv[k]||"—");T("modal"+c+"Next",nx)});
const n=Object.keys(Q.OFF).filter(k=>Q.up(s,k)).length,g=$("globalStatusBadge");
if(g){g.textContent=n===3?"All offices online":n===0?"All offices offline":n+" of 3 offices online";g.classList.toggle("partial",n<3)}
document.querySelectorAll("[data-office-toggle]").forEach(b=>{const kk=Q.key(b.dataset.officeToggle),st=s.stat[kk],dd=Q.dis(s,kk);b.textContent=dd?"Disabled in Settings":st==="closed"?"Offline – tap to open":st==="break"?"On break":"Accepting students";b.classList.toggle("active",st!=="closed"&&!dd);b.classList.toggle("paused",st==="closed"||dd)});
const d0=new Date();d0.setHours(0,0,0,0);const td=s.t.filter(t=>t.at>=d0.getTime()),done=td.filter(t=>t.st==="done").length;T("totalQueuesCount",td.length);T("servedCount",done);T("notServedCount",td.length-done);T("lastUpdatedText","Updated "+new Date().toLocaleTimeString());
const nl=$("notificationList");if(nl)nl.innerHTML=s.log.length?s.log.slice(0,8).map(l=>`<div class="notif-item"><p>${Q.esc(l.m)}</p><small>${new Date(l.at).toLocaleTimeString()}</small></div>`).join(""):'<div class="notif-item"><p>No activity yet.</p></div>';
const dot=$("notificationDot");if(dot)dot.style.display=s.log.length?"":"none"}
document.addEventListener("click",e=>{const b=e.target.closest("[data-office-toggle]");if(!b)return;e.preventDefault();e.stopImmediatePropagation();
const k=Q.key(b.dataset.officeToggle);if(Q.dis(Q.load(),k)){alert(Q.OFF[k].n+" is disabled. Enable it in Settings > Office Configuration first.");return}Q.act("setStat",k,Q.load().stat[k]==="closed"?"open":"closed").then(()=>Q.pull()).then(draw)},true);
Q.sub(draw);
})();
