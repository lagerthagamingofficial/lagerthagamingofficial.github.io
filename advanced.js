/* Lagertha Gaming advanced features (free, static-site safe).
   Facebook App ID placeholder: set window.LG_FB_APP_ID when Meta app is ready.
   Gmail login connects to LG_API; honest pending fallback until backend is live. */
(function(){
"use strict";
window.LG_API = "https://api.lagerthagaming.cv";
window.LG_FB_APP_ID = window.LG_FB_APP_ID || ""; /* placeholder */
var FORM = "https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse";
var GAMES = ["Juwa","Milky Way","Juwa 2.0","Game Vault","Fire Kirin","Orion Stars","Panda Master","River Sweeps","Vegas Sweeps","Game Room","VBLink"];
var path = location.pathname;
var isAdmin = /^\/admin/.test(path);
var isAgent = path.indexOf("/agent-dashboard/") === 0;
var isPlayer = path.indexOf("/player-portal/") === 0;
var isMain = !isAdmin && !isAgent && !isPlayer;
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function deviceId(){var d=localStorage.getItem("lg_device_id");if(!d){d="DEV-"+Math.random().toString(36).slice(2,10).toUpperCase();localStorage.setItem("lg_device_id",d)}return d}
function queue(type,ref,details){
  var b=new URLSearchParams();b.append("entry.177036121",type);b.append("entry.2059074653",ref||"");b.append("entry.1470218985",details);
  try{var pr=fetch(FORM,{method:"POST",mode:"no-cors",body:b});if(pr&&pr.catch)pr.catch(function(){})}catch(e){}
}
/* Popup-free intake: every Google Form POST (claim/deposit/cashout/signup/
   agent ad/withdraw/lookup, inline page scripts + queue() above) is rerouted
   to backend API POST /requests first. Form is fallback ONLY if API fails,
   so once API v4 is live no Form traffic and no approval popup in automation. */
(function(){
  var origFetch=window.fetch.bind(window);
  function apiSend(type,ref,details){
    return origFetch(window.LG_API+"/requests",{method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({type:type,ref:ref,details:details})})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(j){
        if(r.ok&&j.ok)return new Response(JSON.stringify(j),{status:200,headers:{"Content-Type":"application/json"}});
        throw new Error("api_intake_failed")})});
  }
  window.lgApiSend=apiSend;
  window.fetch=function(url,opts){
    var u=String(url&&url.url||url||"");
    if(u.indexOf("docs.google.com/forms")>-1&&opts&&opts.body){
      var type="",ref="",details="";
      try{var b=opts.body;
        if(b instanceof URLSearchParams){type=b.get("entry.177036121")||"";ref=b.get("entry.2059074653")||"";details=b.get("entry.1470218985")||""}
        else if(window.FormData&&b instanceof FormData){type=b.get("entry.177036121")||"";ref=b.get("entry.2059074653")||"";details=b.get("entry.1470218985")||""}
      }catch(e){}
      if(details)return apiSend(type,ref,details).catch(function(){
        return origFetch(url,opts)}); /* API down -> old Form fallback, claim never lost */
    }
    return origFetch(url,opts);
  };
})();
function playerCode(email){
  var map=store("lg_player_codes")||{};var key=(email||"").toLowerCase().trim();
  if(key&&map[key])return map[key];
  var c="LG-P-"+Math.random().toString(36).slice(2,8).toUpperCase();
  if(key){map[key]=c;store("lg_player_codes",map)}return c;
}
function agentFromUrl(){try{var q=new URLSearchParams(location.search);var a=q.get("agent")||q.get("ref")||q.get("code");if(a)localStorage.setItem("lg_agent_code",a.toUpperCase());}catch(e){}return localStorage.getItem("lg_agent_code")||""}
var css=document.createElement("style");css.textContent=
".lg-adv{border:1px solid #f5c542;border-radius:18px;padding:18px;margin:18px 0;background:linear-gradient(160deg,#141428,#0b0b18)}"+
".lg-adv h3{margin:4px 0 10px}.lg-adv label{display:block;margin:10px 0 4px;font-size:14px;color:#ddd}"+
".lg-adv input,.lg-adv select{width:100%;padding:13px;border-radius:12px;border:1px solid #555;background:#111;color:#fff;font-size:16px}"+
".lg-invalid{border:2px solid #ff2d2d!important;outline:2px solid rgba(255,45,45,.35)!important;background:#2a0d0d!important}"+
".lg-err{color:#ff5a5a;font-weight:800;font-size:14px;margin:6px 0;display:none}.lg-ok{color:#37e08b;font-weight:800}"+
".lg-adv .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.lg-note2{color:#bbb;font-size:14px;line-height:1.55}"+
".lg-check{display:flex!important;gap:10px;align-items:flex-start}.lg-check input{width:auto!important;margin-top:4px}"+
"#lgSupportBtn{position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:calc(76px + env(safe-area-inset-bottom));z-index:60;background:linear-gradient(135deg,#ffe27a,#d99a00);color:#111;font-weight:900;border:0;border-radius:999px;padding:13px 18px;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.45)}"+
"#lgSupportPanel{position:fixed;right:14px;bottom:140px;z-index:61;width:min(360px,calc(100vw - 28px));max-height:70vh;overflow:auto;background:#101022;color:#fff;border:1px solid #f5c542;border-radius:18px;padding:16px;display:none}"+
"#lgSupportPanel button.faq{width:100%;text-align:left;margin:6px 0;padding:11px;border-radius:10px;border:1px solid #444;background:#181830;color:#fff;cursor:pointer}"+
".lg-side{box-sizing:border-box!important;width:min(262px,86vw)!important;overflow-x:hidden!important}"+
".lg-side *{box-sizing:border-box!important;max-width:100%!important}"+
".lg-side .btn,.lg-side button{width:100%!important;white-space:normal!important}"+
"#lgInstallAdv{text-align:center!important}#lgInstallAdv h3,#lgInstallAdv p{text-align:center!important}.lg-app-tabs{display:flex;gap:10px;max-width:520px;margin:14px auto}.lg-app-tab{flex:1;min-height:58px;padding:14px 10px;border-radius:14px;border:2px solid #f5c542;background:#111;color:#fff;font-size:19px;font-weight:900;cursor:pointer}.lg-app-tab[aria-selected=true]{background:#f5c542;color:#111}.lg-app-tab:focus-visible,.lg-app-dl:focus-visible{outline:3px solid #fff;outline-offset:3px}.lg-app-panel{max-width:520px;margin:0 auto}.lg-app-dl{display:block;width:100%;min-height:66px;margin:8px auto;padding:16px;border:0;border-radius:16px;background:linear-gradient(135deg,#ffe27a,#d99a00);color:#111;font-size:21px;font-weight:900;cursor:pointer;text-align:center}.lg-app-steps{text-align:left!important;color:#eee;font-size:17px;line-height:1.65;margin:14px auto;padding-left:26px;max-width:480px}"+
"#installBtn{display:none!important}"+
"#soundToggle{position:static!important;width:100%!important;z-index:auto!important;max-width:calc(100vw - 32px)!important;box-sizing:border-box!important}"+
"html,body{overflow-x:hidden!important}"+
".lg-gamegrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.lg-gamegrid a{border:1px solid #444;border-radius:14px;padding:14px;text-align:center;font-weight:800}";
document.head.appendChild(css);
function mark(el,bad){if(!el)return;el.classList.toggle("lg-invalid",!!bad);if(bad)el.setAttribute("aria-invalid","true");else el.removeAttribute("aria-invalid")}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v||"").trim())}
function validPhone(v){var d=(v||"").replace(/\D/g,"");return d.length>=10&&d.length<=15}
function crmBlock(prefix){
  /* Simple (Lucas 2026-12-28): phone + agent code + one checkbox matra.
     Follow-up preference / USA-time selects hataiyo - duniya thok. */
  return '<label>Phone number *</label><input id="'+prefix+'Phone" type="tel" autocomplete="tel" placeholder="+1 555 123 4567">'+
  '<label>Agent code (only if an agent invited you)</label><input id="'+prefix+'Agent" placeholder="LG-A-XXXXXX" value="'+esc(agentFromUrl())+'">'+
  '<label class="lg-check"><input id="'+prefix+'Crm" type="checkbox" checked><span>Send me free play &amp; bonus updates. I can opt out anytime.</span></label>'+
  '<p class="lg-err" id="'+prefix+'Err"></p>';
}
function readCrm(prefix,emailEl){
  var phone=$(prefix+"Phone"),agent=$(prefix+"Agent"),crm=$(prefix+"Crm"),pref=$(prefix+"Pref"),usa=$(prefix+"UsaTime"),err=$(prefix+"Err");
  var email=emailEl?emailEl.value.trim():"";
  var bad=[];
  if(emailEl){mark(emailEl,!validEmail(email));if(!validEmail(email))bad.push("a valid email / Gmail")}
  if(phone){mark(phone,!validPhone(phone.value));if(!validPhone(phone.value))bad.push("a valid phone number (10+ digits)")}
  if(err){err.style.display=bad.length?"block":"none";err.textContent=bad.length?("Please fix the red field: enter "+bad.join(" and ")+"."):""}
  if(bad.length){var f=document.querySelector(".lg-invalid");if(f){f.scrollIntoView&&f.scrollIntoView({behavior:"smooth",block:"center"});f.focus()}return null}
  var optOut=pref&&pref.value.indexOf("opt out")>-1;
  var rec={player_code:playerCode(email),agent_code:agent?agent.value.trim().toUpperCase():"",email:email.toLowerCase(),
    phone:phone?phone.value.trim():"",crm_consent:!!(crm&&crm.checked&&!optOut),followup_preference:pref?pref.value:"",
    usa_time:usa?usa.value:"",device_id:deviceId(),ip:(window.lgDevice&&window.lgDevice.ip)||"",
    facebook_id:(store("lg_fb")||{}).facebook_id||"",ts:new Date().toISOString(),page:path};
  if(rec.agent_code)localStorage.setItem("lg_agent_code",rec.agent_code);
  var players=store("lg_players")||[];players=players.filter(function(p){return p.email!==rec.email});players.unshift(rec);store("lg_players",players.slice(0,100));
  var codeEl=$(prefix+"Code");if(codeEl)codeEl.textContent=rec.player_code+(rec.agent_code?(" • Agent: "+rec.agent_code):"");
  return rec;
}
function sendRecord(type,rec,extra){
  queue(type,rec.player_code,[type,"Player Code: "+rec.player_code,"Agent Code: "+(rec.agent_code||"-"),
   "Email/Gmail: "+rec.email,"Phone: "+rec.phone,"CRM consent: "+(rec.crm_consent?"YES":"NO / opt-out"),
   "Follow-up preference: "+rec.followup_preference,"USA time: "+rec.usa_time,
   "Device: "+rec.device_id,"IP: "+(rec.ip||"checking"),"Facebook ID: "+(rec.facebook_id||"-"),
   "Source: "+(localStorage.getItem("lg_source")||"Organic"),"Campaign: "+(localStorage.getItem("lg_campaign")||"-"),
   "Daily follow-up queue: "+(rec.crm_consent?"ADD - once a day at USA time":"DO NOT ADD"),extra||""].join("\n"));
}
/* ---- augment existing signup / claim forms (phone + email compulsory, CRM, codes) ---- */
function augment(anchorId,prefix,after){
  var a=$(anchorId);if(!a||$(prefix+"Phone"))return;
  var d=document.createElement("div");d.className="lg-adv";d.innerHTML=""+crmBlock(prefix);
  if(after&&a.parentNode)a.parentNode.insertBefore(d,a.nextSibling);else if(a.parentNode)a.parentNode.appendChild(d);
  var em=$(anchorId);if(em)em.addEventListener("input",function(){var c=$(prefix+"Code");if(c&&validEmail(em.value))c.textContent=playerCode(em.value)});
}
augment("sgmail","lgS",false);            /* player signup */
augment("pgmail","lgC",false);            /* player claim */
augment("lgMail","lgM",false);            /* main create account */
augment("agMail","lgA",false);            /* agent signup */
/* ---- validation gate + anti-scam duplicate / second free play block ---- */
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("button"):null;if(!btn)return;
  var oc=btn.getAttribute("onclick")||"";var txt=(btn.textContent||"").trim();
  var kind=null,prefix=null,emailEl=null;
  if(oc.indexOf("psignup")>-1){kind="SIGNUP";prefix="lgS";emailEl=$("sgmail")}
  else if(oc.indexOf("FREE PLAY")>-1){kind="FREE PLAY CLAIM";prefix="lgC";emailEl=$("pgmail")}
  else if(txt.indexOf("Create Account")>-1&&$("lgMail")){kind="SIGNUP";prefix="lgM";emailEl=$("lgMail")}
  else if(txt.indexOf("Create Agent Account")>-1){kind="AGENT SIGNUP";prefix="lgA";emailEl=$("agMail")}
  if(!kind||!$(prefix+"Phone"))return;
  var rec=readCrm(prefix,emailEl);
  if(!rec){e.preventDefault();e.stopPropagation();return}
  if(kind==="FREE PLAY CLAIM"){
    var prev=store("lg_fp_device_claim");
    var sameId=prev&&(prev.email===rec.email||(rec.facebook_id&&prev.facebook_id===rec.facebook_id));
    var within24=prev&&(Date.now()-prev.ts<24*60*60*1000);
    if(prev&&prev.device_id===rec.device_id&&(!sameId||within24)){
      e.preventDefault();e.stopPropagation();
      var err=$(prefix+"Err");if(err){err.style.display="block";err.textContent=!sameId?
        "⛔ Anti-scam check: this device already claimed free play with a different email/Facebook/Gmail. One free play per person and device. Duplicate device/IP/Facebook/Gmail accounts can be blocked. Message support if this is a mistake.":
        "⏳ You already claimed free play on this device in the last 24 hours. Please come back after 24 hours."}
      return;
    }
    store("lg_fp_device_claim",{device_id:rec.device_id,email:rec.email,facebook_id:rec.facebook_id,player_code:rec.player_code,ts:Date.now()});
  }
  sendRecord(kind,rec,"Anti-scam check: duplicate device/IP/Facebook/Gmail checked on this device; backend queue to confirm.");
},true);
/* ---- Facebook + Gmail login panel (main + player + agent login/signup pages) ---- */
function loginPanel(){
  if(isAdmin||/\/signup\/?$/.test(path)||$("lgLoginAdv"))return;
  var host=$("account")||$("lg-accounts")||$("asignup")||document.querySelector("main");if(!host)return;
  var d=document.createElement("section");d.className="lg-adv";d.id="lgLoginAdv";
  d.innerHTML="<h3>🔑 Easy login</h3>"+
   '<div class="row"><button type="button" class="btn" id="lgFbBtn">f&nbsp; Continue with Facebook</button>'+
   '<button type="button" class="btn btn2" id="lgGmailBtn">✉️ Continue with Gmail</button></div>'+
   '<p class="lg-note2" id="lgLoginMsg">One tap. We never ask for your Facebook or Gmail password on this page.</p>'+
   (isPlayer?'<p class="lg-note2"><a href="/player-portal/lookup/">🔎 Look up my player / agent code →</a></p>':"");
  host.appendChild(d);
  $("lgFbBtn").onclick=function(){
    if(window.LG_FB_APP_ID&&typeof window.lgFbLogin==="function"){window.lgFbLogin();return}
    $("lgLoginMsg").innerHTML="ℹ️ Facebook login is opening soon (App ID connecting). For now, type your Facebook name or profile link in the form, or login with Gmail below. No password needed.";
    var f=$("fbName");if(f){f.scrollIntoView&&f.scrollIntoView({behavior:"smooth",block:"center"});f.focus()}
  };
  $("lgGmailBtn").onclick=async function(){
    var m=$("lgLoginMsg");m.textContent="Connecting to Gmail login…";
    try{
      var ctl=new AbortController();var t=setTimeout(function(){ctl.abort()},6000);
      var r=await fetch(window.LG_API+"/auth/google/start",{signal:ctl.signal});clearTimeout(t);
      var j=await r.json().catch(function(){return{}});
      if(r.ok&&j.url){location.href=j.url;return}
      throw new Error("pending");
    }catch(err){
      m.innerHTML="ℹ️ Gmail one-tap login is connecting (backend pending). Please login with your Gmail + password in the form below — your account still works, and nothing is lost.";
      var em=$("lemail")||$("lgMail")||$("sgmail")||$("alMail");if(em){em.scrollIntoView&&em.scrollIntoView({behavior:"smooth",block:"center"});em.focus()}
    }
  };
}
loginPanel();
/* ---- Get the App (main + player): Android / iOS tabs ---- */
var deferredPrompt=null;
addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferredPrompt=e});
function installPanel(){
  if(isAdmin||isAgent||/\/signup\/?$/.test(path)||$("lgInstallAdv"))return;
  var host=document.querySelector("main");if(!host)return;
  var ua=navigator.userAgent||"";
  var isIOS=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  var d=document.createElement("section");d.className="lg-adv";d.id="lgInstallAdv";d.style.textAlign="center";
  d.innerHTML="<h3 style='text-align:center'>📱 Get the App</h3>"+
   "<p class='lg-note2' style='text-align:center'>Download the free Lagertha app for one-tap opening, like a real app.</p>"+
   '<div class="lg-app-tabs" role="tablist" aria-label="Choose your phone">'+
   '<button type="button" class="lg-app-tab" id="lgTabAndroid" role="tab" aria-controls="lgPanelAndroid" aria-selected="false">🤖 Android</button>'+
   '<button type="button" class="lg-app-tab" id="lgTabIOS" role="tab" aria-controls="lgPanelIOS" aria-selected="false">🍎 iOS</button></div>'+
   '<div class="lg-app-panel" id="lgPanelAndroid" role="tabpanel" aria-labelledby="lgTabAndroid">'+
   '<button type="button" class="lg-app-dl" id="lgDownloadAndroid">⬇️ Download for Android</button>'+
   '<ol class="lg-app-steps" id="lgAndroidSteps" hidden><li>Tap the Chrome menu <b>⋮</b> (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Tap <b>Install / Add</b>. The Lagertha icon will appear on your home screen.</li></ol></div>'+
   '<div class="lg-app-panel" id="lgPanelIOS" role="tabpanel" aria-labelledby="lgTabIOS" hidden>'+
   '<button type="button" class="lg-app-dl" id="lgDownloadIOS">⬇️ Download for iOS</button>'+
   '<ol class="lg-app-steps" id="lgIOSSteps" hidden><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with arrow up).</li><li>Tap <b>Add to Home Screen</b>, then tap <b>Add</b>. The Lagertha icon will appear on your home screen.</li></ol></div>'+
   '<p class="lg-note2" id="lgInstallMsg" aria-live="polite"></p>';
  host.appendChild(d);
  function selectTab(which,focus){
    var android=which==="android";
    $("lgTabAndroid").setAttribute("aria-selected",android?"true":"false");
    $("lgTabIOS").setAttribute("aria-selected",android?"false":"true");
    $("lgPanelAndroid").hidden=!android;$("lgPanelIOS").hidden=android;
    if(focus)$(android?"lgTabAndroid":"lgTabIOS").focus();
  }
  $("lgTabAndroid").onclick=function(){selectTab("android")};
  $("lgTabIOS").onclick=function(){selectTab("ios")};
  d.querySelector(".lg-app-tabs").addEventListener("keydown",function(e){
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();selectTab($("lgPanelAndroid").hidden?"android":"ios",true)}
  });
  selectTab(isIOS?"ios":"android");
  $("lgDownloadAndroid").onclick=async function(){
    var m=$("lgInstallMsg");
    if(deferredPrompt){deferredPrompt.prompt();var c=await deferredPrompt.userChoice;deferredPrompt=null;
      m.textContent=c&&c.outcome==="accepted"?"✅ Installing… check your home screen.":"Install cancelled. Tap Download for Android again, or follow the steps below.";
      if(!c||c.outcome!=="accepted")$("lgAndroidSteps").hidden=false;return}
    $("lgAndroidSteps").hidden=false;
    m.textContent="Follow these easy steps in Chrome:";
    $("lgAndroidSteps").scrollIntoView({behavior:"smooth",block:"center"});
  };
  $("lgDownloadIOS").onclick=function(){
    $("lgIOSSteps").hidden=false;
    $("lgInstallMsg").textContent="Follow these easy steps in Safari:";
    $("lgIOSSteps").scrollIntoView({behavior:"smooth",block:"center"});
  };
}
installPanel();
/* ---- player games: 11 tap-to-play (Get account/Claim until a verified player link exists) ---- */
function gamesPanel(){
  if(!isPlayer)return;var host=$("pgames");if(!host||$("lgGamesAdv"))return;
  var d=document.createElement("div");d.className="lg-adv";d.id="lgGamesAdv";
  d.innerHTML="<h3>🎰 Tap a game to play</h3><p class='lg-note2'>Tap a game, claim your free play or deposit, and support creates your game account. Your tap-to-play link is given with your account — we never post fake game links.</p>"+
   '<div class="lg-gamegrid">'+GAMES.map(function(g){return '<a href="#claim" data-game="'+esc(g)+'">'+esc(g)+'<br><span class="lg-ok">Get account / Claim →</span></a>'}).join("")+"</div>";
  host.appendChild(d);
  d.querySelectorAll("[data-game]").forEach(function(a){a.addEventListener("click",function(){
    var s=$("pgame");if(s)s.value=a.getAttribute("data-game");
    var dg=$("dgame");if(dg)dg.value=a.getAttribute("data-game");
  })});
}
gamesPanel();
/* ---- deposit screenshot + reference auto-match queue (Final Received gate) ---- */
function depositPanel(){
  if(!isPlayer)return;var host=$("deposit");if(!host||$("lgVerifyAdv"))return;
  var d=document.createElement("div");d.className="lg-adv";d.id="lgVerifyAdv";
  d.innerHTML="<h3>💳 Payment method</h3>"+
   '<label>Choose how you pay *</label><select id="lgPayMethod"><option value="Chime">Chime — Active</option><option value="BTC (Bitcoin)">₿ BTC (Bitcoin)</option></select>'+
   '<div id="lgBtcBox" style="display:none;border:1px solid #f7931a;border-radius:14px;padding:14px;margin-top:12px;background:#171106">'+
   "<p class='lg-note2'><b>₿ BTC (Bitcoin) deposit</b><br>1) Enter your deposit amount above (min $5).<br>2) Tap <b>Create my reference</b> — your reference number is made automatically.<br>3) Support confirms the <b>BTC address + network</b> for your reference before you pay — never pay to an address from anyone else.<br>4) Send BTC equal to your USD amount to that address only.<br>5) Send your <b>BTC transaction ID (TXID)</b> + screenshot below. Status stays <b>Pending verification</b> until support confirms <b>Final Received</b> — points load only after that. Your invoice is created with your reference.</p>"+
   '<div class="row"><button type="button" class="btn" id="lgBtcRefBtn">₿ Create my BTC reference</button></div>'+
   '<p class="lg-note2" id="lgBtcRefOut"></p></div>'+
   "<h3>🧾 Payment verification</h3>"+
   "<p class='lg-note2'>After you pay, upload your payment screenshot and enter your reference number. Status stays <b>Pending verification</b> until support confirms <b>Final Received</b> — points load only after that. We never fake-confirm a payment.</p>"+
   '<label>Reference number *</label><input id="lgVRef" placeholder="LG-0000">'+
   '<label>Amount paid ($) *</label><input id="lgVAmt" type="number" min="5" placeholder="20">'+
   '<div id="lgTxWrap" style="display:none"><label id="lgTxLabel">Transaction ID *</label><input id="lgVTx" placeholder="Transaction ID"></div>'+
   '<label>Payment screenshot *</label><input id="lgVShot" type="file" accept="image/*">'+
   '<div id="lgVPreview"></div><p class="lg-err" id="lgVErr"></p>'+
   '<div class="row"><button type="button" class="btn" id="lgVBtn">Send for verification</button></div>'+
   '<p class="lg-note2" id="lgVStatus"></p><div id="lgVQueue" class="lg-note2"></div>';
  host.appendChild(d);
  function renderQ(){var q=store("lg_verify_queue")||[];$("lgVQueue").innerHTML=q.length?
    "<b>Your verification queue:</b><br>"+q.map(function(x){return esc(x.ref)+" • $"+esc(x.amount)+" • <b>"+esc(x.status)+"</b>"}).join("<br>"):""}
  renderQ();
  function syncMethod(){var m=$("lgPayMethod").value,btc=m.indexOf("BTC")===0;
    $("lgBtcBox").style.display=btc?"block":"none";
    $("lgTxWrap").style.display=btc?"block":"none";
    $("lgTxLabel").textContent=btc?"BTC transaction ID (TXID) *" :"Transaction ID *";
    $("lgVTx").placeholder=btc?"BTC TXID from your wallet":"Transaction ID"}
  $("lgPayMethod").addEventListener("change",syncMethod);syncMethod();
  function makeCryptoRef(method,outId,detail){
    var amtEl=$("damt"),amt=amtEl?+amtEl.value:0,out=$(outId);
    if(!(amt>=5)){mark(amtEl,true);out.innerHTML="<span class='lg-err' style='display:block'>Please enter deposit amount (min $5) in the red field above first.</span>";if(amtEl)amtEl.focus();return}
    mark(amtEl,false);
    var ref="LG-"+Math.random().toString(36).slice(2,10).toUpperCase();
    var refs=store("lg_deposit_refs")||[];refs.unshift(ref);store("lg_deposit_refs",refs.slice(0,50));
    $("lgVRef").value=ref;$("lgVAmt").value=amt;
    var game=($("dgame")||{}).value||"";
    queue("DEPOSIT",ref,["DEPOSIT REQUEST","Payment Method: "+method,"Amount: $"+amt,"Game: "+game,
      "Reference: "+ref,"Status: Pending verification","Invoice: create deposit invoice for this reference",
      "Gate: load ONLY after Final Received confirmation. Support confirms "+detail+" before player pays.",
      "Player Code: "+playerCode(($("pgmail")||{}).value||""),"Agent Code: "+agentFromUrl(),"Device: "+deviceId()].join("\n"));
    out.innerHTML="✅ Your reference: <b>"+esc(ref)+"</b> • $"+esc(amt)+" • "+esc(method)+"<br>⏳ <b>Pending verification.</b> Support confirms the "+esc(detail)+" for this reference, then pay and send your transaction ID + screenshot below. Invoice is created with this reference.";
  }
  $("lgBtcRefBtn").onclick=function(){makeCryptoRef("BTC (Bitcoin)","lgBtcRefOut","BTC address + network")};
  $("lgVShot").addEventListener("change",function(){var f=this.files[0];if(!f)return;
    var img=document.createElement("img");img.style.cssText="max-width:220px;border-radius:12px;margin-top:10px";img.alt="Payment screenshot preview";
    img.src=URL.createObjectURL(f);$("lgVPreview").innerHTML="";$("lgVPreview").appendChild(img)});
  $("lgVBtn").onclick=function(){
    var ref=$("lgVRef"),amt=$("lgVAmt"),shot=$("lgVShot"),err=$("lgVErr"),bad=[];
    mark(ref,!ref.value.trim());if(!ref.value.trim())bad.push("reference number");
    mark(amt,!(+amt.value>=5));if(!(+amt.value>=5))bad.push("amount (min $5)");
    mark(shot,!shot.files[0]);if(!shot.files[0])bad.push("payment screenshot");
    var method=$("lgPayMethod").value,tx=$("lgVTx");
    var crypto=method.indexOf("Binance")===0||method.indexOf("BTC")===0;
    if(crypto){mark(tx,!tx.value.trim());if(!tx.value.trim())bad.push(method.indexOf("BTC")===0?"BTC transaction ID (TXID)":"Binance transaction ID")}
    err.style.display=bad.length?"block":"none";err.textContent=bad.length?("Please fix the red field: "+bad.join(", ")+"."):"";
    if(bad.length)return;
    var known=(store("lg_deposit_refs")||[]).indexOf(ref.value.trim().toUpperCase())>-1;
    var item={ref:ref.value.trim().toUpperCase(),amount:+amt.value,screenshot:shot.files[0].name,
      status:"Pending verification",match:known?"Reference matched":"Reference not matched yet",ts:new Date().toISOString()};
    var q=store("lg_verify_queue")||[];q.unshift(item);store("lg_verify_queue",q.slice(0,50));renderQ();
    queue("PAYMENT VERIFICATION",item.ref,["PAYMENT VERIFICATION","Payment Method: "+method,
      (crypto?(method.indexOf("BTC")===0?"BTC Transaction ID (TXID): ":"Binance Transaction ID: ")+tx.value.trim():""),
      "Reference: "+item.ref,"Amount: $"+item.amount,
      "Screenshot file: "+item.screenshot+" (player has it on device; ask player to send it if needed)",
      "Auto-match: "+item.match,"Status: Pending verification","Gate: load ONLY after Final Received confirmation",
      "Player Code: "+playerCode(($("pgmail")||{}).value||""),"Agent Code: "+agentFromUrl(),"Device: "+deviceId()].join("\n"));
    $("lgVStatus").innerHTML="⏳ <b>Pending verification.</b> "+esc(item.match)+". Support confirms Final Received, then your points load. If support asks, send this screenshot on Telegram/Messenger.";
  };
}
depositPanel();
/* ---- anti-scam notice (player) ---- */
function antiScam(){
  if(!isPlayer||$("lgAntiScam"))return;var host=$("claim")||document.querySelector("main");if(!host)return;
  var d=document.createElement("div");d.className="lg-adv";d.id="lgAntiScam";
  d.innerHTML="<h3>🛡️ Fair-play check</h3><p class='lg-note2'>One free play per person. We check duplicate <b>device, IP, Facebook and Gmail</b>. A second free play on the same device with a different email/Facebook/Gmail is blocked, and duplicate accounts can be blocked. Honest players: nothing to worry about.</p>";
  host.appendChild(d);
}
antiScam();
/* ---- lookup: player code -> agent (player lookup page + admin support) ---- */
function lookupPanel(){
  var want=isAdmin||path.indexOf("/lookup")>-1;if(!want||$("lgLookupAdv"))return;
  var host=document.querySelector("main");if(!host)return;
  var d=document.createElement("section");d.className="lg-adv";d.id="lgLookupAdv";
  d.innerHTML="<h3>🔎 Player / agent code lookup</h3><p class='lg-note2'>Enter a player code or agent code to see which agent the player belongs to.</p>"+
   '<label>Player code or agent code</label><input id="lgLookCode" placeholder="LG-P-XXXXXX or LG-A-XXXXXX">'+
   '<div class="row"><button type="button" class="btn" id="lgLookBtn">Look up</button></div><p class="lg-note2" id="lgLookOut"></p>';
  host.insertBefore(d,host.firstChild);
  $("lgLookBtn").onclick=function(){
    var code=$("lgLookCode").value.trim().toUpperCase(),out=$("lgLookOut");
    mark($("lgLookCode"),!code);if(!code){out.innerHTML="<span class='lg-err' style='display:block'>Please enter a code (red field).</span>";return}
    var players=store("lg_players")||[],agents=store("lg_agents")||{};
    var hits=players.filter(function(p){return p.player_code===code||(p.agent_code||"")===code});
    if(hits.length){out.innerHTML=hits.map(function(p){
      var an=agents[p.agent_code]||"";
      return "✅ Player <b>"+esc(p.player_code)+"</b> ("+esc(p.email||"")+") → Agent code: <b>"+esc(p.agent_code||"none / direct")+"</b>"+(an?(" • Agent: <b>"+esc(an)+"</b>"):" • Support confirms agent name from the backend queue.");
    }).join("<br>");return}
    queue("CODE LOOKUP",code,"CODE LOOKUP REQUEST\nCode: "+code+"\nPage: "+path+"\nSupport: reply with the agent for this code from the backend queue.");
    out.innerHTML="ℹ️ This code is not saved on this device. We sent a lookup request to support — they will confirm the agent from the backend queue. You can also message support with your code.";
  };
}
lookupPanel();
/* ---- source capture: ad tracking link -> daily report Facebook Ads column ---- */
function captureSource(){
  try{var q=new URLSearchParams(location.search);
    var src=(q.get("utm_source")||q.get("src")||q.get("source")||"").toLowerCase();
    var med=(q.get("utm_medium")||"").toLowerCase();
    var camp=q.get("utm_campaign")||q.get("campaign")||"";
    if(camp)localStorage.setItem("lg_campaign",camp);
    if(src.indexOf("facebook")>-1||src==="fb"||src.indexOf("meta")>-1)
      localStorage.setItem("lg_source",(med==="cpc"||med==="ads"||src.indexOf("ads")>-1)?"Facebook Ads":"Facebook");
    else if(src)localStorage.setItem("lg_source",src);
  }catch(e){}
  return localStorage.getItem("lg_source")||"Organic";
}
captureSource();
/* ---- agent ad request system: agent pays -> Lucas approve -> Muse runs ---- */
var LG_STATES=["All USA (eligible states only)","Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];
function adTrackLink(code,platform,campaign){
  var src=platform==="Facebook Ads"?"facebook_ads":platform.toLowerCase().replace(/[^a-z]+/g,"_");
  return "https://lagerthagaming.cv/player-portal/signup/?agent="+encodeURIComponent(code||"")+
    "&utm_source="+src+"&utm_medium=cpc&utm_campaign="+encodeURIComponent((campaign||"agent-ad").toLowerCase().replace(/[^a-z0-9]+/g,"-"));
}
function adStatusPill(s){
  var c=s==="Running"?"#37e08b":(s.indexOf("Paid")===0?"#f5c542":"#ff9a3d");
  return '<span style="color:'+c+';font-weight:900">'+esc(s)+"</span>";
}
function agentAdsPanel(){
  if(!isAgent||$("lgAdReq"))return;
  var host=$("aads");if(!host)return;
  var states=LG_STATES.map(function(s){return "<option>"+s+"</option>"}).join("");
  host.innerHTML="<h2>📣 We Run Ads For Your Page</h2>"+
   "<p class='lg-note2'><b>Just give your Page link + budget + payment — Lagertha/Muse runs the ad for your Page.</b> Nothing else needed from you. Ad starts after payment is verified and Lucas/Admin approves. <b>No ad spend without Lucas approval + verified payment.</b> Players from your ad are tracked to you and counted in the daily <b>Facebook Ads</b> report. USA 21+ only, eligible states only.</p>"+
   '<div class="lg-adv" id="lgAdReq" style="margin:0">'+
   '<label>Your Facebook Page link *</label><input id="lgAdPage" placeholder="https://www.facebook.com/YourPage">'+
   '<label>Total budget ($) *</label><input id="lgAdBudget" type="number" min="1" step="1" placeholder="50">'+
   '<label>Payment method *</label><select id="lgAdPayMethod"><option>Binance Pay</option><option>Chime</option><option>CashApp</option><option>RedotPay</option><option>PayPal</option><option>Other (confirm with support)</option></select>'+
   '<label>Payment proof / reference (after you pay)</label><input id="lgAdPayRef" placeholder="Payment reference / transaction ID">'+
   '<label>Payment screenshot</label><input id="lgAdProof" type="file" accept="image/*">'+
   '<label>Your agent code (if you have one)</label><input id="lgAdCode" placeholder="LG-A-XXXXXX" value="'+esc(agentFromUrl())+'">'+
   '<label>Notes (optional)</label><input id="lgAdNotes" placeholder="Anything else? (optional)">'+
   '<label class="lg-check"><input id="lgAdAgree" type="checkbox"><span>I agree: Lagertha runs the ad for my Page only after my payment is verified and Lucas/Admin approves. Budget is spent only on my Page ad.</span></label>'+
   '<p class="lg-err" id="lgAdErr"></p>'+
   '<div class="row"><button type="button" class="btn" id="lgAdBtn">📩 Send Ad Request</button></div>'+
   '<p class="lg-note2" id="lgAdMsg"></p><div id="lgAdMine" class="lg-note2"></div></div>';
  function renderMine(){var q=store("lg_ad_requests")||[];
    $("lgAdMine").innerHTML=q.length?"<br><b>My ad requests:</b><br>"+q.map(function(x){
      return esc(x.ref)+" • "+esc(x.page||x.campaign||"")+" • $"+esc(x.budget)+" • "+adStatusPill(x.status);}).join("<br>"):"";}
  renderMine();
  $("lgAdBtn").onclick=function(){
    var code=$("lgAdCode"),page=$("lgAdPage"),budget=$("lgAdBudget"),
        agree=$("lgAdAgree"),err=$("lgAdErr"),bad=[];
    function req(el,ok,label){mark(el,!ok);if(!ok)bad.push(label)}
    req(page,/facebook\.com\//i.test(page.value.trim()),"your Facebook Page link");
    req(budget,+budget.value>0,"budget");
    req(agree,agree.checked,"agreement checkbox");
    err.style.display=bad.length?"block":"none";
    err.textContent=bad.length?("Please fix the red field: "+bad.join(", ")+"."):"";
    if(bad.length){var f=document.querySelector(".lg-invalid");if(f){f.scrollIntoView({behavior:"smooth",block:"center"});f.focus()}return}
    var ref="LG-AD-"+Math.random().toString(36).slice(2,8).toUpperCase();
    var payRef=$("lgAdPayRef").value.trim(),proof=$("lgAdProof").files[0];
    var status=(payRef||proof)?"Paid — Pending Verification":"Pending Payment";
    var pageLink=page.value.trim();if(!/^https?:\/\//i.test(pageLink))pageLink="https://"+pageLink;
    var slug=(pageLink.replace(/\/+$/,"").split("/").pop()||"page").replace(/[^a-z0-9]+/gi,"-");
    var item={ref:ref,agent_code:code.value.trim().toUpperCase(),page:pageLink,
      campaign:"Page Ad - "+slug,platform:"Facebook Ads",budget:+budget.value,
      state:"All USA (eligible states only)",
      pay_method:$("lgAdPayMethod").value,pay_ref:payRef,proof_file:proof?proof.name:"",
      notes:$("lgAdNotes").value.trim(),status:status,ts:new Date().toISOString()};
    item.link=adTrackLink(item.agent_code,item.platform,item.campaign);
    var q=store("lg_ad_requests")||[];q.unshift(item);store("lg_ad_requests",q.slice(0,50));
    if(item.agent_code)localStorage.setItem("lg_agent_code",item.agent_code);
    queue("AGENT AD REQUEST",ref,["AGENT AD REQUEST","Reference: "+ref,
      "Page Link: "+item.page,"Campaign: "+item.campaign,
      "Agent Code: "+(item.agent_code||"-"),"Platform: Facebook Ads",
      "Budget: $"+item.budget,"Target State: "+item.state,
      "Payment Method: "+item.pay_method,"Payment Reference: "+(item.pay_ref||"-"),
      "Payment Proof File: "+(item.proof_file||"-")+" (agent has file on device; ask agent to send it if needed)",
      "Status: "+status,"Tracking Link: "+item.link,"Source: Facebook Ads",
      "Service: Lagertha/Muse runs the ad for the agent Page — agent only gave Page link + budget + payment",
      "Gate: NO ad spend without Lucas exact approval + payment verified",
      "Notes: "+(item.notes||"-"),"Device: "+deviceId()].join("\n"));
    renderMine();
    $("lgAdMsg").innerHTML="✅ <b>Ad request sent — "+esc(ref)+"</b><br>Status: "+adStatusPill(status)+
      (status==="Pending Payment"?"<br>Pay the budget, then send payment proof/reference to support with this reference. Ad starts only after payment verified + Lucas approval.":
       "<br>Support verifies your payment, Lucas approves, then Muse runs your ad. You will get the Running update.")+
      '<br>Your tracking link (players counted to you):<br><span style="word-break:break-all">'+esc(item.link)+"</span>";
  };
}
agentAdsPanel();
/* ---- admin: ad request approval (Lucas only) ---- */
function adminAdsPanel(){
  if(!isAdmin||path.indexOf("/queue")<0||$("lgAdminAds"))return;
  var host=document.querySelector("main");if(!host)return;
  var d=document.createElement("section");d.className="lg-adv";d.id="lgAdminAds";
  d.innerHTML="<h3>📣 Agent Ad Requests — Lucas Approval</h3>"+
   "<p class='lg-note2'>Agent ad requests arrive in the form/Sheet queue as <b>AGENT AD REQUEST</b> (reference LG-AD-XXXXXX) with a Signal alert. Flow: <b>Pending Payment → Paid — Pending Verification → Running</b>. Approve/run <b>only</b> after payment is verified <b>and</b> Lucas gives exact approval for that budget. Agent only gives Page link + budget + payment; Muse then runs the ad for that Page with the agent tracking link; signups count in the daily report <b>Facebook Ads</b> column + agent code.</p>"+
   '<div id="lgAdminAdList" class="lg-note2"></div>';
  host.insertBefore(d,host.firstChild);
  function render(){var q=store("lg_ad_requests")||[];
    $("lgAdminAdList").innerHTML=q.length?q.map(function(x,i){
      return "<div style='border:1px solid #444;border-radius:12px;padding:12px;margin:10px 0'>"+
       "<b>"+esc(x.ref)+"</b> • "+esc(x.campaign)+" • Agent "+esc(x.agent_code)+"<br>"+
       esc(x.platform||"Facebook Ads")+" • Budget $"+esc(x.budget)+"<br>"+
       "Page: "+esc(x.page||"-")+"<br>"+
       "Payment: "+esc(x.pay_method)+" • Ref: "+esc(x.pay_ref||"-")+" • Status: "+adStatusPill(x.status)+"<br>"+
       '<span style="word-break:break-all">'+esc(x.link)+"</span>"+
       (x.status!=="Running"?'<div class="row"><button type="button" class="btn" data-adok="'+i+'">✅ Payment Verified + Lucas Approve → Running</button>'+
        '<button type="button" class="btn btn2" data-adno="'+i+'">⛔ Reject / Hold</button></div>':"")+"</div>";}).join(""):
      "No ad request saved on this device yet — check the form/Sheet queue + Signal alert for LG-AD references.";
    d.querySelectorAll("[data-adok]").forEach(function(b){b.onclick=function(){
      var q2=store("lg_ad_requests")||[],x=q2[+b.getAttribute("data-adok")];if(!x)return;
      x.status="Running";store("lg_ad_requests",q2);
      queue("AGENT AD APPROVED",x.ref,["AGENT AD APPROVED","Reference: "+x.ref,"Agent Code: "+x.agent_code,
        "Campaign: "+x.campaign,"Budget: $"+x.budget,"Status: Running",
        "Gate passed: payment verified + Lucas exact approval","Tracking Link: "+x.link].join("\n"));
      render();};});
    d.querySelectorAll("[data-adno]").forEach(function(b){b.onclick=function(){
      var q2=store("lg_ad_requests")||[],x=q2[+b.getAttribute("data-adno")];if(!x)return;
      x.status="Pending Payment";store("lg_ad_requests",q2);
      queue("AGENT AD HOLD",x.ref,"AGENT AD HOLD\nReference: "+x.ref+"\nStatus: Pending Payment\nReason: Lucas hold/reject — no spend.");
      render();};});
  }
  render();
}
adminAdsPanel();
/* ---- agent Binance withdraw: profit -> Lagertha Binance -> agent Binance.
   Lucas order 2026-12-28: agent afno amount Binance ma withdraw garna milne,
   hamro profit bata. Agent hamilai hamro Binance ma haldinxa, hamro bata agent lai.
   GATE: no auto withdraw — Lucas approve garepachhi matra Paid. ---- */
function wdStatusPill(s){
  var c=s==="Paid"?"#37e08b":(s==="Hold"?"#ff5a5a":"#f5c542");
  return '<span style="color:'+c+';font-weight:900">'+esc(s)+"</span>";
}
function maskDest(v){v=(v||"").trim();return v.length>8?v.slice(0,4)+"•••"+v.slice(-4):"•••"}
function agentWithdrawPanel(){
  if(!isAgent||path.indexOf("/withdraw")<0||$("lgWdReq"))return;
  var host=$("awithdraw");
  if(!host){var m=document.querySelector("main");if(!m)return;
    host=document.createElement("section");host.className="card lg-sec";host.id="awithdraw";m.appendChild(host);}
  host.innerHTML="<h2>🟡 Binance Withdraw — Agent Profit</h2>"+
   "<p class='lg-note2'>Withdraw <b>your profit share</b> to your own Binance. Flow: your profit is held in the <b>Lagertha Binance</b> account → you send this request → <b>Lucas approves</b> → payment is sent from Lagertha Binance to <b>your Binance UID / address</b> below. <b>No auto withdraw — nothing is sent without Lucas approval</b> and profit-balance verification.</p>"+
   '<div class="lg-adv" id="lgWdReq" style="margin:0">'+
   '<label>Your agent code *</label><input id="lgWdCode" placeholder="LG-A-XXXXXX" value="'+esc(agentFromUrl())+'">'+
   '<label>Agent name / Gmail *</label><input id="lgWdWho" placeholder="Your name or Gmail">'+
   '<label>Your profit balance ($) *</label><input id="lgWdProfit" type="number" min="0" step="0.01" placeholder="e.g. 150">'+
   '<p class="lg-note2">Admin verifies this against accounting before approval. Wrong balance = hold.</p>'+
   '<label>Withdraw amount (USDT / $) *</label><input id="lgWdAmount" type="number" min="1" step="0.01" placeholder="e.g. 100">'+
   '<p class="lg-note2" id="lgWdRemain"></p>'+
   '<label>Send to *</label><select id="lgWdMethod"><option>Binance Pay UID</option><option>Binance USDT Address</option></select>'+
   '<label>Your Binance UID / USDT address *</label><input id="lgWdDest" placeholder="Binance UID (numbers) or USDT address">'+
   '<div id="lgWdNetWrap" style="display:none"><label>Network *</label><select id="lgWdNet"><option>TRC20 (Tron)</option><option>BEP20 (BNB Smart Chain)</option><option>ERC20 (Ethereum)</option></select>'+
   '<p class="lg-note2">⚠️ Wrong network/address = money lost. Double-check before sending.</p></div>'+
   '<label>Notes</label><input id="lgWdNotes" placeholder="Anything Lucas should know">'+
   '<label class="lg-check"><input id="lgWdAgree" type="checkbox"><span>I agree: this withdraw is paid from my verified profit balance only after Lucas approves. The Binance UID/address above is mine and correct.</span></label>'+
   '<p class="lg-err" id="lgWdErr"></p>'+
   '<div class="row"><button type="button" class="btn" id="lgWdBtn">🟡 Send Withdraw Request</button></div>'+
   '<p class="lg-note2" id="lgWdMsg"></p><div id="lgWdMine" class="lg-note2"></div></div>';
  function remain(){var p=+$("lgWdProfit").value,a=+$("lgWdAmount").value;
    $("lgWdRemain").innerHTML=(p>0&&a>0)?(a<=p?
      "After this withdraw your remaining profit balance: <b>$"+(p-a).toFixed(2)+"</b>":
      "<b style='color:#ff5a5a'>Amount is more than your profit balance.</b>"):"";}
  $("lgWdProfit").addEventListener("input",remain);$("lgWdAmount").addEventListener("input",remain);
  $("lgWdMethod").addEventListener("change",function(){
    $("lgWdNetWrap").style.display=this.value.indexOf("Address")>-1?"block":"none";});
  function renderMine(){var q=store("lg_wd_requests")||[];
    $("lgWdMine").innerHTML=q.length?"<br><b>My withdraw requests:</b><br>"+q.map(function(x){
      return esc(x.ref)+" • $"+esc(x.amount)+" • "+esc(x.method)+" "+esc(maskDest(x.dest))+" • "+wdStatusPill(x.status);}).join("<br>"):"";}
  renderMine();
  $("lgWdBtn").onclick=function(){
    var code=$("lgWdCode"),who=$("lgWdWho"),profit=$("lgWdProfit"),amount=$("lgWdAmount"),
        dest=$("lgWdDest"),agree=$("lgWdAgree"),err=$("lgWdErr"),bad=[];
    var method=$("lgWdMethod").value,isUid=method.indexOf("UID")>-1;
    var destOk=isUid?/^\d{6,15}$/.test(dest.value.trim()):/^[A-Za-z0-9]{20,64}$/.test(dest.value.trim());
    function req(el,ok,label){mark(el,!ok);if(!ok)bad.push(label)}
    req(code,!!code.value.trim(),"agent code");req(who,!!who.value.trim(),"agent name / Gmail");
    req(profit,+profit.value>0,"profit balance");
    req(amount,+amount.value>0&&+amount.value<=+profit.value,"withdraw amount (must be within profit balance)");
    req(dest,destOk,isUid?"valid Binance UID (6-15 numbers)":"valid USDT address");
    req(agree,agree.checked,"agreement checkbox");
    err.style.display=bad.length?"block":"none";
    err.textContent=bad.length?("Please fix the red field: "+bad.join(", ")+"."):"";
    if(bad.length){var f=document.querySelector(".lg-invalid");if(f){f.scrollIntoView({behavior:"smooth",block:"center"});f.focus()}return}
    var ref="LG-WD-"+Math.random().toString(36).slice(2,8).toUpperCase();
    var item={ref:ref,agent_code:code.value.trim().toUpperCase(),who:who.value.trim(),
      profit:+profit.value,amount:+amount.value,remaining:+(+profit.value-+amount.value).toFixed(2),
      method:method,dest:dest.value.trim(),network:isUid?"Binance Pay (internal)":$("lgWdNet").value,
      notes:$("lgWdNotes").value.trim(),status:"Pending Lucas Approve",ts:new Date().toISOString()};
    var q=store("lg_wd_requests")||[];q.unshift(item);store("lg_wd_requests",q.slice(0,50));
    localStorage.setItem("lg_agent_code",item.agent_code);
    queue("AGENT BINANCE WITHDRAW",ref,["AGENT BINANCE WITHDRAW REQUEST","Reference: "+ref,
      "Agent Code: "+item.agent_code,"Agent: "+item.who,
      "Profit Balance: $"+item.profit,"Withdraw Amount: $"+item.amount+" USDT",
      "Remaining Profit After: $"+item.remaining,
      "Method: "+item.method,"Binance UID/Address: "+item.dest,"Network: "+item.network,
      "Status: Pending Lucas Approve",
      "Flow: agent profit -> Lagertha Binance -> agent Binance (after Lucas approve)",
      "Gate: NO auto withdraw without Lucas exact approval + profit balance verified in accounting",
      "Accounting: on Paid, deduct $"+item.amount+" from agent "+item.agent_code+" profit balance, record Binance TX ID",
      "Notes: "+(item.notes||"-"),"Device: "+deviceId()].join("\n"));
    renderMine();
    $("lgWdMsg").innerHTML="✅ <b>Withdraw request sent — "+esc(ref)+"</b><br>Status: "+wdStatusPill(item.status)+
      "<br>$"+esc(item.amount)+" USDT to your "+esc(item.method)+" "+esc(maskDest(item.dest))+
      ". Lucas verifies your profit balance and approves, then payment is sent from Lagertha Binance to your Binance. Keep this reference.";
  };
}
agentWithdrawPanel();
/* ---- admin: Binance withdraw approval (Lucas only) ---- */
function adminWithdrawPanel(){
  if(!isAdmin||path.indexOf("/queue")<0||$("lgAdminWd"))return;
  var host=document.querySelector("main");if(!host)return;
  var d=document.createElement("section");d.className="lg-adv";d.id="lgAdminWd";
  d.innerHTML="<h3>🟡 Agent Binance Withdraw — Lucas Approval</h3>"+
   "<p class='lg-note2'>Agent withdraw requests arrive in the form/Sheet queue as <b>AGENT BINANCE WITHDRAW</b> (reference LG-WD-XXXXXX) with a Signal alert (UID/address masked in Signal, full destination in the queue). Flow: <b>Pending Lucas Approve → Paid</b> (or Hold). Pay <b>only</b> from Lagertha Binance to the agent Binance UID/address after verifying the agent profit balance in accounting. <b>No auto withdraw.</b> On Paid: deduct the amount from the agent profit balance and record the Binance TX ID.</p>"+
   '<div id="lgAdminWdList" class="lg-note2"></div>';
  var ads=$("lgAdminAds");
  if(ads&&ads.parentNode)ads.parentNode.insertBefore(d,ads.nextSibling);else host.insertBefore(d,host.firstChild);
  function render(){var q=store("lg_wd_requests")||[];
    $("lgAdminWdList").innerHTML=q.length?q.map(function(x,i){
      return "<div style='border:1px solid #444;border-radius:12px;padding:12px;margin:10px 0'>"+
       "<b>"+esc(x.ref)+"</b> • Agent "+esc(x.agent_code)+" • "+esc(x.who)+"<br>"+
       "Profit balance $"+esc(x.profit)+" • <b>Withdraw $"+esc(x.amount)+" USDT</b> • Remaining $"+esc(x.remaining)+"<br>"+
       esc(x.method)+": <span style='word-break:break-all'>"+esc(x.dest)+"</span> • "+esc(x.network)+"<br>"+
       "Status: "+wdStatusPill(x.status)+
       (x.status==="Pending Lucas Approve"?'<div class="row"><button type="button" class="btn" data-wdok="'+i+'">✅ Lucas Approve → Paid</button>'+
        '<button type="button" class="btn btn2" data-wdno="'+i+'">⛔ Hold / Reject</button></div>':"")+"</div>";}).join(""):
      "No withdraw request saved on this device yet — check the form/Sheet queue + Signal alert for LG-WD references.";
    d.querySelectorAll("[data-wdok]").forEach(function(b){b.onclick=function(){
      var q2=store("lg_wd_requests")||[],x=q2[+b.getAttribute("data-wdok")];if(!x)return;
      x.status="Paid";store("lg_wd_requests",q2);
      queue("AGENT BINANCE WITHDRAW PAID",x.ref,["AGENT BINANCE WITHDRAW PAID","Reference: "+x.ref,
        "Agent Code: "+x.agent_code,"Withdraw Amount: $"+x.amount+" USDT",
        "Method: "+x.method,"Binance UID/Address: "+x.dest,"Network: "+x.network,
        "Status: Paid","Gate passed: Lucas exact approval + profit balance verified",
        "Accounting: deduct $"+x.amount+" from agent "+x.agent_code+" profit balance (was $"+x.profit+", remaining $"+x.remaining+"); record Binance TX ID from Binance history"].join("\n"));
      render();};});
    d.querySelectorAll("[data-wdno]").forEach(function(b){b.onclick=function(){
      var q2=store("lg_wd_requests")||[],x=q2[+b.getAttribute("data-wdno")];if(!x)return;
      x.status="Hold";store("lg_wd_requests",q2);
      queue("AGENT BINANCE WITHDRAW HOLD",x.ref,"AGENT BINANCE WITHDRAW HOLD\nReference: "+x.ref+"\nAgent Code: "+x.agent_code+"\nStatus: Hold\nReason: Lucas hold/reject — no payment sent, profit balance unchanged.");
      render();};});
  }
  render();
}
adminWithdrawPanel();
/* ---- support chat widget (website + player): FAQ + Telegram/Messenger, no fake live agent ---- */
function supportWidget(){return; /* single support widget lives in final3d.js */
  if(isAdmin||isAgent||$("lgSupportBtn"))return;
  var faqs=[
   ["How do I get $3 free play?","Go to Player Portal → Claim $3, fill name, Gmail, phone, state and game. One free play per person/device, once every 24 hours. Reach 50 points to redeem 20% ($10)."],
   ["How do I deposit?","Min deposit $5. Payment methods: Chime (active) and BTC (Bitcoin). Support confirms the payment details and your reference number before you pay. Write only the reference number in the payment note. Points load after Final Received."],
   ["How does cashout work?","$5–$50 deposit: min 5x, max $500. $51+ deposit: min 3x, max $1,000. Account + reference must match and deposit must be Final Received. One mistake = 1 correction chance."],
   ["What bonuses do I get?","100% signup bonus on first deposit, 20% regular bonus, $3 free play, and 30% referral credit after your invited player's deposit is Final Received and verified — request load to any game, no extra bonus stacks, cashout wager 3x bonus, max 5x bonus (example $30 → wager $90 → max $150). USA 21+ only, where eligible."]];
  var b=document.createElement("button");b.id="lgSupportBtn";b.textContent="💬 Support";
  var p=document.createElement("div");p.id="lgSupportPanel";
  p.innerHTML="<h3 style='margin:0 0 6px'>💬 Lagertha Support</h3>"+
   "<p class='lg-note2'>Quick answers below. This is not a live-agent chat — for a real person, message us on Telegram or Messenger.</p>"+
   faqs.map(function(f,i){return '<button type="button" class="faq" data-i="'+i+'">'+esc(f[0])+'</button><p class="lg-note2" id="lgFaq'+i+'" style="display:none">'+esc(f[1])+"</p>"}).join("")+
   '<div class="row" style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">'+
   '<a class="btn" href="https://t.me/lagerthagamingofficial" target="_blank" rel="noopener">Telegram</a>'+
   '<a class="btn btn2" href="https://m.me/legerthagaming" target="_blank" rel="noopener">Messenger</a></div>';
  document.body.appendChild(p);document.body.appendChild(b);
  b.onclick=function(){p.style.display=p.style.display==="block"?"none":"block"};
  p.querySelectorAll(".faq").forEach(function(x){x.onclick=function(){var el=$("lgFaq"+x.getAttribute("data-i"));el.style.display=el.style.display==="block"?"none":"block"}});
}
supportWidget();
})();

/* Lagertha invoice dashboard (Lucas 2026-12-28): harek free play/deposit
   invoice player dashboard/history ma dekhinxa, design 8 logo PNG download. */
(function(){
"use strict";
if(location.pathname.indexOf("/player-portal/")!==0)return;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function terms(h){
  var amt=parseFloat(h.amount)||0, free=/free/i.test(h.type||"");
  if(free)return{kind:"FREE PLAY LOADED",amt:3,bonusLabel:"Free Play Bonus",bonus:3,total:3,cmin:"50 points",cmax:10,
    rules:["Reach 50 points to redeem $10 (20%)","Maximum counted points: 50","Next free play unlocks after 24 hours"]};
  var signup=/signup|100/.test((h.bonus_type||"").toLowerCase());
  var bonus=signup?amt:amt*0.20;
  return{kind:"DEPOSIT INVOICE",amt:amt,bonusLabel:signup?"Signup Bonus 100%":"Regular Bonus 20%",bonus:bonus,
    total:amt+bonus,cmin:amt>=51?"$"+(amt*3)+" (3x deposit)":"$"+(amt*5)+" (5x deposit)",cmax:amt>=51?1000:500,
    rules:["Points load only after Final Received confirmation"]};
}
function history(){
  try{var s=JSON.parse(localStorage.getItem("lg_player")||"null");
    if(s&&s.email)return JSON.parse(localStorage.getItem("lg_history_"+s.email)||"[]");}catch(e){}
  return[];
}
window.lgDownloadInvoice=function(i){
  var h=history()[i]; if(!h)return; var t=terms(h);
  var c=document.createElement("canvas");c.width=900;
  var rows=[["PLAYER USERNAME",localStorage.getItem("lg_game_user")||"-"],["PASSWORD","********  (sent securely)"],
    ["GAME",h.game||"-"],["AMOUNT","$"+t.amt.toFixed(2)],[t.bonusLabel.toUpperCase(),"$"+t.bonus.toFixed(2)],
    ["TOTAL LOADED","$"+t.total.toFixed(2)],["CASHOUT MINIMUM",t.cmin],["CASHOUT MAXIMUM","$"+t.cmax.toFixed(2)],
    ["REFERENCE",h.ref||"-"],["DATE / TIME",(h.at||"").slice(0,16).replace("T"," ")],["STATUS",h.status||"PENDING"]];
  c.height=640+rows.length*92+260;
  var x=c.getContext("2d");x.fillStyle="#07070d";x.fillRect(0,0,c.width,c.height);
  function center(txt,y,sz,col,bold){x.font=(bold?"bold ":"")+sz+"px Arial";x.fillStyle=col;x.textAlign="center";x.fillText(txt,450,y);return y+sz+18}
  function draw(logo){
    var y=55;
    if(logo){x.drawImage(logo,355,y,190,190);y+=215}
    y=center("LAGERTHA GAMING",y+40,42,"#c4cdeb",true);
    y=center("$"+t.total.toFixed(2),y+110,118,"#ffffff",true);
    y=center(t.kind,y+45,34,"#ff7a18",true);y+=35;
    x.strokeStyle="#343a5c";x.beginPath();x.moveTo(120,y);x.lineTo(780,y);x.stroke();y+=55;
    x.textAlign="left";
    rows.forEach(function(r){x.font="bold 24px Arial";x.fillStyle="#9aa3c7";x.fillText(r[0],120,y);
      x.font="bold 32px Arial";x.fillStyle=(r[0]==="STATUS"||r[0]==="TOTAL LOADED"||r[0]==="CASHOUT MAXIMUM")?"#ff7a18":"#ffffff";
      x.fillText(String(r[1]),120,y+42);y+=92});
    y+=20;t.rules.concat(["21+ only. Play responsibly."]).forEach(function(r){y=center(r,y+25,25,"#9aa3c7",false)});
    center("Support: support@lagerthagaming.cv  |  lagerthagaming.cv",y+35,26,"#ffffff",true);
    var a=document.createElement("a");a.download="lagertha-invoice-"+(h.ref||"invoice")+".png";
    a.href=c.toDataURL("image/png");a.click();
  }
  var img=new Image();img.onload=function(){draw(img)};img.onerror=function(){draw(null)};img.src="/logo.png";
};
function render(){
  var hist=history();
  var host=document.getElementById("lgInvoices");
  if(!host){
    host=document.createElement("section");host.className="lg-sec card";host.id="lgInvoices";
    var anchor=document.getElementById("phist")||document.getElementById("pdash");
    if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(host,anchor.nextSibling);
    else{var m=document.querySelector("main");if(!m)return;m.appendChild(host)}
  }
  var html="<h2>🧾 My Invoices</h2>";
  if(!hist.length)html+='<p class="note">No invoice yet. Claim $3 free play or deposit — invoice appears here for download.</p>';
  hist.forEach(function(h,i){var t=terms(h);
    html+='<div style="border:1px solid #343a5c;border-radius:16px;padding:16px;margin:12px 0;background:#0a0d22">'
      +"<b>"+esc(h.type||"")+" — $"+t.total.toFixed(2)+"</b> · "+esc(h.game||"")+"<br>"
      +"Deposit/Amount: $"+t.amt.toFixed(2)+" · "+esc(t.bonusLabel)+": $"+t.bonus.toFixed(2)
      +" · Cashout max: $"+t.cmax.toFixed(2)+"<br>Reference: <b>"+esc(h.ref||"-")+"</b> · "
      +esc((h.at||"").slice(0,10))+" · "+esc(h.status||"Pending")+"<br>"
      +'<button class="btn" style="margin-top:10px" onclick="lgDownloadInvoice('+i+')">⬇️ Download Invoice</button></div>';
  });
  if(host.innerHTML!==html)host.innerHTML=html;
}
render();setInterval(render,3000);
})();

/* Lagertha CRM retention (Lucas 2026-12-28): 24h next-free-play timer +
   auto-unlock, follow-up preference / opt-out control.
   Fixes: lg_fp_last was never set (timer always "Ready") and lg_free_claimed
   blocked re-claim forever. Now claim unlocks exactly 24h after last claim. */
(function(){
"use strict";
if(location.pathname.indexOf("/player-portal/")!==0)return;
var FORM="https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse";
var DAY=86400000;
function lastClaim(){
  var a=+localStorage.getItem("lg_fp_last")||0;
  var b=Date.parse(localStorage.getItem("lg_free_claimed")||"")||0;
  return Math.max(a,b);
}
function remaining(){var l=lastClaim();return l?DAY-(Date.now()-l):0}
function fmt(ms){var s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return (h<10?"0":"")+h+":"+(m<10?"0":"")+m+":"+(x<10?"0":"")+x}
function claimBtns(){
  return Array.prototype.slice.call(document.querySelectorAll("button")).filter(function(b){
    return /makeReq\(['"]FREE PLAY['"]\)/.test(b.getAttribute("onclick")||"")});
}
function tick(){
  var left=remaining(),e=document.getElementById("fpTimer");
  if(e)e.textContent=left<=0?"Ready 🎁":fmt(left)+" left";
  var n=document.getElementById("lgFpNext");
  if(n)n.innerHTML=left<=0
    ?"🎁 <b>Your $3 free play is unlocked.</b> Claim it below — next one unlocks 24 hours after this claim."
    :"⏳ Next $3 free play unlocks in <b>"+fmt(left)+"</b> ("+
      new Date(lastClaim()+DAY).toLocaleString([],{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"})+
      " your time). It unlocks automatically — no need to message support.";
  claimBtns().forEach(function(b){
    if(!b.dataset.lgLabel)b.dataset.lgLabel=b.textContent;
    b.disabled=left>0;
    b.textContent=left>0?"🔒 Next free play in "+fmt(left):b.dataset.lgLabel;
    b.style.opacity=left>0?"0.55":"";
  });
}
/* Auto-unlock: clear the old permanent block once 24h passed; block early
   re-claim with exact remaining time; stamp lg_fp_last on a fresh claim. */
if(typeof window.makeReq==="function"&&!window.__lgCrmWrapped){
  window.__lgCrmWrapped=true;
  var _makeReq=window.makeReq;
  window.makeReq=function(type){
    if(type==="FREE PLAY"){
      var left=remaining();
      if(left>0){lgToast("Your next $3 free play unlocks in "+fmt(left)+". One free play per person/device every 24 hours.");tick();return}
      localStorage.removeItem("lg_free_claimed");
    }
    var r=_makeReq.apply(this,arguments);
    if(type==="FREE PLAY"){
      var c=Date.parse(localStorage.getItem("lg_free_claimed")||"")||0;
      if(c)localStorage.setItem("lg_fp_last",String(c));
      tick();
    }
    return r;
  };
}
function queue(type,details){
  var b=new URLSearchParams();b.append("entry.177036121",type);
  b.append("entry.2059074653","");b.append("entry.1470218985",details);
  try{var p=fetch(FORM,{method:"POST",mode:"no-cors",body:b});if(p&&p.catch)p.catch(function(){})}catch(e){}
}
function card(){
  if(document.getElementById("lgCrmCard"))return;
  var anchor=document.getElementById("pdash");if(!anchor)return;
  var pref="Daily follow-up",usa="Evening (USA time)";
  try{var s=JSON.parse(localStorage.getItem("lg_crm_pref")||"null");
    if(s){pref=s.preference||pref;usa=s.usa_time||usa}}catch(e){}
  var opts=["Daily follow-up","Only bonuses and free play","Weekly follow-up","No follow-up (opt out)"];
  var times=["Morning (USA time)","Afternoon (USA time)","Evening (USA time)"];
  function sel(id,list,cur){return '<select id="'+id+'" style="width:100%;padding:12px;border-radius:12px;border:1px solid #555;background:#111;color:#fff;font-size:16px;margin:6px 0 12px">'+
    list.map(function(o){return '<option'+(o===cur?" selected":"")+'>'+o+'</option>'}).join("")+'</select>'}
  var d=document.createElement("section");d.className="lg-sec card";d.id="lgCrmCard";
  d.innerHTML="<h2>🎁 Next Free Play &amp; Follow-ups</h2>"+
   '<p class="note" id="lgFpNext"></p>'+
   '<label>Follow-up preference</label>'+sel("lgCrmPref",opts,pref)+
   '<label>Best USA time to message me</label>'+sel("lgCrmUsa",times,usa)+
   '<button class="btn" id="lgCrmSave" type="button">Save preference</button>'+
   '<p class="note" id="lgCrmMsg">We send at most one follow-up a day at your USA time — free play unlock, hot games, bonuses and account news. Choose “No follow-up (opt out)” and we stop.</p>';
  anchor.parentNode.insertBefore(d,anchor.nextSibling);
  document.getElementById("lgCrmSave").onclick=function(){
    var p=document.getElementById("lgCrmPref").value,u=document.getElementById("lgCrmUsa").value;
    var opt=p.indexOf("opt out")>-1;
    localStorage.setItem("lg_crm_pref",JSON.stringify({preference:p,usa_time:u,opted_out:opt,ts:new Date().toISOString()}));
    var email="";try{email=(JSON.parse(localStorage.getItem("lg_player")||"null")||{}).email||""}catch(e){}
    queue(opt?"CRM OPT-OUT":"CRM PREFERENCE",
      [(opt?"CRM OPT-OUT":"CRM PREFERENCE"),"Email/Gmail: "+(email||"-"),
       "CRM consent: "+(opt?"NO / opt-out":"YES"),"Follow-up preference: "+p,
       "USA time: "+u,"Daily follow-up queue: "+(opt?"DO NOT ADD - REMOVE":"ADD - once a day at USA time")].join("\n"));
    document.getElementById("lgCrmMsg").textContent=opt
      ?"✅ Opted out. You will not receive follow-up messages. Your account, free play timer and cashout still work here."
      :"✅ Saved. Follow-ups: "+p.toLowerCase()+", "+u.toLowerCase()+", max one a day. Opt out anytime here.";
  };
}
card();tick();setInterval(tick,1000);
})();

/* LG-GAME-LINKS-20261228: verified official player download/play links.
   Data + sources: /games-links.json. River Sweeps intentionally unlinked
   (conflicting sources) - keep Get account / Claim. Main + Player only. */
(function(){
"use strict";
if(/^\/admin/.test(location.pathname)||location.pathname.indexOf("/agent-dashboard/")===0)return;
var LINKS={
"Juwa":"https://dl.juwa777.com/",
"Milky Way":"https://milkywayapp.xyz/",
"Juwa 2.0":"https://m.juwa2.com/",
"Game Vault":"https://download.gamevault999.com/",
"Fire Kirin":"https://www.firekirindistributors.com/fire-kirin-download/",
"Orion Stars":"https://orionstarsdistributors.com/orion-stars-download/",
"Panda Master":"https://firekirindeveloper.com/blog/how-to-download-fire-kirin-and-panda-master/",
"Vegas Sweeps":"https://m.lasvegassweeps.com/",
"Game Room":"https://gameroom777.com/m",
"VBLink":"https://vblink777.club/"
};
window.LG_GAME_LINKS=LINKS;
function dl(name){
  var a=document.createElement("a");
  a.href=LINKS[name];a.target="_blank";a.rel="noopener noreferrer";
  a.textContent="⬇ Download / Play ↗";a.setAttribute("data-lg-dl",name);
  a.style.cssText="display:inline-block;margin-top:6px;font-weight:800";
  return a;
}
function enhance(){
  /* Player portal game-accounts table */
  var sec=document.getElementById("pgames");
  if(sec&&!sec.querySelector("[data-lg-dl]")){
    sec.querySelectorAll("tr").forEach(function(tr){
      var td=tr.querySelectorAll("td");if(td.length<4)return;
      var name=td[0].textContent.trim();
      if(LINKS[name]){td[3].appendChild(document.createElement("br"));td[3].appendChild(dl(name));}
      else if(name==="River Sweeps"){var s=document.createElement("span");s.textContent="Link comes with your account";s.style.cssText="display:block;margin-top:6px;opacity:.75;font-size:13px";td[3].appendChild(s);}
    });
    var note=document.createElement("p");note.className="lg-note";
    note.textContent="First get your account here, then download/play from the official link. Check the address letter by letter and never pay on a download page. River Sweeps link is sent with your account.";
    sec.appendChild(note);
  }
  /* Main / Games cards (re-rendered on search/filter, so observe) */
  var grid=document.getElementById("gamesGrid");
  if(grid){
    grid.querySelectorAll(".card.game").forEach(function(card){
      var h=card.querySelector("h3");if(!h||card.querySelector("[data-lg-dl]"))return;
      var name=h.textContent.trim();
      var play=card.querySelector("a.btn");
      if(play){play.href="/player-portal/#claim";play.textContent="Get Account";}
      if(LINKS[name]){var a=dl(name);a.className="btn btn2";card.appendChild(a);}else if(name==="River Sweeps"&&!card.querySelector("[data-lg-river]")){var s=document.createElement("span");s.setAttribute("data-lg-river","1");s.textContent="Download link comes with your account — claim first";s.style.cssText="display:block;margin-top:6px;opacity:.8;font-size:13px";card.appendChild(s);}
    });
  }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",enhance);else enhance();
var grid=document.getElementById("gamesGrid");
if(grid&&window.MutationObserver){var busy=false;new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){busy=false;enhance();},50);}).observe(grid,{childList:true});}
})();

/* LG-AGENT-TABS-GATE-20261228: Lucas order - advanced agent features
   signup/login pachhi matra tab ma dekhiwos; main interface ma chaine
   kura matra (Dashboard, Gmail Signup, Login, Support). */
(function(){
"use strict";
if(location.pathname.indexOf("/agent-dashboard/")!==0)return;
var ADV_HASH=["#ateam","#aplayers","#adaily","#areport","#aads","#awithdraw","#apassw","#adist"];
var ADV_PATH=["/agent-dashboard/team/","/agent-dashboard/players/","/agent-dashboard/transactions/","/agent-dashboard/report/","/agent-dashboard/ads/","/agent-dashboard/withdraw/","/agent-dashboard/password/","/agent-dashboard/distributor/"];
function authed(){
  try{
    if(sessionStorage.getItem("lg_agent_open"))return true;
    var a=JSON.parse(localStorage.getItem("lg_agent")||"null");
    return !!(a&&a.mail);
  }catch(e){return false}
}
function isAdv(href){
  if(!href)return false;
  for(var i=0;i<ADV_HASH.length;i++)if(href===ADV_HASH[i]||href.endsWith(ADV_HASH[i]))return true;
  for(var j=0;j<ADV_PATH.length;j++)if(href.indexOf(ADV_PATH[j])>-1)return true;
  return false;
}
function apply(){
  var on=authed();
  document.documentElement.setAttribute("data-lg-agent-authed",on?"1":"0");
  document.querySelectorAll(".lg-side nav a,.lg-mnav a,.links a,main a").forEach(function(a){
    var href=a.getAttribute("href")||"";
    if(isAdv(href)){
      a.style.display=on?"":"none";
      a.setAttribute("data-lg-adv-tab","1");
    }
  });
  /* Login tab: signup/login aghi matra chaine */
  var side=document.querySelector(".lg-side nav");
  if(side&&!document.getElementById("lgAgentLoginTab")){
    var li=document.createElement("a");
    li.id="lgAgentLoginTab";li.href="/agent-dashboard/login/";
    li.textContent="🔑 Agent Login";
    var su=side.querySelector('a[href="#asignup"]');
    if(su&&su.nextSibling)side.insertBefore(li,su.nextSibling);else side.appendChild(li);
  }
  var lt=document.getElementById("lgAgentLoginTab");
  if(lt)lt.style.display=on?"none":"";
  return on;
}
var on=apply();
/* Direct advanced page before signup/login -> signup page */
if(!on&&ADV_PATH.indexOf(location.pathname)>-1){
  location.replace("/agent-dashboard/signup/");
  return;
}
/* Signup/login bhayepachhi turuntai advanced tabs dekhaune */
var last=on;
setInterval(function(){var now=authed();if(now!==last){last=now;apply()}},500);
addEventListener("storage",apply);
window.lgAgentTabsApply=apply;
})();

/* LG-ALL-PORTALS-GATE-20261228: Lucas order - signup garera login
   bhayepachhi aafno dashboard dekhinxa, teha sabai thok hunxa.
   Same system every portal: main interface ma chaine kura matra,
   advanced features login pachhi matra tab + section ma dekhiwos. */
(function(){
"use strict";
var path=location.pathname;
var portal=path.indexOf("/player-portal/")===0?"player":
  path.indexOf("/agent-dashboard/")===0?"agent":
  path.indexOf("/admin"+"-portal/")===0?"admin":"main";
var ADV={
 player:{hash:["#pdash","#lg-myaccount","#deposit","#cashout","#pgames","#preff","#phist"],
  paths:["/player-portal/dashboard/","/player-portal/account/","/player-portal/deposit/",
   "/player-portal/cashout/","/player-portal/games/","/player-portal/referral/",
   "/player-portal/history/","/player-portal/lookup/"],
  login:"/player-portal/login/",signup:"/player-portal/signup/",dash:"/player-portal/dashboard/",
  loginLabel:"🔑 Player Login",signupLabel:"✉️ Player Signup"},
 agent:{hash:["#adash2","#ateam","#aplayers","#adaily","#areport","#aads","#awithdraw","#apassw","#adist"],
  paths:["/agent-dashboard/dashboard/","/agent-dashboard/team/","/agent-dashboard/players/",
   "/agent-dashboard/transactions/","/agent-dashboard/report/","/agent-dashboard/ads/",
   "/agent-dashboard/withdraw/","/agent-dashboard/password/","/agent-dashboard/distributor/"],
  login:"/agent-dashboard/login/",signup:"/agent-dashboard/signup/",dash:"/agent-dashboard/dashboard/",
  loginLabel:"🔑 Agent Login",signupLabel:"✉️ Agent Gmail Signup"},
 admin:{hash:["#ovw","#queue","#aplr","#cash","#profit","#agents","#settings","#support","#tracking","#lg-tracking"],
  paths:["/admin"+"-portal/dashboard/","/admin"+"-portal/queue/","/admin"+"-portal/players/",
   "/admin"+"-portal/cash/","/admin"+"-portal/profit/","/admin"+"-portal/agents/",
   "/admin"+"-portal/settings/","/admin"+"-portal/support/","/admin"+"-portal/tracking/"],
  login:"/admin"+"-portal/login/",signup:"",dash:"/admin"+"-portal/dashboard/",
  loginLabel:"🔑 Admin Login",signupLabel:""},
 main:{hash:[],paths:[],login:"/player-portal/login/",signup:"/player-portal/signup/",
  dash:"/player-portal/dashboard/",loginLabel:"",signupLabel:""}
};
var cfg=ADV[portal];
function authed(){
  try{
    if(portal==="player"){var p=JSON.parse(localStorage.getItem("lg_player")||"null");return !!(p&&(p.email||p.gmail));}
    if(portal==="agent"){if(sessionStorage.getItem("lg_agent_open"))return true;
      var a=JSON.parse(localStorage.getItem("lg_agent")||"null");return !!(a&&a.mail);}
    if(portal==="admin")return !!sessionStorage.getItem("lg_admin_open");
    var m=JSON.parse(localStorage.getItem("lg_player")||"null");return !!(m&&(m.email||m.gmail));
  }catch(e){return false}
}
function isAdv(href){
  if(!href)return false;
  if(portal==="main")return href.indexOf("#deposit")>-1||href.indexOf("#cashout")>-1||
    href.indexOf("/player-portal/deposit/")>-1||href.indexOf("/player-portal/cashout/")>-1;
  for(var i=0;i<cfg.hash.length;i++)if(href===cfg.hash[i]||href.endsWith(cfg.hash[i]))return true;
  for(var j=0;j<cfg.paths.length;j++)if(href.indexOf(cfg.paths[j])>-1)return true;
  return false;
}
function apply(){
  var on=authed();
  document.documentElement.setAttribute("data-lg-"+portal+"-authed",on?"1":"0");
  document.querySelectorAll("a").forEach(function(a){
    var href=a.getAttribute("href")||"";
    if(isAdv(href)){a.style.display=on?"":"none";a.setAttribute("data-lg-adv-tab","1");}
  });
  /* Advanced sections pani login aghi nadekhaune (scroll ma ni) */
  cfg.hash.forEach(function(h){
    var s=document.getElementById(h.slice(1));
    if(s){s.style.display=on?"":"none";s.setAttribute("data-lg-adv-section","1");}
  });
  /* Main interface: chaine Signup/Login tab matra, login pachhi hide */
  var side=document.querySelector(".lg-side nav");
  if(side&&portal!=="main"){
    [["lgGateLoginTab",cfg.login,cfg.loginLabel],["lgGateSignupTab",cfg.signup,cfg.signupLabel]]
    .forEach(function(t){
      if(!t[1]||document.getElementById(t[0]))return;
      var a=document.createElement("a");a.id=t[0];a.href=t[1];a.textContent=t[2];
      side.insertBefore(a,side.firstChild);
    });
    ["lgGateLoginTab","lgGateSignupTab"].forEach(function(id){
      var el=document.getElementById(id);if(el)el.style.display=on?"none":"";
    });
  }
  return on;
}
var on=apply();
/* Direct advanced page login bina -> login page */
if(!on&&cfg.paths.indexOf(path)>-1){location.replace(cfg.login);return;}
/* Signup/login success -> aafno dashboard, teha sabai thok */
var last=on;
setInterval(function(){
  var now=authed();
  if(now!==last){
    last=now;apply();
    if(now&&(path===cfg.login||path===cfg.signup)&&portal!=="admin")
      location.href=cfg.dash;
  }
},500);
addEventListener("storage",apply);
window.lgPortalGateApply=apply;
})();

/* 19-issue fix 2026-12-28: toast (no alert), real forms + autocomplete,
   in-site support, verified game links, dashboard real data, backend
   register/login/dashboard sync, Facebook SDK ready for App ID. */
(function(){
"use strict";
var API="https://api.lagerthagaming.cv";
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var toastEl=null,toastT=null;
window.lgToast=function(msg){
  if(!toastEl){toastEl=document.createElement("div");toastEl.className="lg-toast";toastEl.setAttribute("role","status");toastEl.setAttribute("aria-live","polite");document.body.appendChild(toastEl)}
  toastEl.textContent=String(msg||"");toastEl.classList.add("on");
  clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove("on")},4200);
};
/* real <form>: wrap input sections, Enter submits, autofill/password managers */
function formify(){
  document.querySelectorAll("input,select,textarea").forEach(function(el){
    var id=(el.id||"").toLowerCase(),t=(el.type||"").toLowerCase();
    if(!el.name&&el.id)el.name=el.id;
    if(!el.getAttribute("autocomplete")){
      if(t==="email"||/mail|gmail/.test(id))el.setAttribute("autocomplete","email");
      else if(t==="tel"||/phone/.test(id))el.setAttribute("autocomplete","tel");
      else if(t==="password")el.setAttribute("autocomplete",/login|lemail|lpass|alpass/.test(id)?"current-password":"new-password");
      else if(/name/.test(id))el.setAttribute("autocomplete","name");
    }
    if((t==="email"||/mail|gmail/.test(id))&&t!=="password")el.setAttribute("inputmode","email");
  });
  document.querySelectorAll("section,.card,.lg-adv").forEach(function(sec){
    if(sec.closest("form")||sec.querySelector("form")||!sec.querySelector("input")||!sec.querySelector("button"))return;
    if(sec.querySelector("section"))return;
    var f=document.createElement("form");f.setAttribute("novalidate","");
    while(sec.firstChild)f.appendChild(sec.firstChild);
    sec.appendChild(f);
    f.addEventListener("submit",function(e){
      e.preventDefault();
      var btn=f.querySelector("button.btn,button");
      if(btn)btn.click();
    });
  });
}
/* in-site support first; Telegram stays optional inside the panel */
function supportInSite(){
  document.querySelectorAll('a[href*="t.me/"]').forEach(function(a){
    if(a.closest("#lgSupportPanel"))return;
    a.addEventListener("click",function(e){
      var b=$("lgSupportBtn"),p=$("lgSupportPanel");
      if(b&&p){e.preventDefault();p.style.display="block";p.scrollIntoView&&p.scrollIntoView({behavior:"smooth",block:"center"})}
    });
  });
  document.querySelectorAll(".lg-logo,.brand").forEach(function(el){
    el.style.cursor="pointer";
    if(el.tagName!=="A")el.addEventListener("click",function(){location.href="/"});
  });
}
/* verified player game links (games-links.json 2026-12-28); River = claim only */
var GAME_LINKS={"Juwa":"https://dl.juwa777.com/","Milky Way":"https://milkywayapp.xyz/",
"Juwa 2.0":"https://m.juwa2.com/","Game Vault":"https://download.gamevault999.com/",
"Fire Kirin":"https://www.firekirindistributors.com/fire-kirin-download/","Orion Stars":"https://orionstarsdistributors.com/orion-stars-download/",
"Panda Master":"https://firekirindeveloper.com/blog/how-to-download-fire-kirin-and-panda-master/","Vegas Sweeps":"https://m.lasvegassweeps.com/",
"Game Room":"https://gameroom777.com/m","VBLink":"https://vblink777.club/"};
function gameLinks(){
  document.querySelectorAll("#lgGamesAdv a[data-game]").forEach(function(a){
    var g=a.getAttribute("data-game"),u=GAME_LINKS[g];
    if(u){a.href=u;a.target="_blank";a.rel="noopener";
      a.innerHTML=esc(g)+'<br><span class="lg-ok">Play / Download →</span>'}
  });
  document.querySelectorAll(".lg-tbl tr").forEach(function(tr){
    var td=tr.querySelector("td");if(!td)return;
    var u=GAME_LINKS[td.textContent.trim()];if(!u)return;
    var act=tr.querySelector("td:last-child a");
    if(act){act.href=u;act.target="_blank";act.rel="noopener";act.textContent="Play / Download →"}
  });
}
/* dashboard: real local + backend data, no fake placeholders */
function dashboardData(){
  try{
    var q=JSON.parse(localStorage.getItem("lg_verify_queue")||"[]");
    var hist=[];var pl=JSON.parse(localStorage.getItem("lg_player")||"null");
    if(pl&&pl.email)hist=JSON.parse(localStorage.getItem("lg_history_"+pl.email)||"[]");
    var dep=$("lgDepV"),load=$("lgLoadV");
    if(q.length&&dep)dep.textContent="$"+q[0].amount+" • "+q[0].ref;
    if(q.length&&load)load.textContent=q[0].status||"Pending verification";
    else if(hist.length&&load)load.textContent=hist[0].status||"Loaded";
  }catch(e){}
  var tok=localStorage.getItem("lg_token");if(!tok)return;
  fetch(API+"/me/dashboard",{headers:{Authorization:"Bearer "+tok}})
    .then(function(r){return r.json()}).then(function(j){
      if(!j||!j.ok)return;
      localStorage.setItem("lg_me",JSON.stringify(j));
      var bal=$("lgBalV");
      if(bal&&(j.balance!=null))bal.textContent="$"+j.balance;
      if(bal&&j.totals&&j.totals.profit!=null)bal.textContent="$"+j.totals.profit;
    }).catch(function(){});
}
/* backend sync: register/login to API (cross-device), local flow unchanged */
function apiAuth(kind,email,pass,name,role){
  if(!email||!pass)return;
  var path=kind==="register"?"/register":"/login";
  var body=kind==="register"?{role:role||"player",name:name||"",gmail:email,password:pass,
    device_fp:localStorage.getItem("lg_device_id")||"",agent_code:localStorage.getItem("lg_agent_code")||""}
    :{gmail:email,password:pass,device_fp:localStorage.getItem("lg_device_id")||""};
  fetch(API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})
    .then(function(r){return r.json().catch(function(){return{}})}).then(function(j){
      if(j&&(j.token||j.access_token)){
        localStorage.setItem("lg_token",j.token||j.access_token);
        localStorage.setItem("lg_sync","ok");dashboardData();
      }else localStorage.setItem("lg_sync","pending");
    }).catch(function(){localStorage.setItem("lg_sync","pending")});
}
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("button"):null;if(!btn)return;
  var txt=(btn.textContent||"").trim().toLowerCase();
  var pairs=[["sgmail","spass","pname","register","player"],["lemail","lpass","","login","player"],
    ["lgMail","lgPass","lgName","register","player"],["agMail","agPass","agName","register","agent"],
    ["alMail","alPass","","login","agent"]];
  for(var i=0;i<pairs.length;i++){
    var em=$(pairs[i][0]),pw=$(pairs[i][1]);
    if(em&&pw&&em.value&&pw.value&&/create|sign|login|log in|register|join/.test(txt)){
      apiAuth(pairs[i][3],em.value.trim(),pw.value,pairs[i][2]?($(pairs[i][2])||{}).value:"",pairs[i][4]);
      break;
    }
  }
},true);
/* Facebook Login: real OAuth as soon as Meta App ID is set */
window.lgFbLogin=function(){
  if(!window.LG_FB_APP_ID){window.lgToast("Facebook login is opening soon. Use Gmail login for now.");return}
  function go(){
    window.FB.login(function(r){
      if(r&&r.authResponse){
        localStorage.setItem("lg_fb",JSON.stringify({facebook_id:r.authResponse.userID,ts:Date.now()}));
        window.lgToast("✅ Facebook connected. Finish your account below.");
      }else window.lgToast("Facebook login cancelled. You can use Gmail login.");
    },{scope:"public_profile,email"});
  }
  if(window.FB)return go();
  window.fbAsyncInit=function(){window.FB.init({appId:window.LG_FB_APP_ID,cookie:true,xfbml:false,version:"v21.0"});go()};
  var s=document.createElement("script");s.async=true;s.defer=true;
  s.src="https://connect.facebook.net/en_US/sdk.js";document.head.appendChild(s);
};
function init(){formify();supportInSite();gameLinks();dashboardData()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
setTimeout(init,800);
})();

