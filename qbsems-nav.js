/* QBSEMS navigation: Login → Dashboard automatically, working sidebar links, logout flow. */
(function(){
const AUTO_LOGIN=false;  // false: sign in on the Login page first. true: skip the Login page and open the Dashboard directly.
const STRICT_LOGIN=false; // false: accounts added in Settings > User & Role Management are checked (password, active/deactivated), any other username still gets in for demo. true: ONLY registered accounts can sign in.
window.qbHash=x=>{let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0).toString(16)};   // used only when the page runs without the server (not secure, demo only)
async function verify(u,p){
 if(/^https?:/.test(location.protocol)){try{const r=await fetch("/api/users/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({username:u,password:p})}),j=await r.json().catch(()=>({}));
  if(r.ok)return{ok:true,role:j.user.role,name:j.user.full_name};if(r.status===401||r.status===403)return{ok:false,msg:j.err};}catch(e){}return{none:true}}
 let L=[];try{L=JSON.parse(localStorage.getItem("qbsems_users_local"))||[]}catch(e){}
 const m=L.find(x=>x.username===u.toLowerCase());if(!m)return{none:true};
 if(!m.is_active)return{ok:false,msg:"This account is deactivated. Contact the administrator."};
 if(m.ph!==qbHash(p))return{ok:false,msg:"Wrong username or password."};return{ok:true,role:m.role,name:m.full_name}}
const P={dashboard:"Main Dashboard/Dashboard.html",issue:"Issue Ticket/Issue Ticket.html",queue:"Queue Management/Queue Management.html",reports:"Reports/Reports.html",settings:"System Settings/Setting.html",logout:"Logout/Logout.html",login:"Login Page/Login.html",tv:"Waiting Room Display - TV Monitor/Waiting Room.html"};
const url=k=>"../"+P[k],go=k=>{location.href=url(k)};
const here=decodeURIComponent(location.pathname).split("/").slice(-2,-1)[0]||"",S=localStorage,SS=sessionStorage;
const authed=()=>!SS.getItem("qbsems_out")&&(AUTO_LOGIN||!!S.getItem("qbsems_session"));
const open=here==="Login Page"||here==="Logout"||here.startsWith("Waiting Room");
if(here==="Login Page"&&authed()){location.replace(url("dashboard"));return}
if(!open&&!authed()){location.replace(url("login"));return}
const F={"Dashboard.html":"dashboard","Main Dashboard.html":"dashboard","Issue Ticket.html":"issue","Queue Management.html":"queue","Reports.html":"reports","Setting.html":"settings","Logout.html":"logout","Login.html":"login","Waiting Room.html":"tv"};
const L={"main dashboard":"dashboard","dashboard":"dashboard","issue ticket":"issue","queue management":"queue","reports":"reports","settings":"settings","system settings":"settings","logout":"logout"};
const out=()=>{S.removeItem("qbsems_session");SS.setItem("qbsems_out","1");go("login")};
document.addEventListener("click",e=>{const el=e.target.closest("#sidebarLogout,#profileLogout,#btnIssueNewTicket,#btnViewReports,#confirmLogoutBtn,#cancelBtn");if(!el)return;
 const to={sidebarLogout:()=>go("logout"),profileLogout:()=>go("logout"),btnIssueNewTicket:()=>go("issue"),btnViewReports:()=>go("reports"),confirmLogoutBtn:out,cancelBtn:()=>go("dashboard")}[el.id];
 e.preventDefault();e.stopImmediatePropagation();to()},true);
document.addEventListener("DOMContentLoaded",()=>{
 document.querySelectorAll("a").forEach(a=>{const h=a.getAttribute("href")||"";let k=F[decodeURIComponent(h.split("#")[0].split("/").pop())];
  if(!k&&(h===""||h==="#"))k=L[a.textContent.replace(/\s+/g," ").trim().toLowerCase()];
  if(k)a.setAttribute("href",url(k))});
 const f=document.getElementById("loginForm");
 if(f)f.addEventListener("submit",async()=>{const u=document.getElementById("username").value.trim(),p=document.getElementById("password").value,fb=document.getElementById("loginFeedback");
  if(!u||p.length<6)return;   // Login.js already shows the message for empty / short passwords
  const v=await verify(u,p);
  if(v.ok===false||(v.none&&STRICT_LOGIN)){if(fb){fb.className="login-feedback error";fb.textContent=v.msg||"No account with that username. Ask the administrator to add you in Settings."}return}
  const role=v.ok?v.role:document.getElementById("role").value;
  S.setItem("qbsems_session",JSON.stringify({u,role,name:v.name||u,at:Date.now()}));SS.removeItem("qbsems_out");
  if(fb){fb.className="login-feedback success";fb.textContent="Login successful as "+role+". Opening the dashboard..."}
  setTimeout(()=>go("dashboard"),500)})});
})();
