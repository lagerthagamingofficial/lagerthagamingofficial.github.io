/* Lagertha security layer (Lucas 2026-12-28): honeypot, bot signals,
   simple challenge after threshold (no captcha for legit first time),
   login history, new-device alert. Watcher anti-abuse engine is the
   real gate; this only sends honest signals with each record. */
(function(){
"use strict";
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse";
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function deviceId(){var d=localStorage.getItem("lg_device_id");if(!d){d="DEV-"+Math.random().toString(36).slice(2,10).toUpperCase();localStorage.setItem("lg_device_id",d)}return d}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

/* ---- bot signals ---- */
var pointers=0,formStart=0,challengePassed=false;
["pointerdown","touchstart","mousemove","keydown"].forEach(function(ev){
  document.addEventListener(ev,function(){pointers++},{passive:true})});
document.addEventListener("focusin",function(e){
  if(e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&!formStart)formStart=Date.now()});
function honeypotValue(){
  var el=document.querySelector(".lg-honeypot input");
  return el?el.value.trim():""}
function botLines(){
  var fill=formStart?Math.max(0,Date.now()-formStart):0;
  return ["Honeypot: "+(honeypotValue()||"-"),
    "Form Fill Ms: "+fill,
    "Pointer Events: "+pointers,
    "Headless: "+(/HeadlessChrome/i.test(navigator.userAgent)?"yes":"no"),
    "Webdriver: "+(navigator.webdriver?"yes":"no"),
    "Challenge: "+(challengePassed?"passed":"not-required")].join("\n");
}
/* append signals to every record submission (Form fallback + API intake) */
var origFetch=window.fetch.bind(window);
window.fetch=function(url,opts){
  var u=String(url&&url.url||url||"");
  try{
    if(opts&&opts.body&&u.indexOf("docs.google.com/forms")>-1){
      var b=opts.body;
      if(b instanceof URLSearchParams){
        var d=b.get("entry.1470218985")||"";
        if(d&&d.indexOf("Honeypot:")===-1){b.set("entry.1470218985",d+"\n"+botLines());opts.body=b}
      }
    }else if(opts&&opts.body&&u.indexOf("/requests")>-1&&typeof opts.body==="string"){
      var j=JSON.parse(opts.body);
      if(j.details&&j.details.indexOf("Honeypot:")===-1){
        j.details+="\n"+botLines();opts.body=JSON.stringify(j)}
    }
  }catch(e){}
  return origFetch(url,opts);
};

/* ---- honeypot field on every form (invisible to humans) ---- */
function addHoneypots(){
  document.querySelectorAll("form").forEach(function(f){
    if(f.querySelector(".lg-honeypot"))return;
    var w=document.createElement("div");w.className="lg-honeypot";w.setAttribute("aria-hidden","true");
    w.style.cssText="position:absolute;left:-9999px;top:-9999px;height:0;overflow:hidden";
    w.innerHTML='<label>Website<input name="lg_website" type="text" tabindex="-1" autocomplete="off"></label>';
    f.appendChild(w);
  });
}

/* ---- simple challenge after threshold ---- */
function attempts(){return store("lg_attempts")||[]}
function noteAttempt(){
  var now=Date.now(),a=attempts().filter(function(t){return now-t<3600000});
  a.push(now);store("lg_attempts",a);return a.length}
function challengeNeeded(){
  if(store("lg_security")&&store("lg_security").challenge_always)return true;
  var fill=formStart?Date.now()-formStart:99999;
  return fill<1500||attempts().filter(function(t){return Date.now()-t<3600000}).length>=3;
}
function showChallenge(done){
  var a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8);
  var m=document.createElement("div");m.id="lgChallenge";
  m.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.82);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px";
  m.innerHTML='<div style="background:#1E2329;color:#EAECEF;border:1px solid #F0B90B;border-radius:16px;padding:24px;max-width:380px;width:100%;text-align:center">'
    +'<h2 style="margin:0 0 8px">Quick verify 🛡️</h2>'
    +'<p style="color:#B7BDC6">One quick check so bots cannot spam claims.</p>'
    +'<p style="font-size:28px;font-weight:900">What is '+a+" + "+b+'?</p>'
    +'<input id="lgChallengeAns" inputmode="numeric" style="width:100%;padding:16px;font-size:22px;text-align:center;border-radius:12px;border:2px solid #474D57;background:#0B0E11;color:#fff;box-sizing:border-box">'
    +'<p id="lgChallengeErr" style="color:#F6465D;font-weight:800;display:none">Wrong answer, try again.</p>'
    +'<button id="lgChallengeBtn" style="width:100%;margin-top:14px;padding:16px;font-size:18px;font-weight:900;border:0;border-radius:12px;background:#F0B90B;color:#111;cursor:pointer">Verify → Continue</button></div>';
  document.body.appendChild(m);
  var ans=m.querySelector("#lgChallengeAns");ans.focus();
  function check(){
    if(parseInt(ans.value,10)===a+b){challengePassed=true;m.remove();done()}
    else{m.querySelector("#lgChallengeErr").style.display="block";ans.value="";ans.focus()}
  }
  m.querySelector("#lgChallengeBtn").onclick=check;
  ans.addEventListener("keydown",function(e){if(e.key==="Enter")check()});
}
document.addEventListener("submit",function(e){
  var f=e.target;if(!f||f.dataset.lgChallengeOk)return;
  noteAttempt();
  if(challengeNeeded()&&!challengePassed){
    e.preventDefault();e.stopPropagation();
    showChallenge(function(){f.dataset.lgChallengeOk="1";
      if(f.requestSubmit)f.requestSubmit();else f.submit()});
  }
},true);

