/* Settings page: (1) Office Configuration toggles are the real Enabled / Disabled switch for each office (shared with Issue Ticket, Dashboard,
   Queue Management and the TV); (2) User & Role Management: add / edit / activate staff accounts used by the Login page. */
(function(){
const $=id=>document.getElementById(id),esc=Q.esc;

/* ---------- 1. Office Configuration ---------- */
const toggles=()=>[...document.querySelectorAll(".office-toggle")],WIN={open:"Online",break:"On break",closed:"Offline"};
const label=t=>{const l=t.parentElement.querySelector(".status-label");if(l)l.textContent=t.checked?"Enabled":"Disabled"};
function paint(){const s=Q.load();toggles().forEach(t=>{const k=Q.key(t.dataset.office);if(!k)return;
 if(!t.dataset.dirty){t.checked=!Q.dis(s,k);label(t)}
 const c=t.closest(".office-row-card"),cc=c&&c.querySelector(".office-col-counter");
 if(cc){let w=cc.querySelector(".win");if(!w){w=document.createElement("small");w.className="win";w.style.cssText="display:block;font-size:11px;color:#6985a5";cc.appendChild(w)}
  w.textContent="Window now: "+(WIN[s.stat[k]]||"—")}})}
document.addEventListener("change",e=>{if(e.target.classList&&e.target.classList.contains("office-toggle")){e.target.dataset.dirty="1";label(e.target)}});
const sv=$("saveChangesBtn");
if(sv)sv.addEventListener("click",async()=>{for(const t of toggles()){const k=Q.key(t.dataset.office);if(k){await Q.act("setEn",k,t.checked);delete t.dataset.dirty}}await Q.pull();paint()},true);

/* ---------- 2. User & Role Management ---------- */
const ROLES=["Administrator","Registrar Staff","Nurse Staff","MIS Staff"],
RI={"Administrator":["user-check","#0869d9"],"Registrar Staff":["clipboard-list","#0869d9"],"Nurse Staff":["heart-pulse","#00b85a"],"MIS Staff":["monitor","#8b5cf6"]},
LK="qbsems_users_local",lget=()=>{try{return JSON.parse(localStorage.getItem(LK))||[]}catch(e){return[]}},lset=a=>localStorage.setItem(LK,JSON.stringify(a)),
pub=({ph,...u})=>u;
let api=null,cache=[];
function check(b,needPw){const full_name=String(b.full_name||"").trim(),username=String(b.username||"").trim().toLowerCase(),password=String(b.password||""),role=b.role;
 if(!full_name)return{err:"Enter the staff member's name."};
 if(!/^[a-z0-9._-]{3,50}$/.test(username))return{err:"Username: 3–50 letters, numbers, dot, dash or underscore."};
 if(!ROLES.includes(role))return{err:"Choose a role."};
 if((needPw||password)&&password.length<6)return{err:"Password must contain at least 6 characters."};
 return{full_name,username,password,role}}
async function call(method,url,body){const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});const j=await r.json().catch(()=>({}));return r.ok?j:{err:j.err||"Request failed ("+r.status+")"}}
const U={
 async list(){if(api!==false&&/^https?:/.test(location.protocol)){try{const r=await fetch("/api/users");if(r.ok){api=true;return(await r.json()).users}if(r.status!==404){api=true;return{err:"Could not load users from the server (is MySQL running?)"}}}catch(e){}}api=false;return lget().map(pub)},
 async add(b){const c=check(b,true);if(c.err)return c;if(api)return call("POST","/api/users",c);
  const L=lget();if(L.some(x=>x.username===c.username))return{err:"That username is already taken."};
  L.push({id:Date.now(),username:c.username,full_name:c.full_name,role:c.role,is_active:true,ph:qbHash(c.password)});lset(L);return{ok:true}},
 async update(id,b){const c=check(b,false);if(c.err)return c;if(api)return call("PATCH","/api/users/"+id,c);
  const L=lget(),u=L.find(x=>x.id===id);if(!u)return{err:"User not found."};if(L.some(x=>x.id!==id&&x.username===c.username))return{err:"That username is already taken."};
  Object.assign(u,{username:c.username,full_name:c.full_name,role:c.role});if(c.password)u.ph=qbHash(c.password);lset(L);return{ok:true}},
 async active(id,v){if(api)return call("PATCH","/api/users/"+id,{is_active:v});const L=lget(),u=L.find(x=>x.id===id);if(u){u.is_active=v;lset(L)}return{ok:true}}};
