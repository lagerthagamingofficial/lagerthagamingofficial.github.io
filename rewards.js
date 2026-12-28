/* Lagertha game logo tiles + Daily Reward + VIP + Tournament + Fast Support */
(function(){
"use strict";
var GAMES={
"Juwa":{i:"J",s:"777",c1:"#7C3AED",c2:"#F0B90B"},
"Milky Way":{i:"MW",s:"✦",c1:"#0EA5E9",c2:"#312E81"},
"Juwa 2.0":{i:"J2",s:"♛",c1:"#B45309",c2:"#111827"},
"Game Vault":{i:"GV",s:"⬢",c1:"#059669",c2:"#064E3B"},
"Fire Kirin":{i:"FK",s:"♨",c1:"#DC2626",c2:"#7C2D12"},
"Orion Stars":{i:"OS",s:"★",c1:"#2563EB",c2:"#581C87"},
"Panda Master":{i:"PM",s:"●",c1:"#16A34A",c2:"#111827"},
"River Sweeps":{i:"RS",s:"≈",c1:"#0891B2",c2:"#164E63"},
"Vegas Sweeps":{i:"VS",s:"◆",c1:"#DB2777",c2:"#500724"},
"Game Room":{i:"GR",s:"▶",c1:"#EA580C",c2:"#431407"},
"VBLink":{i:"VB",s:"⬡",c1:"#9333EA",c2:"#1E1B4B"}};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function badge(name,size){var g=GAMES[name]||{i:"LG",s:"◆",c1:"#374151",c2:"#111827"};size=size||64;
 return "<span aria-hidden='true' style='display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:"+size+"px;height:"+size+"px;border-radius:16px;background:linear-gradient(145deg,"+g.c1+","+g.c2+");border:2px solid rgba(240,185,11,.75);color:#fff;font-weight:1000;line-height:1;box-shadow:0 8px 20px rgba(0,0,0,.35)'>"
 +"<span style='font-size:"+(size*0.34)+"px;letter-spacing:.5px;text-shadow:0 2px 6px rgba(0,0,0,.6)'>"+g.i+"</span>"
 +"<span style='font-size:"+(size*0.22)+"px;color:#FDE68A;margin-top:3px'>"+g.s+"</span></span>"}
function tileCss(){if(document.getElementById("lgTileCss"))return;var st=document.createElement("style");st.id="lgTileCss";
 st.textContent=".lg-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;margin:10px 0}"
 +".lg-tile{min-height:118px;border:2px solid #474D57;border-radius:16px;background:#1E2329;color:#EAECEF;font-weight:900;font-size:15px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:12px 6px}"
 +".lg-tile:hover{border-color:#F0B90B}.lg-tile.on{border-color:#F0B90B;background:#2B3139;box-shadow:0 0 0 2px rgba(240,185,11,.35)}"
 +".lg-tile:focus-visible{outline:3px solid #F0B90B;outline-offset:2px}";
 document.head.appendChild(st)}
function transformSelect(sel){
 if(!sel||sel.dataset.lgTiles)return;
 var opts=[].map.call(sel.options,function(o){return o.text.trim()});
 var hits=opts.filter(function(o){return GAMES[o]}).length;
 if(hits<8)return;sel.dataset.lgTiles="1";
 var grid=document.createElement("div");grid.className="lg-tiles";grid.setAttribute("role","radiogroup");grid.setAttribute("aria-label","Choose game");
 opts.filter(function(o){return GAMES[o]}).forEach(function(name){
  var b=document.createElement("button");b.type="button";b.className="lg-tile"+(sel.value===name?" on":"");
  b.setAttribute("role","radio");b.setAttribute("aria-checked",sel.value===name?"true":"false");
  b.innerHTML=badge(name,58)+"<span>"+esc(name)+"</span>";
  b.onclick=function(){sel.value=name;sel.dispatchEvent(new Event("change",{bubbles:true}));
   grid.querySelectorAll(".lg-tile").forEach(function(x){x.classList.remove("on");x.setAttribute("aria-checked","false")});
   b.classList.add("on");b.setAttribute("aria-checked","true")};
  grid.appendChild(b)});
 sel.parentNode.insertBefore(grid,sel);sel.style.display="none";sel.setAttribute("aria-hidden","true");sel.tabIndex=-1;
}
function decorateCards(){
 document.querySelectorAll(".card.game").forEach(function(card){
  var h=card.querySelector("h3");if(!h||card.dataset.lgLogo)return;var name=h.textContent.trim();
  if(!GAMES[name])return;card.dataset.lgLogo="1";
  var icon=card.querySelector(".icon");if(icon)icon.innerHTML=badge(name,76);
 });
 document.querySelectorAll(".lg-gamegrid a[data-game]").forEach(function(a){
  if(a.dataset.lgLogo)return;a.dataset.lgLogo="1";
  a.innerHTML=badge(a.dataset.game,64)+"<br>"+esc(a.dataset.game)+"<br><span class='lg-ok'>Get account / Claim →</span>";
 });
}
function scan(){tileCss();document.querySelectorAll("select").forEach(transformSelect);decorateCards()}
/* Daily reward + VIP + tournament + support dashboard cards */
function depositTotal(){var h=store("lg_history")||[];var t=0;
 (Array.isArray(h)?h:[]).forEach(function(x){if(/deposit/i.test(x.type||""))t+=+x.amount||0});
 var p=store("lg_player")||{};return Math.max(t,+p.total_deposit||0)}
function vip(total){var L=[["Bronze",0,20],["Silver",100,25],["Gold",500,30],["Diamond",2000,40]];
 var cur=L[0],next=null;for(var i=0;i<L.length;i++){if(total>=L[i][1])cur=L[i];else{next=L[i];break}}
 return{cur:cur,next:next}}
function submitRecord(type,ref,details){
 var b=new URLSearchParams();b.append("entry.177036121",type);b.append("entry.2059074653",ref);b.append("entry.1470218985",details);
 fetch("https://api.lagerthagaming.cv/requests",{method:"POST",headers:{"Content-Type":"application/json"},
  body:JSON.stringify({type:type,reference:ref,details:details})}).catch(function(){
  fetch("https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse",{method:"POST",mode:"no-cors",body:b}).catch(function(){})});
}
var CARD="border:1px solid #474D57;border-radius:16px;padding:20px;margin:18px 0;background:#1E2329;color:#EAECEF";
var BIGBTN="min-height:60px;padding:14px 22px;border:0;border-radius:12px;background:#F0B90B;color:#111;font-weight:900;font-size:18px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center";
function dashboardCards(){
 var path=location.pathname;
 if(path.indexOf("/player-portal/dashboard/")!==0&&path!=="/player-portal/")return;
 if(document.getElementById("lgRewards"))return;
 var main=document.querySelector("main")||document.body;
 var daily=store("lg_daily_reward")||{last:"",streak:0,points:0};
 var today=new Date().toISOString().slice(0,10);
 var claimed=daily.last===today;
 var pts=[5,5,10,10,15,15,25];
 var nextPts=pts[Math.min(daily.streak,6)];
 var total=depositTotal(),v=vip(total);
 var pct=v.next?Math.min(100,Math.round(total/v.next[1]*100)):100;
 var s=document.createElement("section");s.id="lgRewards";s.style.cssText=CARD;
 s.innerHTML="<h2 style='margin:0 0 12px'>🎁 Rewards & VIP</h2>"
 +"<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px'>"
 +"<div style='background:#2B3139;border-radius:14px;padding:18px'><h3 style='margin:0 0 8px'>📅 Daily Reward</h3>"
 +"<p style='color:#B7BDC6'>Check in daily. Streak: <b style='color:#F0B90B'>"+daily.streak+" day(s)</b> · Points: <b style='color:#F0B90B'>"+daily.points+"</b><br>"
 +"Day rewards: 5, 5, 10, 10, 15, 15, 25 points. 50 points = $10 free play credit (max counted 50). Points are not cash. Daily budget cap applies — reward may pause when cap is reached.</p>"
 +(claimed?"<p style='font-weight:900;color:#0ECB81'>✅ Checked in today. Come back tomorrow!</p>"
   :"<button id='lgDailyBtn' style='"+BIGBTN+"'>✅ Check In — Get "+nextPts+" Points</button>")
 +"<p id='lgDailyMsg' aria-live='polite' style='font-weight:900'></p></div>"
 +"<div style='background:#2B3139;border-radius:14px;padding:18px'><h3 style='margin:0 0 8px'>👑 VIP — "+v.cur[0]+"</h3>"
 +"<p style='color:#B7BDC6'>Total deposits: <b style='color:#F0B90B'>$"+total.toFixed(2)+"</b><br>Your bonus level: <b>"+v.cur[2]+"%</b> regular bonus display. Support confirms bonus on each deposit.</p>"
 +"<div style='height:14px;background:#111827;border-radius:99px;overflow:hidden'><div style='height:100%;width:"+pct+"%;background:#F0B90B'></div></div>"
 +"<p style='color:#B7BDC6'>"+(v.next?("Next: <b>"+v.next[0]+"</b> at $"+v.next[1]+" deposits ("+v.next[2]+"% bonus)"):"Top level reached 🏆")+"<br>Bronze $0 · Silver $100 · Gold $500 · Diamond $2,000</p></div>"
 +"<div style='background:#2B3139;border-radius:14px;padding:18px'><h3 style='margin:0 0 8px'>🏆 Weekly Tournament</h3>"
 +"<p style='color:#B7BDC6'>Weekly leaderboard coming soon. Prize comes from player budget, announced before start. No guaranteed prize.</p>"
 +"<a href='/player-portal/tournament/' style='"+BIGBTN+"'>🏆 View Tournament</a></div>"
 +"<div style='background:#2B3139;border-radius:14px;padding:18px'><h3 style='margin:0 0 8px'>💬 Fast Support</h3>"
 +"<p style='color:#B7BDC6'>Reply target: within a few minutes in support hours. Message us:</p>"
 +"<div style='display:grid;gap:10px'><a target='_blank' rel='noopener' href='https://m.me/legerthagaming' style='"+BIGBTN+"'>💬 Messenger</a>"
 +"<a target='_blank' rel='noopener' href='https://t.me/lagerthagamingofficial' style='"+BIGBTN+"'>✈️ Telegram</a>"
 +"<a href='mailto:support@lagerthagaming.cv' style='"+BIGBTN+"'>✉️ Email Support</a></div></div>"
 +"</div>";
 main.appendChild(s);
 var btn=document.getElementById("lgDailyBtn");
 if(btn)btn.onclick=function(){
  var p=store("lg_player")||{};
  if(!p.player_code&&!p.email){document.getElementById("lgDailyMsg").textContent="Please log in / sign up first, then check in.";return}
  var y=new Date(Date.now()-86400000).toISOString().slice(0,10);
  daily.streak=(daily.last===y)?Math.min(daily.streak+1,7):1;
  var got=pts[daily.streak-1];daily.points+=got;daily.last=today;store("lg_daily_reward",daily);
  var ref="LG-DAILY-"+Math.random().toString(36).slice(2,8).toUpperCase();
  submitRecord("DAILY_REWARD",ref,["DAILY REWARD CHECK-IN","Reference: "+ref,
   "Player Code: "+(p.player_code||"-"),"Email/Gmail: "+(p.email||p.gmail||"-"),
   "Streak Day: "+daily.streak,"Points: "+got,"Total Points: "+daily.points,
   "Device ID: "+(localStorage.getItem("lg_device_id")||"-"),
   "Device Fingerprint: "+(localStorage.getItem("lg_device_fp")||"-"),
   "Rule: points not cash, 50 points = $10 free play max counted 50, daily budget cap, duplicate void"].join("\n"));
  btn.outerHTML="<p style='font-weight:900;color:#0ECB81'>✅ +"+got+" points! Streak "+daily.streak+" day(s). Come back tomorrow.</p>";
 };
}
function supportWidget(){return; /* mobile fix: duplicate floating Fast Support removed, single Support pill only */
 if(document.getElementById("lgFastSupport"))return;
 var a=document.createElement("a");a.id="lgFastSupport";a.href="https://m.me/legerthagaming";
 a.target="_blank";a.rel="noopener";a.textContent="💬 Fast Support";
 a.style.cssText="position:fixed;right:16px;bottom:150px;z-index:95;background:#0ECB81;color:#111;font-weight:900;padding:14px 18px;border-radius:99px;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.4)";
 document.body.appendChild(a);
}
function init(){scan();dashboardCards();supportWidget();
 new MutationObserver(function(){scan()}).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(init,350)});
else setTimeout(init,350);
window.lgGameBadge=badge;
})();