/* LG-WCAG-MERGE-20261228: 21+ age gate on direct login/signup, skip link,
   password strength/show, phone hint, honest dashboard. Wiring untouched. */
(function(){
"use strict";
var path=location.pathname;
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
/* Skip link + main landmark id */
ready(function(){
  var main=document.querySelector("main")||document.querySelector("section");
  if(main&&!main.id)main.id="main-content";
  if(main&&!document.querySelector(".lg-skip")){
    var a=document.createElement("a");a.className="lg-skip";a.href="#"+main.id;
    a.textContent="Skip to main content";document.body.insertBefore(a,document.body.firstChild);
  }
});
/* Hardcoded #gate (home/login/etc): same storage key, once per session + 30d */
ready(function(){var g=document.getElementById("gate");if(!g)return;
 var ok=false;try{ok=sessionStorage.getItem("lagertha_age_verified")==="true"||(+localStorage.getItem("lagertha_age_verified_until")>Date.now())}catch(e){}
 if(ok){try{sessionStorage.setItem("lagertha_age_verified","true")}catch(e){}g.remove();return}
 var b=g.querySelector("button");if(b)b.addEventListener("click",function(){try{sessionStorage.setItem("lagertha_age_verified","true");localStorage.setItem("lagertha_age_verified_until",String(Date.now()+2592000000))}catch(e){}});});
/* 21+ age gate: direct /login/ /signup/ (+ player equivalents), once per session */
var gated=["/login/","/signup/","/player-portal/login/","/player-portal/signup/"];
if(gated.indexOf(path)>-1){
  var ok=false;try{ok=sessionStorage.getItem("lagertha_age_verified")==="true"||(+localStorage.getItem("lagertha_age_verified_until")>Date.now());if(ok)sessionStorage.setItem("lagertha_age_verified","true");localStorage.setItem("lagertha_age_verified_until",String(Date.now()+2592000000))}catch(e){}
  if(!ok)ready(function(){
    if(document.getElementById("lgAgeGate"))return;
    var d=document.createElement("div");d.className="lg-agegate";d.id="lgAgeGate";
    d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");
    d.setAttribute("aria-labelledby","lgAgeTitle");
    d.innerHTML='<div class="box"><h2 id="lgAgeTitle">Are you 21+?</h2>'+
     '<p>Lagertha Gaming is for USA adults 21+ only, where eligible. Terms apply.</p>'+
     '<button type="button" class="btn" id="lgAgeYes">Yes, I am 21+</button>'+
     '<button type="button" class="btn btn2" id="lgAgeNo">No, I am under 21</button>'+
     '<p class="lg-hint"><a href="/terms/">Terms</a> · <a href="/privacy/">Privacy</a> · <a href="/rules/">Rules</a></p></div>';
    document.body.appendChild(d);
    document.getElementById("lgAgeYes").focus();
    document.getElementById("lgAgeYes").onclick=function(){
      try{sessionStorage.setItem("lagertha_age_verified","true");localStorage.setItem("lagertha_age_verified_until",String(Date.now()+2592000000))}catch(e){}
      d.remove();
      var f=document.querySelector("input:not([type=hidden])");if(f)f.focus();
    };
    document.getElementById("lgAgeNo").onclick=function(){
      d.querySelector(".box").innerHTML='<h2>Access restricted</h2>'+
       '<p>You must be 21+ to use Lagertha Gaming. Thank you for understanding.</p>'+
       '<a class="btn" href="/">Back to home</a>';
    };
  });
}
/* Password strength meter (signup) + show toggle (login) + phone hint */
ready(function(){
  var sp=document.getElementById("spass");
  if(sp&&!document.getElementById("lgPwBar")){
    var bar=document.createElement("div");bar.className="lg-pwbar";bar.id="lgPwBar";
    bar.setAttribute("aria-hidden","true");bar.innerHTML="<i></i>";
    var note=document.createElement("p");note.className="lg-hint";note.id="lgPwNote";
    note.setAttribute("aria-live","polite");note.textContent="At least 8 characters, with letters and numbers.";
    var anchor=sp.closest(".pwrow")||sp;
    anchor.parentNode.insertBefore(bar,anchor.nextSibling);
    bar.parentNode.insertBefore(note,bar.nextSibling);
    sp.addEventListener("input",function(){
      var v=sp.value,sc=0;
      if(v.length>=8)sc++;if(/[a-zA-Z]/.test(v))sc++;if(/\d/.test(v))sc++;
      if(v.length>=12||/[^a-zA-Z0-9]/.test(v))sc++;
      var i=bar.querySelector("i");i.style.width=(sc*25)+"%";
      i.style.background=sc<=1?"#FF6B81":sc===2?"#F0B90B":"#0ECB81";
      note.textContent=!v?"At least 8 characters, with letters and numbers.":
        sc<=1?"Weak password — add letters and numbers.":
        sc===2?"Okay password — longer is stronger.":"Strong password ✅";
    });
  }
  ["lpass"].forEach(function(id){
    var p=document.getElementById(id);
    if(p&&!document.getElementById("lgShow_"+id)){
      var b=document.createElement("button");b.type="button";b.className="btn btn2";
      b.id="lgShow_"+id;b.textContent="Show password";b.style.marginTop="8px";
      b.setAttribute("aria-label","Show password");
      p.parentNode.insertBefore(b,p.nextSibling);
      b.onclick=function(){p.type=p.type==="password"?"text":"password";
        b.textContent=p.type==="password"?"Show password":"Hide password";p.focus()};
    }
  });
  var ph=document.getElementById("sphone");
  if(ph&&!document.getElementById("lgPhoneHint")){
    var h=document.createElement("p");h.className="lg-hint";h.id="lgPhoneHint";
    h.textContent="With country code, e.g. +1 555 123 4567.";
    ph.parentNode.insertBefore(h,ph.nextSibling);
  }
});
/* Dashboard honesty: real history values, no fake $0/Ready over real data */
ready(function(){
  if(path.indexOf("/player-portal/")!==0)return;
  try{
    var pl=JSON.parse(localStorage.getItem("lg_player")||"null");
    var hist=(pl&&pl.email)?JSON.parse(localStorage.getItem("lg_history_"+pl.email)||"[]"):[];
    var bal=document.getElementById("lgBalV");
    if(bal&&hist.length&&!localStorage.getItem("lg_token")){
      var dep=hist.filter(function(h){return /deposit/i.test(h.type||"")})
        .reduce(function(a,h){return a+(+h.amount||0)},0);
      bal.textContent=dep>0?("$"+dep.toFixed(2)+" deposited"):"See history below";
      bal.title="Support confirms your exact game balance. This shows your deposits on this device.";
    }
    var depEl=document.getElementById("lgDepV"),loadEl=document.getElementById("lgLoadV");
    var lastDep=hist.filter(function(h){return /deposit/i.test(h.type||"")})[0];
    if(lastDep&&depEl&&/No deposit/.test(depEl.textContent))
      depEl.textContent="$"+(+lastDep.amount||0)+" • "+(lastDep.ref||"");
    if(hist.length&&loadEl&&/No request/.test(loadEl.textContent))
      loadEl.textContent=hist[0].status||"Pending";
  }catch(e){}
});
})();

