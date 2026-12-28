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