/* ---- login history + new-device alert ---- */
function fingerprint(){
  var fp=localStorage.getItem("lg_device_fp");if(fp)return fp;
  try{
    var c=document.createElement("canvas");var x=c.getContext("2d");
    x.fillText("lagertha",2,2);
    var raw=[c.toDataURL(),screen.width+"x"+screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      navigator.language,navigator.hardwareConcurrency||""].join("|");
    var h=0;for(var i=0;i<raw.length;i++){h=((h<<5)-h+raw.charCodeAt(i))|0}
    fp="fp-"+(h>>>0).toString(16);localStorage.setItem("lg_device_fp",fp);
  }catch(e){fp="fp-unknown"}
  return fp;
}
function player(){return store("lg_player")||{}}
function recordLogin(){
  var p=player();if(!(p.email||p.gmail))return;
  var dev=deviceId(),known=store("lg_known_devices")||[];
  var isNew=known.length>0&&known.indexOf(dev)===-1;
  var sessKey="lg_login_recorded";
  if(sessionStorage.getItem(sessKey)===dev)return;
  sessionStorage.setItem(sessKey,dev);
  var hist=store("lg_login_history")||[];
  hist.unshift({ts:new Date().toISOString(),device:dev,
    fingerprint:fingerprint(),
    ip:(window.lgDevice&&window.lgDevice.ip)||"captured by server",
    page:location.pathname,new_device:isNew,
    ua:navigator.userAgent.slice(0,90)});
  store("lg_login_history",hist.slice(0,30));
  if(known.indexOf(dev)===-1){known.push(dev);store("lg_known_devices",known)}
  if(isNew){
    var settings=store("lg_security")||{};
    var ref="LG-SEC-"+Math.random().toString(36).slice(2,8).toUpperCase();
    var details=["SECURITY NEW DEVICE","Reference: "+ref,
      "Player Code: "+(p.player_code||"-"),
      "Email/Gmail: "+(p.email||p.gmail||"-"),"Phone: "+(p.phone||"-"),
      "Device ID: "+dev,"Device Fingerprint: "+fingerprint(),
      "IP: "+((window.lgDevice&&window.lgDevice.ip)||"captured by server"),
      "Time: "+new Date().toISOString(),
      "Action: new-device login alert, verify player if prize claimed"].join("\n");
    if(settings.new_device_alerts!==false){
      var b=new URLSearchParams();
      b.append("entry.177036121","SECURITY_NEW_DEVICE");
      b.append("entry.2059074653",ref);
      b.append("entry.1470218985",details);
      try{fetch(FORM,{method:"POST",mode:"no-cors",body:b})}catch(e){}
    }
    var banner=document.createElement("div");
    banner.style.cssText="background:#3a2a00;color:#ffe27a;border:1px solid #F0B90B;border-radius:12px;padding:14px 16px;margin:12px;font-weight:800";
    banner.innerHTML="🛡️ New device login detected. If this was not you, contact support now. "
      +'<a href="/player-portal/security/" style="color:#F0B90B">Security settings</a>';
    document.body.insertBefore(banner,document.body.firstChild);
  }
}
/* dashboard: security card link */
function dashboardCard(){
  if(location.pathname.indexOf("/player-portal/dashboard/")!==0)return;
  if(document.getElementById("lgSecurityCard"))return;
  var main=document.querySelector("main")||document.body;
  var s=document.createElement("section");s.id="lgSecurityCard";
  s.style.cssText="border:1px solid #F0B90B;border-radius:16px;padding:18px;margin:18px 0;background:#1E2329;color:#EAECEF";
  var hist=store("lg_login_history")||[];
  s.innerHTML="<h2 style='margin:0 0 8px'>🛡️ Security</h2>"
    +"<p style='color:#B7BDC6'>Login history: "+hist.length+" record(s) · "
    +"Known devices: "+(store("lg_known_devices")||[]).length+"</p>"
    +'<a href="/player-portal/security/" style="display:inline-block;background:#F0B90B;color:#111;font-weight:900;padding:14px 20px;border-radius:12px;text-decoration:none">Open Security Settings →</a>';
  main.appendChild(s);
}
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){addHoneypots();recordLogin();dashboardCard();
  new MutationObserver(addHoneypots).observe(document.body,{childList:true,subtree:true})});
window.lgSecurity={history:function(){return store("lg_login_history")||[]},
  knownDevices:function(){return store("lg_known_devices")||[]},
  deviceId:deviceId,fingerprint:fingerprint,esc:esc};
})();