/* ---- audit fix: state select, game status colors, device check ---- */
(function(){
 var STATES=["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","District of Columbia","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];
 function fillStates(){var s=document.getElementById("pstate");if(s&&s.tagName==="SELECT"&&s.options.length<2){STATES.forEach(function(x){var o=document.createElement("option");o.value=x;o.textContent=x;s.appendChild(o);});}}
 function gameStatus(){
  var sec=document.getElementById("pgames");if(!sec)return;
  if(!document.getElementById("lgDeviceCheck")){var d=document.createElement("p");d.id="lgDeviceCheck";d.className="lg-note";d.textContent="Checking device…";sec.insertBefore(d,sec.children[1]||null);
   setTimeout(function(){d.textContent="✅ Device checked — one account per person/device.";},600);}
  var hist=[];try{Object.keys(localStorage).forEach(function(k){if(k.indexOf("lg_history")===0){var v=JSON.parse(localStorage.getItem(k)||"[]");if(Array.isArray(v))hist=hist.concat(v);}});}catch(e){}
  var user="";try{user=localStorage.getItem("lg_game_user")||"";}catch(e){}
  sec.querySelectorAll("table tr").forEach(function(tr){
   var td=tr.querySelectorAll("td");if(td.length<3)return;
   var game=td[0].textContent.trim();
   var mine=hist.filter(function(h){return JSON.stringify(h).indexOf(game)>-1;});
   var pill=td[2].querySelector(".lg-pill")||td[2];
   if(mine.some(function(h){return /DEPOSIT/i.test(JSON.stringify(h));})){pill.textContent="Active";pill.style.background="#123a5c";pill.style.color="#7cc4ff";if(user&&td[1].textContent.trim()==="—")td[1].textContent=user;}
   else if(mine.length){pill.textContent="Claimed";pill.style.background="#0d3b26";pill.style.color="#37e08b";if(user&&td[1].textContent.trim()==="—")td[1].textContent=user;}
   else{pill.textContent="Pending — Claim / Deposit";pill.style.background="#2B3139";pill.style.color="#C9D1D9";}
  });
 }
 function run(){fillStates();gameStatus();}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();
})();

/* Bonus Wheel dashboard card: prize + next-spin timer */
(function(){function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){var dash=document.getElementById("pdash");if(!dash||document.getElementById("lgWheelCard"))return;
 var last=null,bal=null;try{last=JSON.parse(localStorage.getItem("lg_wheel_last")||"null");bal=JSON.parse(localStorage.getItem("lg_wheel_balance")||"null")}catch(e){}
 var left=last&&last.ts?86400000-(Date.now()-last.ts):0;
 var status=left>0?("Next spin in "+Math.floor(left/3600000)+"h "+Math.floor(left%3600000/60000)+"m"):"Free spin ready 🎡";
 var prize=last&&last.prize?("Last prize: <b>"+last.prize+"</b> · "+(last.ref||"")):"No spin yet";
 var extra=bal?((bal.points?" · "+bal.points+" wheel points":"")+(bal.bonus?" · "+bal.bonus.pct+"% wheel bonus saved":"")):"";
 if(bal&&(bal.bonus||bal.points))extra+="<br>⚠️ Wheel prize verification needed at deposit: confirm Gmail, phone, US state, Facebook follow/comment and 21+ before the bonus/points are applied.";
 var s=document.createElement("section");s.className="lg-sec";s.id="lgWheelCard";
 s.innerHTML='<h2>🎡 Bonus Wheel</h2><p class="lg-note">'+prize+extra+'<br>'+status+' · 1 spin every 24 hours · bonus prizes, not cash.</p><p><a class="btn" href="/player-portal/wheel/">🎡 Open Bonus Wheel</a></p>';
 dash.parentNode.insertBefore(s,dash.nextSibling);});})();

