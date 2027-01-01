/* ---- Lagertha UI Order v1 (2027-01-01) ----
   One proper order everywhere, player journey first:
   1 Claim $3  2 Daily Spin  3 Deposit  4 Games  5 Cashout  6 Support
   Then bonuses, rules, app, account, FAQ, emergency last.
   Big tap buttons, clear spacing, floating buttons never overlap. */
(function(){
"use strict";
if(window.__lgUiOrder)return; window.__lgUiOrder=1;
if(/\/(admin-portal|agent-dashboard)\//.test(location.pathname))return;

var ACTIONS=[
 {label:'🎁 Claim $3',href:'/player-portal/claim/',key:'claim',cls:'primary'},
 {label:'🎡 Daily Spin',href:'/player-portal/wheel/',key:'wheel'},
 {label:'💰 Deposit',href:'/player-portal/deposit/',key:'deposit',cls:'green'},
 {label:'🎰 Games',href:'/games/',key:'games'},
 {label:'🏧 Cashout',href:'/player-portal/cashout/',key:'cashout'},
 {label:'🎧 Support',href:'/player-portal/help/',key:'help'}
];

function style(){
 if(document.getElementById('lg-ui-order-style'))return;
 var s=document.createElement('style');s.id='lg-ui-order-style';
 s.textContent=
 /* layout rhythm */
 'main{padding-bottom:110px!important}'
 +'section{scroll-margin-top:90px}'
 +'.wrap,main .wrap{max-width:1080px;margin-left:auto;margin-right:auto}'
 +'h1{line-height:1.12!important}h2{line-height:1.2!important;margin-top:0}'
 +'.card,.lg-sec{border-radius:18px!important}'
 /* big friendly buttons + inputs (old players, mobile) */
 +'.btn,button.btn,a.btn{min-height:52px;display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:13px 20px;border-radius:14px;font-weight:900;text-decoration:none;box-sizing:border-box}'
 +'input,select,textarea{font-size:16px!important;min-height:52px;border-radius:12px;box-sizing:border-box}'
 +'label{font-weight:800}'
 +':focus-visible{outline:3px solid #f5c542;outline-offset:2px}'
 /* quick actions */
 +'#lg-quick{position:relative;z-index:6;max-width:1080px;width:calc(100% - 24px);margin:12px auto 4px;box-sizing:border-box}'
 +'#lg-quick .lg-quick-title{text-align:center;font-weight:1000;letter-spacing:.06em;font-size:13px;opacity:.85;margin:0 0 8px;text-transform:uppercase}'
 +'#lg-quick .lg-quick-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}'
 +'#lg-quick a{min-height:58px;display:flex;align-items:center;justify-content:center;text-align:center;padding:10px 6px;border-radius:16px;background:#ffffff;border:2px solid #b08d3e;color:#000000;font-weight:1000;font-size:15px;text-decoration:none;box-shadow:0 8px 22px rgba(90,70,30,.12)}'
 +'#lg-quick a.primary{background:#b21820;color:#ffffff;border-color:#b21820}'
 +'#lg-quick a.green{background:#ffffff;color:#000000;border-color:#b08d3e}'
 +'#lg-quick a.on{outline:3px solid #fff;outline-offset:1px}'
 +'@media(max-width:760px){#lg-quick .lg-quick-grid{grid-template-columns:repeat(3,1fr)}#lg-quick a{font-size:14px;min-height:56px}}'
 /* floating stack: support right, music left, both above bottom nav */
 +'#lg-support-fab{right:14px!important;bottom:calc(148px + env(safe-area-inset-bottom))!important;z-index:9990!important}'
 +'#lg-music-box{left:12px!important;bottom:calc(84px + env(safe-area-inset-bottom))!important;z-index:9989!important;max-width:calc(100vw - 24px)}'
 +'#installBtn{left:12px!important;bottom:calc(148px + env(safe-area-inset-bottom))!important;z-index:9988!important}'
 +'.btn.float{right:14px!important;bottom:calc(210px + env(safe-area-inset-bottom))!important;z-index:9987!important}'
 +'@media(max-width:760px){#lg-music-box input[type=range]{width:52px!important}}'
 /* bottom nav: equal, readable */
 +'.lg-mnav,.bottomnav{display:none!important}'
 +'.lg-mnav a,.bottomnav a{flex:1;text-align:center;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:13px;font-weight:900}'
 /* tables never break layout */
 +'table{max-width:100%}.lg-tblwrap{overflow-x:auto;-webkit-overflow-scrolling:touch}'
 /* sidebar nav spacing */
 +'.lg-side nav a,.nav a{min-height:48px;display:flex;align-items:center}';
 document.head.appendChild(s);
}

function quickActions(){
 if(document.getElementById('lg-quick'))return;
 var box=document.createElement('nav');box.id='lg-quick';
 box.setAttribute('aria-label','Quick actions');
 var html='<p class="lg-quick-title">Start here — tap one</p><div class="lg-quick-grid">';
 ACTIONS.forEach(function(a){
  var on=location.pathname.indexOf(a.key)>-1?' on':'';
  html+='<a class="'+(a.cls||'')+on+'" href="'+a.href+'">'+a.label+'</a>';
 });
 box.innerHTML=html+'</div>';
 var banner=document.getElementById('lg-festival-banner');
 var main=document.querySelector('main');
 if(banner&&banner.parentNode)banner.parentNode.insertBefore(box,banner.nextSibling);
 else if(main)main.insertBefore(box,main.firstChild);
 else if(document.body)document.body.insertBefore(box,document.body.firstChild);
}

function priority(text,href){
 var t=(text+' '+href).toLowerCase();
 if(/claim|free play|freeplay/.test(t))return 10;
 if(/wheel|spin|jackpot/.test(t))return 20;
 if(/deposit/.test(t))return 30;
 if(/games|game accounts/.test(t))return 40;
 if(/cashout|cash out/.test(t))return 50;
 if(/bonuses|bonus/.test(t))return 60;
 if(/referral|invite/.test(t))return 70;
 if(/dashboard|home/.test(t))return 5;
 if(/history/.test(t))return 80;
 if(/rules/.test(t))return 85;
 if(/faq|questions/.test(t))return 90;
 if(/account|my account/.test(t))return 95;
 if(/help|support/.test(t))return 100;
 if(/player portal|player$/.test(t))return 105;
 if(/signup|create account/.test(t))return 110;
 if(/login/.test(t))return 115;
 if(/agent/.test(t))return 120;
 if(/logout/.test(t))return 130;
 return 75;
}
function reorderNav(nav){
 if(!nav)return;
 var links=Array.prototype.slice.call(nav.querySelectorAll(':scope > a'));
 if(links.length<3)return;
 links.sort(function(a,b){
  return priority(a.textContent,a.getAttribute('href')||'')-priority(b.textContent,b.getAttribute('href')||'');
 });
 links.forEach(function(a){nav.appendChild(a)});
}
function ensureSpinLink(nav){
 if(!nav)return;
 var has=false;
 nav.querySelectorAll('a').forEach(function(a){if(/wheel/.test(a.getAttribute('href')||''))has=true});
 if(has)return;
 var a=document.createElement('a');a.href='/player-portal/wheel/';a.innerHTML='<img data-icon="wheel" alt="" style="width:34px;height:34px;border-radius:9px;object-fit:cover;background:#fff;vertical-align:-10px;margin-right:8px">Daily Spin';if(window.LG_ICONS){var im=a.querySelector('img');if(im&&LG_ICONS.wheel)im.src=LG_ICONS.wheel}
 nav.appendChild(a);
}
function bottomNav(){
 document.querySelectorAll('.lg-mnav,.bottomnav').forEach(function(nav){
  nav.innerHTML=
   '<a href="/">🏠<span>Home</span></a>'
  +'<a href="/player-portal/claim/">🎁<span>Claim</span></a>'
  +'<a href="/player-portal/wheel/">🎡<span>Spin</span></a>'
  +'<a href="/player-portal/deposit/">💰<span>Deposit</span></a>'
  +'<a href="/player-portal/">👤<span>Player</span></a>';
  nav.querySelectorAll('a').forEach(function(a){
   var h=a.getAttribute('href');
   if(h!=='/'&&location.pathname.indexOf(h)===0)a.classList.add('on');
   if(h==='/'&&location.pathname==='/')a.classList.add('on');
  });
 });
}
function headerNav(){
 document.querySelectorAll('header nav.links,header .links').forEach(function(nav){
  if(!nav.querySelector('a[href="/player-portal/wheel/"]')){
   var a=document.createElement('a');a.href='/player-portal/wheel/';a.textContent='Daily Spin';nav.appendChild(a);
  }
  if(!nav.querySelector('a[href="/player-portal/help/"]')){
   var b=document.createElement('a');b.href='/player-portal/help/';b.textContent='Support';nav.appendChild(b);
  }
  reorderNav(nav);
 });
}
function sectionByHeading(re){
 var found=null;
 document.querySelectorAll('main section, main > div').forEach(function(sec){
  if(found)return;
  var h=sec.querySelector('h1,h2');
  if(h&&re.test(h.textContent))found=sec;
 });
 return found;
}
function homepageOrder(){return;
 if(location.pathname!=='/'&&location.pathname!=='/index.html')return;
 var main=document.querySelector('main');if(!main)return;
 var hero=main.querySelector('.hero');
 var cta=hero&&hero.querySelector('.cta');
 if(cta){
  cta.innerHTML=
   '<a class="btn" href="/player-portal/claim/">🎁 Claim $3 Free Play</a>'
  +'<a class="btn" href="/player-portal/wheel/">🎡 Daily Jackpot Spin</a>'
  +'<a class="btn" href="/player-portal/deposit/">💰 Deposit — 100% Bonus</a>'
  +'<a class="btn btn2" href="#games">🎰 View Games</a>'
  +'<a class="btn btn2" href="/player-portal/cashout/">🏧 Cash Out</a>';
 }
 var order=[
  hero,
  document.getElementById('lg-quick'),
  sectionByHeading(/Bonuses for You/i),
  document.getElementById('games'),
  sectionByHeading(/How It Works/i),
  document.getElementById('top'),
  sectionByHeading(/Your Portals/i),
  document.getElementById('rules'),
  document.getElementById('live-extras'),
  document.getElementById('lg-accounts'),
  document.getElementById('faq'),
  sectionByHeading(/Emergency Contact/i)
 ];
 var seen=[];
 order.forEach(function(el){
  if(el&&seen.indexOf(el)<0){seen.push(el);main.appendChild(el)}
 });
}
function start(){
 style();
 quickActions();
 document.querySelectorAll('.lg-side nav,.side .nav,aside .nav').forEach(function(nav){
  ensureSpinLink(nav);reorderNav(nav);
 });
 headerNav();
 bottomNav();
 homepageOrder();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
/* festival banner/music may arrive after us — re-place quick actions once */
setTimeout(function(){
 var q=document.getElementById('lg-quick'),b=document.getElementById('lg-festival-banner');
 if(q&&b&&b.nextSibling!==q)b.parentNode.insertBefore(q,b.nextSibling);
 if(location.pathname==='/'||location.pathname==='/index.html')homepageOrder();
},600);
})();