/* ---- Verified Player auto-check + Chime cashout gate + invoice ---- */
(function(){
"use strict";
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse";
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var US=["AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","DC",
"Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];
function verification(){
  var p=store("lg_player")||{};
  var email=(p.email||p.gmail||"").trim();
  var phone=(p.phone||"").replace(/\D/g,"");
  var fb=(p.facebook_url||p.fb_url||"").trim();
  var ageOk=!!p.age21||sessionStorage.getItem("lagertha_age_verified")==="true"||
    (+localStorage.getItem("lagertha_age_verified_until")||0)>Date.now();
  var checks=[
    {key:"gmail",label:"Gmail",ok:/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)},
    {key:"phone",label:"Real phone number",ok:phone.length>=10&&phone.length<=15},
    {key:"state",label:"US state",ok:US.indexOf((p.state||"").trim())>-1},
    {key:"fb",label:"Facebook profile",ok:/facebook\.com\/.+/i.test(fb)},
    {key:"device",label:"Device fingerprint",ok:!!localStorage.getItem("lg_device_fp")||!!localStorage.getItem("lg_device_id")},
    {key:"age",label:"21+ confirmed",ok:ageOk},
    {key:"clean",label:"No duplicate/abuse flags",ok:!store("lg_abuse_flag")}
  ];
  var done=checks.filter(function(c){return c.ok}).length;
  return {verified:done===checks.length,done:done,total:checks.length,
          checks:checks,missing:checks.filter(function(c){return !c.ok}),player:p};
}
function checklistHtml(v){
  return "<ul style='list-style:none;padding:0;margin:10px 0;font-size:17px;line-height:2'>"+
    v.checks.map(function(c){return "<li>"+(c.ok?"✅":"⬜")+" "+esc(c.label)+"</li>"}).join("")+"</ul>"+
    (v.verified
      ?"<p style='font-size:20px;font-weight:900;color:#0ECB81'>✅ Verified Player</p>"
      :"<p style='font-size:18px;font-weight:900;color:#F0B90B'>Verified: "+v.done+"/"+v.total+" — complete the missing steps to unlock Chime cashout.</p>"+
       '<a href="/player-portal/security/" style="display:block;text-align:center;background:#F0B90B;color:#111;font-weight:900;font-size:19px;padding:18px;border-radius:12px;text-decoration:none;margin-top:10px">Complete Verification →</a>');
}
function invoiceHtml(inv){
  var rows=[["Player",inv.player],["Verified Player",inv.verified?"YES ✅":"NO"],
    ["Game",inv.game],["Game Username",inv.username],
    ["Cashout Amount","$"+Number(inv.amount).toFixed(2)],
    ["Chime Name",inv.chime_name],["Chime Tag",inv.chime_tag],
    ["Deposit Amount","$"+Number(inv.deposit).toFixed(2)],
    ["Wagering Rule",inv.wagering],["Reference",inv.ref],
    ["Date / Time",new Date(inv.ts).toLocaleString()],["Status",inv.status]];
  return '<div style="background:#07070d;color:#fff;font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:32px 28px;border-radius:12px">'
    +'<div style="text-align:center;color:#c4cdeb;letter-spacing:3px">LAGERTHA GAMING</div>'
    +'<div style="text-align:center;font-size:56px;font-weight:bold;margin:14px 0 4px">$'+Number(inv.amount).toFixed(2)+'</div>'
    +'<div style="text-align:center;color:#ff7a18;font-weight:bold;letter-spacing:2px">CASHOUT INVOICE</div>'
    +'<table style="width:100%;border-collapse:collapse;margin-top:24px">'
    +rows.map(function(r){return '<tr><td style="padding:8px 0;color:#9aa3c7;font-size:13px;letter-spacing:1px">'+esc(r[0]).toUpperCase()+'</td><td style="padding:8px 0;font-weight:bold;text-align:right">'+esc(r[1]||"-")+'</td></tr>'}).join("")
    +'</table><p style="color:#9aa3c7;line-height:1.7">Pending Review — no auto payment. Payment only after approval + Final Received verification. First mistake: we inform you, 1 correction chance.<br>21+ only. Play responsibly.<br>Support: support@lagerthagaming.cv</p></div>';
}
function downloadInvoice(inv){
  var blob=new Blob(["<!doctype html><html><body style='background:#0B0E11'>"+invoiceHtml(inv)+"</body></html>"],{type:"text/html"});
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="invoice-"+inv.ref+".html";a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
}
function showInvoice(inv){
  var m=document.createElement("div");
  m.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.88);z-index:9998;overflow:auto;padding:18px";
  m.innerHTML=invoiceHtml(inv)
    +'<div style="max-width:560px;margin:16px auto;display:grid;gap:12px">'
    +'<button id="lgInvDl" style="height:64px;border:0;border-radius:12px;background:#F0B90B;color:#111;font-size:19px;font-weight:900;cursor:pointer">⬇ Download Invoice</button>'
    +'<button id="lgInvClose" style="height:60px;border:1px solid #474D57;border-radius:12px;background:#2B3139;color:#fff;font-size:18px;font-weight:800;cursor:pointer">Close — Status: Pending Review</button></div>';
  document.body.appendChild(m);
  m.querySelector("#lgInvDl").onclick=function(){downloadInvoice(inv)};
  m.querySelector("#lgInvClose").onclick=function(){m.remove()};
}
function wagering(dep,amt){
  var mult=dep>=51?3:5,max=dep>=51?1000:500;
  return {mult:mult,max:max,required:dep*mult,
    text:"$"+(dep*mult).toLocaleString()+" ("+mult+"x the deposit amount), max cashout $"+max.toLocaleString(),
    over:amt>max};
}
function cashoutGate(){
  var sec=document.getElementById("cashout");if(!sec||document.getElementById("lgVerifiedCard"))return;
  var v=verification();
  var card=document.createElement("section");card.id="lgVerifiedCard";
  card.style.cssText="border:1px solid #F0B90B;border-radius:16px;padding:20px;margin:18px 0;background:#1E2329;color:#EAECEF";
  card.innerHTML="<h2 style='margin:0'>🛡️ Verified Player Check</h2>"+checklistHtml(v)
    +"<p style='color:#B7BDC6'>Only a Verified Player (real person, real phone) can request cashout to Chime.</p>";
  sec.parentNode.insertBefore(card,sec);
  /* Chime fields inside cashout section */
  if(!document.getElementById("cchimeName")){
    var d=document.createElement("div");
    d.innerHTML='<label>Cashout Type *</label><select id="ccashType"><option>Deposit winnings</option><option value="FREE_PLAY_CASHOUT">Free play $3 win</option><option value="WHEEL_CASHOUT">Wheel free play win</option><option value="REFERRAL_CASHOUT">Referral 30% credit win</option><option>Bonus</option></select>'
      +'<label>Original Deposit Date</label><input id="cdepDate" type="date">'
      +'<label>Original Deposit Method</label><select id="cdepMethod"><option>Chime</option><option>BTC</option><option>Free Play (no deposit)</option><option>Wheel Prize (no deposit)</option><option>Referral Credit (no deposit)</option></select>'
      +'<label>Load Proof (invoice reference / loaded screenshot note)</label><input id="cloadProof" placeholder="Invoice reference or loaded proof">'
      +'<label>Bonus Applied ($)</label><input id="cbonus" type="number" min="0" placeholder="0">'
      +'<label>Wagering Done ($)</label><input id="cwagerDone" type="number" min="0" placeholder="How much you have wagered">'
      +'<label>Chime Name *</label><input id="cchimeName" placeholder="Name on your Chime account" autocomplete="name">'
      +'<label>Chime Tag *</label><input id="cchimeTag" placeholder="$YourChimeTag">'
      +'<p id="lgWagerMsg" style="font-weight:800;color:#F0B90B"></p>'
      +'<p id="lgCashMsg" aria-live="polite" style="font-weight:900"></p>';
    var btn=sec.querySelector("button");
    if(btn&&btn.parentNode)btn.parentNode.insertBefore(d,btn);else sec.appendChild(d);
  }
  function wagerMsg(){
    var typeEl=document.getElementById("ccashType");
    var el0=document.getElementById("lgWagerMsg");
    if(typeEl&&typeEl.value==="REFERRAL_CASHOUT"&&el0){
      var rb=+((document.getElementById("cbonus")||{}).value||0);
      var amtR=+((document.getElementById("camt")||{}).value||0);
      el0.textContent=rb>0?("Referral rule: wager 3x bonus = $"+(rb*3).toLocaleString()+", max cashout 5x bonus = $"+(rb*5).toLocaleString()+". No extra bonus stacks on referral credit."+(amtR>rb*5?" ⚠️ amount over $"+(rb*5).toLocaleString()+" max, please lower it (1 correction chance).":""))
        :"Referral rule: enter your referral bonus amount below. Wager 3x the bonus, max cashout 5x the bonus. Example: $30 bonus → wager $90 → max $150.";
      el0.style.color=(rb>0&&amtR>rb*5)?"#F6465D":"#F0B90B";return}
    if(typeEl&&(typeEl.value==="FREE_PLAY_CASHOUT"||typeEl.value==="WHEEL_CASHOUT")&&el0){
      var amt0=+((document.getElementById("camt")||{}).value||0);
      el0.textContent="Free play rule: reach 50 points to redeem $10 (20%), max counted points 50, max cashout $10."+(amt0>10?" ⚠️ amount over $10 max, please lower it (1 correction chance).":"");
      el0.style.color=amt0>10?"#F6465D":"#F0B90B";return}
    var dep=+((document.getElementById("cdeposit")||{}).value||0);
    var amt=+((document.getElementById("camt")||{}).value||0);
    var el=document.getElementById("lgWagerMsg");if(!el)return;
    if(dep>=5){var w=wagering(dep,amt);
      el.textContent="Wagering rule: wager "+w.text+(w.over?" — ⚠️ amount over max, please lower it (1 correction chance, not blocked).":"");
      el.style.color=w.over?"#F6465D":"#F0B90B";}
    else el.textContent="Wagering: $5–$50 deposit → wager 5x the deposit amount, max $500 · $51+ → wager 3x, max $1,000.";
  }
  ["cdeposit","camt","ccashType","cbonus"].forEach(function(id){var el=document.getElementById(id);
    if(el){el.addEventListener("input",wagerMsg);el.addEventListener("change",wagerMsg)}});wagerMsg();
  /* intercept cashout submit */
  document.addEventListener("click",function(e){
    var btn=e.target.closest?e.target.closest("button"):null;if(!btn)return;
    if((btn.textContent||"").indexOf("Cashout Request")===-1)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var msg=document.getElementById("lgCashMsg");
    var v2=verification();
    if(!v2.verified){
      msg.textContent="⬜ Not verified yet ("+v2.done+"/"+v2.total+"). Missing: "+
        v2.missing.map(function(c){return c.label}).join(", ")+". Tap Complete Verification above.";
      msg.style.color="#F6465D";
      card.scrollIntoView({behavior:"smooth",block:"center"});return;
    }
    var amt=+document.getElementById("camt").value||0;
    var dep=+document.getElementById("cdeposit").value||0;
    var user=document.getElementById("caccount").value.trim();
    var depRef=document.getElementById("cref").value.trim();
    var game=document.getElementById("cgame").value;
    var chimeName=document.getElementById("cchimeName").value.trim();
    var chimeTag=document.getElementById("cchimeTag").value.trim();
    if(chimeTag&&chimeTag[0]!=="$")chimeTag="$"+chimeTag;
    var cashType0=document.getElementById("ccashType").value;
    var isFree=cashType0==="FREE_PLAY_CASHOUT"||cashType0==="WHEEL_CASHOUT";
    var isRef=cashType0==="REFERRAL_CASHOUT";
    var refBonus=+document.getElementById("cbonus").value||0;
    var wagerDone0=+document.getElementById("cwagerDone").value||0;
    var w=isFree?{mult:0,max:10,required:50,over:amt>10,
      text:"Reach 50 points to redeem $10 (20%), max counted points 50, max cashout $10"}
      :isRef?{mult:3,max:refBonus*5,required:refBonus*3,over:amt>refBonus*5,
      text:"Referral: wager 3x bonus ($"+(refBonus*3).toLocaleString()+"), max cashout 5x bonus ($"+(refBonus*5).toLocaleString()+"), no extra bonus stacking"}
      :wagering(dep,amt),bad=[];
    if(!(amt>0))bad.push("cashout amount");
    if(!user)bad.push("game username");
    if(!depRef)bad.push("reference number");
    if(!isFree&&!isRef&&dep<5)bad.push("deposit amount (min $5)");
    if(isRef&&!(refBonus>0))bad.push("referral bonus amount");
    if(isRef&&refBonus>0&&wagerDone0<refBonus*3)bad.push("wagering not complete: wager 3x bonus = $"+(refBonus*3).toLocaleString()+" (you entered $"+wagerDone0.toLocaleString()+")");
    var loadProof=document.getElementById("cloadProof").value.trim();
    if((isFree||isRef)&&!loadProof)bad.push("load proof (invoice / referral credit reference)");
    if(!chimeName)bad.push("Chime name");
    if(!/^\$[A-Za-z][A-Za-z0-9\-]{2,}$/.test(chimeTag))bad.push("valid $Chime tag");
    if(w.over)bad.push("amount over max $"+w.max.toLocaleString()+(isRef?" (5x referral bonus)":" for your deposit"));
    if(bad.length){
      msg.textContent="Please fix: "+bad.join(", ")+". First mistake — you get 1 correction chance, not blocked.";
      msg.style.color="#F6465D";return;
    }
    var p=v2.player;
    var ref="LG-CASH-"+Math.random().toString(36).slice(2,8).toUpperCase();
    var cashType=document.getElementById("ccashType").value;
    var depDate=document.getElementById("cdepDate").value;
    var depMethod=document.getElementById("cdepMethod").value;
    var bonusAmt=+document.getElementById("cbonus").value||0;
    var wagerDone=+document.getElementById("cwagerDone").value||0;
    var inv={ref:ref,player:p.name||p.email||"-",verified:true,amount:amt,
      cash_type:cashType,deposit_date:depDate,deposit_method:depMethod,
      bonus:bonusAmt,wagering_done:wagerDone,
      chime_name:chimeName,chime_tag:chimeTag,game:game,username:user,
      deposit:dep,deposit_ref:depRef,wagering:w.text,
      status:"Pending Review",ts:new Date().toISOString()};
    var details=["CASHOUT REQUEST","Reference: "+ref,
      "Deposit Reference: "+depRef,
      "Player Code: "+(p.player_code||"-"),
      "Name: "+(p.name||"-"),"Email/Gmail: "+(p.email||p.gmail||"-"),
      "Phone: "+(p.phone||"-"),"US State: "+(p.state||"-"),
      "Facebook Profile: "+(p.facebook_url||p.fb_url||"-"),
      "Verified Player: YES",
      "Amount: $"+amt,"Deposit Amount: $"+dep,
      "Cashout Type: "+cashType,
      "Original Claim Reference: "+depRef,
      "Load Proof: "+(loadProof||"-"),
      "Original Deposit Date: "+(depDate||"-"),
      "Original Deposit Method: "+depMethod,
      "Bonus Applied: $"+bonusAmt,
      (cashType==="REFERRAL_CASHOUT"?"Referral Rule: 30% credit, load verified, NO extra bonus stacking, wager 3x bonus, max cashout 5x bonus":"Bonus Stacking: n/a"),
      "Wagering Rule: "+w.text,
      "Wagering Done: $"+wagerDone,
      "Verified Checklist: Gmail/phone/state/Facebook/device/21+/no-abuse all passed",
      "Game: "+game,"Game Username: "+user,
      "Chime Name: "+chimeName,"Chime Tag: "+chimeTag,
      "Device ID: "+(localStorage.getItem("lg_device_id")||"-"),
      "Device Fingerprint: "+(localStorage.getItem("lg_device_fp")||"-"),
      "Status: Pending Review - NO auto payment, Lucas/shifter approval + Final Received verify pachi matra Chime payment",
      "Invoice: cashout invoice created, Signal Deposit Verification queue"].join("\n");
    var b=new URLSearchParams();
    b.append("entry.177036121","CASHOUT");b.append("entry.2059074653",ref);
    b.append("entry.1470218985",details);
    fetch(FORM,{method:"POST",mode:"no-cors",body:b}).catch(function(){});
    var invs=store("lg_invoices")||[];invs.unshift(inv);store("lg_invoices",invs.slice(0,30));
    var email=(p.email||p.gmail||"").toLowerCase();
    if(email){var hist=store("lg_history_"+email)||[];
      hist.unshift({type:"Cashout",amount:amt,game:game,reference:ref,status:"Pending Review",ts:inv.ts});
      store("lg_history_"+email,hist.slice(0,50));}
    msg.textContent="✅ Cashout request sent! Invoice "+ref+" — Status: Pending Review. We verify, then pay to your Chime. No auto payment.";
    msg.style.color="#0ECB81";
    showInvoice(inv);
  },true);
}
function dashboardVerified(){
  if(location.pathname.indexOf("/player-portal/dashboard/")!==0)return;
  var card=document.getElementById("lgSecurityCard");
  var v=verification();
  if(card&&!document.getElementById("lgVerifiedBadge")){
    var d=document.createElement("div");d.id="lgVerifiedBadge";
    d.innerHTML=checklistHtml(v);card.appendChild(d);
  }
  var main=document.querySelector("main")||document.body;
  var invs=store("lg_invoices")||[];
  if(invs.length&&!document.getElementById("lgMyInvoices")){
    var s=document.createElement("section");s.id="lgMyInvoices";
    s.style.cssText="border:1px solid #2B3139;border-radius:16px;padding:18px;margin:18px 0;background:#1E2329;color:#EAECEF";
    s.innerHTML="<h2 style='margin:0 0 10px'>🧾 My Invoices</h2>"+invs.map(function(inv,i){
      return "<p style='display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap'><span><b>"+esc(inv.ref)+"</b> · $"+Number(inv.amount).toFixed(2)+" · "+esc(inv.status)+"</span>"
        +"<button data-inv='"+i+"' style='background:#F0B90B;color:#111;font-weight:900;border:0;border-radius:10px;padding:10px 16px;cursor:pointer'>⬇ Download</button></p>"}).join("");
    main.appendChild(s);
    s.querySelectorAll("[data-inv]").forEach(function(b){
      b.onclick=function(){downloadInvoice(invs[+b.dataset.inv])}});
  }
}
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){cashoutGate();setTimeout(dashboardVerified,400)});
window.lgSecurity=window.lgSecurity||{};
window.lgSecurity.verification=verification;
window.lgSecurity.checklistHtml=checklistHtml;
})();