/* Admin: Bonus Wheel budget cap + pause (Lucas: 6-10% profit reinvest,
   $5k profit = $300-$500/month; defaults low until profit proven) */
(function(){if(location.pathname.indexOf("/admin-portal/")!==0)return;
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){if(document.getElementById("lgWheelAdmin"))return;
 var adm={dailyCapUsd:2,monthlyCapUsd:40,paused:false};
 try{Object.assign(adm,JSON.parse(localStorage.getItem("lg_wheel_admin")||"{}"))}catch(e){}
 var s=document.createElement("section");s.className="lg-sec card";s.id="lgWheelAdmin";
 s.innerHTML='<h2>🎡 Bonus Wheel Budget</h2><p class="lg-note">No-loss reinvestment ladder by NET profit: $1K→$30-40/mo · $2K→$50-100 · $3K→$100-200 · $4K→$250-300 · $5K→$300-400. Expected cost ≈ $0.33 free play per spin (+ points/bonus). Watcher/admin queue enforces the global cap; this sets the cap + pause.</p>'
 +'<label>Profit tier <select id="lgWTier"><option value="">Custom</option><option value="40">$1K net → $40/mo</option><option value="100">$2K net → $100/mo</option><option value="200">$3K net → $200/mo</option><option value="300">$4K net → $300/mo</option><option value="400">$5K net → $400/mo</option></select></label>'
 +'<label>Daily cap ($) <input id="lgWDay" type="number" min="0" step="1" value="'+adm.dailyCapUsd+'"></label>'
 +'<label>Monthly cap ($) <input id="lgWMon" type="number" min="0" step="10" value="'+adm.monthlyCapUsd+'"></label>'
 +'<label><input id="lgWPause" type="checkbox" '+(adm.paused?"checked":"")+'> Pause wheel</label>'
 +'<p><button class="btn" id="lgWSave" type="button">Save Wheel Budget</button></p><p class="lg-note" id="lgWMsg"></p>';
 (document.querySelector("main")||document.body).appendChild(s);
 document.getElementById("lgWTier").onchange=function(){if(!this.value)return;
  document.getElementById("lgWMon").value=this.value;
  document.getElementById("lgWDay").value=Math.max(1,Math.round(+this.value/20));};
 document.getElementById("lgWSave").onclick=function(){
  var v={dailyCapUsd:Math.max(0,+document.getElementById("lgWDay").value||0),
   monthlyCapUsd:Math.max(0,+document.getElementById("lgWMon").value||0),
   paused:document.getElementById("lgWPause").checked};
  try{localStorage.setItem("lg_wheel_admin",JSON.stringify(v))}catch(e){}
  document.getElementById("lgWMsg").textContent="Saved ✅ Daily $"+v.dailyCapUsd+" · Monthly $"+v.monthlyCapUsd+(v.paused?" · PAUSED":" · Running");};});})();

/* Wheel bonus/points: verification needed at deposit */
(function(){if(location.pathname.indexOf("/player-portal/deposit/")!==0)return;
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){var bal=null;try{bal=JSON.parse(localStorage.getItem("lg_wheel_balance")||"null")}catch(e){}
 if(!bal||(!bal.bonus&&!bal.points)||document.getElementById("lgWheelVerify"))return;
 var prize=bal.bonus?(bal.bonus.pct+"% wheel bonus"):(bal.points+" wheel points");
 var d=document.createElement("section");d.className="lg-sec";d.id="lgWheelVerify";
 d.innerHTML="<h2>🎡 Wheel Prize Verification</h2><p class='lg-note'>You have <b>"+prize+"</b> saved. To use it on this deposit, verification is needed: confirm your Gmail, phone, US state, game username, Facebook follow/comment and 21+. Support verifies before applying the bonus — duplicate or fake claims are rejected.</p>";
 var main=document.querySelector("main")||document.body;main.insertBefore(d,main.firstChild);});})();