const note=m=>{if(typeof addNotification==="function")addNotification(m)};
const row=u=>{const[ic,co]=RI[u.role]||["user","#0869d9"];
 return`<div class="office-row-card" style="grid-template-columns:2fr 1.5fr 1fr 1fr"><div class="office-col-name"><i data-lucide="${ic}" style="color:${co}"></i><span>${esc(u.full_name)}<small style="display:block;color:#6985a5;font-weight:400">@${esc(u.username)}</small></span></div><div>${esc(u.role)}</div><div><span style="color:${u.is_active?"#008f43":"#b3261e"};font-weight:500">${u.is_active?"Active":"Deactivated"}</span></div><div style="display:flex;gap:6px"><button type="button" class="btn-cancel" data-edit="${u.id}" style="padding:4px 10px;font-size:11px">Edit</button><button type="button" class="btn-cancel" data-act="${u.id}" data-to="${!u.is_active}" style="padding:4px 10px;font-size:11px">${u.is_active?"Deactivate":"Activate"}</button></div></div>`};
async function drawUsers(){const box=$("usersList");if(!box)return;const r=await U.list();
 if(r&&r.err){box.innerHTML='<div style="padding:18px;color:#b3261e">'+esc(r.err)+"</div>";return}
 cache=r;box.innerHTML=r.length?r.map(row).join(""):'<div style="padding:18px;color:#6985a5">No staff accounts yet. Click “Add User” to create one.</div>';if(window.lucide)lucide.createIcons()}
function modal(u){const o=document.createElement("div"),inp="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #d2e1ef;border-radius:8px;font:inherit;margin:4px 0 12px;background:#fff",lb="font-size:12px;font-weight:700;color:#12345a";
 o.style.cssText="position:fixed;inset:0;background:rgba(8,32,60,.45);display:flex;align-items:center;justify-content:center;z-index:9999";
 o.innerHTML=`<form autocomplete="off" style="background:#fff;border-radius:14px;padding:24px;width:min(420px,92vw);box-shadow:0 20px 50px rgba(0,0,0,.25)"><h3 style="margin:0 0 14px;color:#12345a">${u?"Edit user":"Add user"}</h3>
<label style="${lb}">Full name</label><input id="uName" style="${inp}" value="${u?esc(u.full_name):""}" placeholder="e.g. Maria Santos">
<label style="${lb}">Username</label><input id="uUser" style="${inp}" value="${u?esc(u.username):""}" placeholder="e.g. msantos">
<label style="${lb}">Password ${u?"(leave blank to keep the current one)":"(at least 6 characters)"}</label><input id="uPass" type="password" style="${inp}" autocomplete="new-password">
<label style="${lb}">Role</label><select id="uRole" style="${inp}">${ROLES.map(r=>`<option${u&&u.role===r?" selected":""}>${r}</option>`).join("")}</select>
<div id="uErr" style="color:#b3261e;font-size:13px;min-height:18px;margin-bottom:8px"></div>
<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn-cancel" id="uCancel">Cancel</button><button type="submit" class="btn-save">Save user</button></div></form>`;
 document.body.appendChild(o);const close=()=>o.remove();$("uName").focus();
 o.addEventListener("mousedown",e=>{if(e.target===o)close()});$("uCancel").onclick=close;
 o.querySelector("form").addEventListener("submit",async e=>{e.preventDefault();
  const b={full_name:$("uName").value,username:$("uUser").value,password:$("uPass").value,role:$("uRole").value},r=u?await U.update(u.id,b):await U.add(b);
  if(r.err){$("uErr").textContent=r.err;return}
  close();await drawUsers();note("<strong>"+(u?"User updated":"User added")+":</strong> "+esc(b.full_name)+" ("+esc(b.role)+")")})}
const ab=$("addUserBtn");if(ab)ab.addEventListener("click",()=>modal());
const ul=$("usersList");if(ul)ul.addEventListener("click",async e=>{const ed=e.target.closest("[data-edit]"),ac=e.target.closest("[data-act]");
 if(ed)modal(cache.find(x=>String(x.id)===ed.dataset.edit));
 if(ac){const u=cache.find(x=>String(x.id)===ac.dataset.act),to=ac.dataset.to==="true";if(!to&&!confirm("Deactivate "+u.full_name+"? They will no longer be able to sign in."))return;
  const r=await U.active(u.id,to);if(r.err)alert(r.err);await drawUsers();if(!r.err)note("<strong>"+(to?"Activated":"Deactivated")+":</strong> "+esc(u.full_name))}});

drawUsers();Q.sub(paint);
})();