/* ---- Referral balance card (30% after Final Received verification) ---- */
(function(){
"use strict";
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function referralCard(){
  var path=location.pathname;
  if(path.indexOf("/player-portal/dashboard/")!==0&&path.indexOf("/player-portal/referral/")!==0)return;
  if(document.getElementById("lgReferralBalance"))return;
  var p=store("lg_player")||{};
  var code=p.player_code||localStorage.getItem("lg_referral_code")||"";
  if(!code&&window.lgSecurity){code="LG-P-"+Math.random().toString(36).slice(2,8).toUpperCase();
    localStorage.setItem("lg_referral_code",code)}
  var link="https://lagerthagaming.cv/player-portal/signup/?ref="+encodeURIComponent(code);
  var bal=store("lg_referral_balance")||{invited:0,pending:0,verified_deposits:0,
    earned:0,pending_bonus:0,paid:0,history:[]};
  var main=document.querySelector("main")||document.body;
  var s=document.createElement("section");s.id="lgReferralBalance";
  s.style.cssText="border:1px solid #F0B90B;border-radius:16px;padding:20px;margin:18px 0;background:#1E2329;color:#EAECEF";
  var hist=(bal.history||[]).map(function(h){
    return "<tr><td>"+esc(h.date||"-")+"</td><td>"+esc(h.invited||"-")+"</td><td>$"+
      Number(h.deposit||0).toFixed(2)+"</td><td>$"+Number(h.bonus||0).toFixed(2)+
      "</td><td>"+esc(h.status||"Pending")+"</td></tr>"}).join("");
  s.innerHTML="<h2 style='margin:0 0 8px'>🤝 Referral Balance — 30%</h2>"
    +"<p style='color:#B7BDC6'>Invite friends. You earn <b>30% credit</b> only after their deposit is <b>Final Received</b>, identity verified, with your own Chime tag. <b>Request load to any game</b> below — we verify, then load. <b>No extra bonus stacks</b> on referral credit. Cashout: <b>wager 3x bonus, max cashout 5x bonus</b> (example $30 → wager $90 → max $150). Duplicate/self-referral blocked.</p>"
    +"<label style='font-weight:800'>Your referral link</label>"
    +"<div style='display:flex;gap:10px;flex-wrap:wrap;margin:8px 0'>"
    +"<input id='lgRefLink' readonly value='"+esc(link)+"' style='flex:1 1 260px;height:60px;padding:0 14px;font-size:16px;border-radius:10px;border:2px solid #474D57;background:#2B3139;color:#fff'>"
    +"<button id='lgRefCopy' style='height:60px;padding:0 22px;border:0;border-radius:10px;background:#F0B90B;color:#111;font-weight:900;font-size:17px;cursor:pointer'>📋 Copy Link</button></div>"
    +"<p>Your code: <b>"+esc(code)+"</b></p>"
    +"<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:14px 0'>"
    +[["Invited",bal.invited],["Pending",bal.pending],
       ["Verified Deposits",bal.verified_deposits],
       ["30% Earned","$"+Number(bal.earned||0).toFixed(2)],
       ["Bonus Pending","$"+Number(bal.pending_bonus||0).toFixed(2)],
       ["Bonus Paid","$"+Number(bal.paid||0).toFixed(2)]].map(function(x){
        return "<div style='background:#2B3139;border-radius:12px;padding:16px;text-align:center'><div style='font-size:26px;font-weight:900;color:#F0B90B'>"+esc(x[1])+"</div><div style='color:#B7BDC6'>"+esc(x[0])+"</div></div>"}).join("")
    +"</div>"
    +"<h3 style='margin:18px 0 8px'>🎮 Request Referral Load — any game</h3>"
    +"<p style='color:#B7BDC6'>Choose game + username + amount. System verifies your referral balance, then loads. No extra bonus stacks on referral credit.</p>"
    +"<div style='display:grid;gap:10px'>"
    +"<select id='lgRefGame' style='height:60px;font-size:17px;border-radius:10px;border:2px solid #474D57;background:#2B3139;color:#fff;padding:0 12px'>"
    +["Juwa","Milky Way","Juwa 2.0","Game Vault","Fire Kirin","Orion Stars","Panda Master","River Sweeps","Vegas Sweeps","Game Room","VBLink"].map(function(g){return "<option>"+g+"</option>"}).join("")+"</select>"
    +"<input id='lgRefUser' placeholder='Game username *' style='height:60px;font-size:17px;border-radius:10px;border:2px solid #474D57;background:#2B3139;color:#fff;padding:0 14px'>"
    +"<input id='lgRefAmt' type='number' min='1' placeholder='Referral credit amount ($) *' style='height:60px;font-size:17px;border-radius:10px;border:2px solid #474D57;background:#2B3139;color:#fff;padding:0 14px'>"
    +"<button id='lgRefLoad' style='height:64px;border:0;border-radius:12px;background:#F0B90B;color:#111;font-weight:900;font-size:19px;cursor:pointer'>Next → Request Load</button>"
    +"<p id='lgRefMsg' aria-live='polite' style='font-weight:900'></p></div>"
    +(hist?"<table style='width:100%;border-collapse:collapse;font-size:15px'><tr><th style='text-align:left;padding:8px'>Date</th><th style='text-align:left;padding:8px'>Invited</th><th style='text-align:left;padding:8px'>Deposit</th><th style='text-align:left;padding:8px'>30% Bonus</th><th style='text-align:left;padding:8px'>Status</th></tr>"+hist+"</table>"
          :"<p style='color:#B7BDC6'>No referral yet. Share your link — balance appears here after your friend's deposit is Final Received and verified.</p>");
  main.appendChild(s);
  document.getElementById("lgRefCopy").onclick=function(){
    var el=document.getElementById("lgRefLink");el.select();
    if(navigator.clipboard)navigator.clipboard.writeText(el.value);
    this.textContent="✅ Copied";
  };
  document.getElementById("lgRefLoad").onclick=function(){
    var game=document.getElementById("lgRefGame").value;
    var user=document.getElementById("lgRefUser").value.trim();
    var amt=+document.getElementById("lgRefAmt").value||0;
    var msg=document.getElementById("lgRefMsg");
    if(!user||!(amt>0)){msg.textContent="Please fill game username + amount. First mistake — 1 correction chance.";msg.style.color="#F6465D";return}
    var ref="LG-REFLOAD-"+Math.random().toString(36).slice(2,8).toUpperCase();
    var details=["REFERRAL LOAD REQUEST","Reference: "+ref,
      "Player Code: "+(p.player_code||code),"Name: "+(p.name||"-"),
      "Email/Gmail: "+(p.email||p.gmail||"-"),"Phone: "+(p.phone||"-"),
      "Game: "+game,"Game Username: "+user,"Referral Credit Amount: $"+amt,
      "Referral Rule: 30% credit, verify balance then load to any game, NO extra bonus stacking, cashout wager 3x bonus max 5x bonus",
      "Device ID: "+(localStorage.getItem("lg_device_id")||"-"),
      "Device Fingerprint: "+(localStorage.getItem("lg_device_fp")||"-"),
      "Status: Pending verification - load only after referral balance verified"].join("\n");
    var b=new URLSearchParams();
    b.append("entry.177036121","REFERRAL_LOAD");b.append("entry.2059074653",ref);
    b.append("entry.1470218985",details);
    fetch("https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse",{method:"POST",mode:"no-cors",body:b}).catch(function(){});
    msg.textContent="✅ Load request sent! Reference "+ref+" — we verify your referral balance, then load to "+game+". Cashout later: wager 3x, max 5x.";
    msg.style.color="#0ECB81";
  };
}
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){setTimeout(referralCard,450)});
})();

/* ---- Referral growth: share buttons, QR, leaderboard, invite prompt, landing ---- */
(function(){
"use strict";
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function myCode(){var p=store("lg_player")||{};var c=p.player_code||localStorage.getItem("lg_referral_code")||"";
  if(!c){c="LG-P-"+Math.random().toString(36).slice(2,8).toUpperCase();localStorage.setItem("lg_referral_code",c)}return c}
function myLink(){return "https://lagerthagaming.cv/player-portal/signup/?ref="+encodeURIComponent(myCode())}
function shareMsg(){return "Join Lagertha Gaming, get $3 free play + 100% signup bonus. USA 21+ "+myLink()}
var BTN="display:flex;align-items:center;justify-content:center;min-height:60px;padding:14px 18px;border-radius:12px;font-weight:900;font-size:17px;text-decoration:none;color:#fff;border:0;cursor:pointer;text-align:center";
function shareHtml(idp){
  var link=myLink(),msg=shareMsg(),e=encodeURIComponent;
  return "<h3 style='margin:18px 0 8px'>📣 Invite Friends — Earn 30%</h3>"
  +"<p style='color:#B7BDC6'>Share your link. You earn <b>30% credit</b> after your friend's deposit is Final Received and verified. No guaranteed winnings — play responsibly, USA 21+.</p>"
  +"<div style='background:#2B3139;border-radius:12px;padding:14px;margin:10px 0;color:#EAECEF'>"+esc(msg)+"</div>"
  +"<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px'>"
  +"<a style='"+BTN+";background:#1877F2' target='_blank' rel='noopener' href='https://www.facebook.com/sharer/sharer.php?u="+e(link)+"&quote="+e(msg)+"'>📘 Facebook</a>"
  +"<a style='"+BTN+";background:#0084FF' href='fb-messenger://share/?link="+e(link)+"'>💬 Messenger</a>"
  +"<a style='"+BTN+";background:#25D366;color:#111' target='_blank' rel='noopener' href='https://wa.me/?text="+e(msg)+"'>🟢 WhatsApp</a>"
  +"<a style='"+BTN+";background:#229ED9' target='_blank' rel='noopener' href='https://t.me/share/url?url="+e(link)+"&text="+e(msg)+"'>✈️ Telegram</a>"
  +"<button id='"+idp+"Copy' style='"+BTN+";background:#F0B90B;color:#111'>📋 Copy Link</button>"
  +"<button id='"+idp+"CopyMsg' style='"+BTN+";background:#474D57'>✉️ Copy Message</button></div>"
  +"<div style='text-align:center;margin:16px 0'><img alt='QR code for your referral link' width='200' height='200' style='background:#fff;padding:10px;border-radius:14px' src='https://api.qrserver.com/v1/create-qr-code/?size=220x220&data="+e(link)+"'>"
  +"<p style='color:#B7BDC6'>📱 Friend scans QR → signup with your code <b>"+esc(myCode())+"</b></p></div>";
}
function wireCopy(idp){
  var a=document.getElementById(idp+"Copy"),b=document.getElementById(idp+"CopyMsg");
  function cp(btn,text){if(navigator.clipboard)navigator.clipboard.writeText(text);btn.textContent="✅ Copied"}
  if(a)a.onclick=function(){cp(a,myLink())};
  if(b)b.onclick=function(){cp(b,shareMsg())};
}
function leaderboard(){
  if(document.getElementById("lgRefBoard"))return;
  var bal=store("lg_referral_balance")||{invited:0,pending:0,verified_deposits:0,earned:0,pending_bonus:0,paid:0,history:[]};
  var main=document.querySelector("main")||document.body;
  var s=document.createElement("section");s.id="lgRefBoard";
  s.style.cssText="border:1px solid #474D57;border-radius:16px;padding:20px;margin:18px 0;background:#1E2329;color:#EAECEF";
  var hist=(bal.history||[]).length
    ? "<p style='color:#B7BDC6'>Invite history is in your Referral Balance card above.</p>"
    : "<p style='color:#B7BDC6'>No invites yet. Share your link above — invites show here as Pending, then Verified after deposit.</p>";
  s.innerHTML="<h2 style='margin:0 0 8px'>🏆 Referral Leaderboard</h2>"
  +"<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:12px 0'>"
  +[["Your Invites",bal.invited||0],["Pending",bal.pending||0],["Verified",bal.verified_deposits||0],
     ["30% Earned","$"+Number(bal.earned||0).toFixed(2)]].map(function(x){
      return "<div style='background:#2B3139;border-radius:12px;padding:16px;text-align:center'><div style='font-size:26px;font-weight:900;color:#F0B90B'>"+esc(x[1])+"</div><div style='color:#B7BDC6'>"+esc(x[0])+"</div></div>"}).join("")
  +"</div>"+hist
  +"<h3 style='margin:16px 0 8px'>Top Referrers</h3>"
  +"<p style='color:#B7BDC6'>🏁 Leaderboard starts soon — be the first top referrer. Invite friends and earn 30% after their verified deposit.</p>";
  main.appendChild(s);
}
function addShareToCard(tries){
  var card=document.getElementById("lgReferralBalance");
  if(!card){if(tries>0)setTimeout(function(){addShareToCard(tries-1)},400);return}
  if(document.getElementById("lgRefShare"))return;
  var d=document.createElement("div");d.id="lgRefShare";d.innerHTML=shareHtml("lgShare");
  card.appendChild(d);wireCopy("lgShare");leaderboard();
}
function invitePrompt(){
  if(document.getElementById("lgInvitePrompt"))return;
  var main=document.querySelector("main")||document.body;
  var s=document.createElement("section");s.id="lgInvitePrompt";
  s.style.cssText="border:1px solid #F0B90B;border-radius:16px;padding:20px;margin:18px 0;background:#1E2329;color:#EAECEF";
  s.innerHTML="<h2 style='margin:0 0 8px'>🎉 Invite Friends — Earn 30%</h2>"+shareHtml("lgInv");
  main.appendChild(s);wireCopy("lgInv");
  s.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function watchSuccess(){
  var done=false;
  function check(){
    if(done)return;
    var t=document.body.innerText||"";
    if(/request sent|Pending Review|deposit.*received|✅.*sent|invoice/i.test(t)&&
       /(sent|Pending Review|received)/i.test(t)){done=true;invitePrompt()}
  }
  new MutationObserver(check).observe(document.body,{childList:true,subtree:true,characterData:true});
}
function landing(){
  var q=new URLSearchParams(location.search);
  var ref=(q.get("ref")||"").trim().toUpperCase();
  if(!ref)ref=localStorage.getItem("lg_inviter_code")||"";
  if(!ref)return;
  localStorage.setItem("lg_inviter_code",ref);
  localStorage.setItem("lg_agent_code",ref);
  if(document.getElementById("lgRefWelcome"))return;
  var main=document.querySelector("main")||document.body;
  var d=document.createElement("div");d.id="lgRefWelcome";
  d.style.cssText="border:1px solid #F0B90B;border-radius:16px;padding:18px;margin:16px 0;background:#1E2329;color:#EAECEF;text-align:center";
  d.innerHTML="<div style='font-size:22px;font-weight:900'>🎉 You were invited to Lagertha Gaming!</div>"
  +"<p style='color:#B7BDC6'>Inviter code: <b style='color:#F0B90B'>"+esc(ref)+"</b> · Get <b>$3 free play + 100% signup bonus</b>. USA 21+ only, where eligible. No guaranteed winnings.</p>"
  +"<p style='color:#B7BDC6'>Create your free account below — your invite code is already saved.</p>";
  main.insertBefore(d,main.firstChild);
  var ag=document.getElementById("sagent");if(ag&&!ag.value)ag.value=ref;
}
function init(){
  var path=location.pathname;
  landing();
  if(path.indexOf("/player-portal/dashboard/")===0||path.indexOf("/player-portal/referral/")===0)addShareToCard(10);
  if(path.indexOf("/player-portal/deposit/")===0||path.indexOf("/player-portal/cashout/")===0)watchSuccess();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(init,500)});
else setTimeout(init,500);
})();
