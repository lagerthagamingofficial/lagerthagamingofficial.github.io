/* Lagertha mobile-perfect pack 2026-12-28 */
(function(){
"use strict";
function ready(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
ready(function(){
 var path=location.pathname;
 var isAdmin=path.indexOf("/admin-portal/")===0;
 var isAgent=path.indexOf("/agent-dashboard/")===0;
 var isPlayer=path.indexOf("/player-portal/")===0;
 /* Generic drawer/topbar/bottom-nav for pages that lack them */
 var side=document.querySelector(".lg-side");
 if(!side){
   side=document.createElement("aside");side.className="lg-side";side.id="lgSide";
   side.innerHTML='<div class="lg-logo">LAGERTHA <b>GAMING</b></div><div class="lg-tag">Premium Gaming Platform</div><nav>'+
    '<a href="/">🏠 Dashboard</a><a href="/games/">🎰 Games</a><a href="/bonuses/">🎁 Bonuses</a>'+
    '<a href="/rules/">📜 Rules</a><a href="/faq/">❓ FAQ</a><a href="/player-portal/">👤 Player Portal</a>'+
    '<a href="/agent-dashboard/">🤝 Agent Portal</a><a href="https://t.me/lagerthagamingofficial">💬 Support</a></nav>'+
    '<div class="lg-age">USA 21+ ONLY</div>';
   document.body.insertBefore(side,document.body.firstChild);
 }
 if(!side.id)side.id="lgSide";
 var top=document.querySelector(".lg-top");
 if(!top){
   top=document.createElement("div");top.className="lg-top";
   top.innerHTML='<button class="lg-burger" type="button">☰</button><b>Lagertha Gaming</b>';
   var anchor=document.querySelector("main")||document.body.firstChild;
   if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(top,anchor);else document.body.appendChild(top);
 }
 var burger=top.querySelector(".lg-burger");
 if(!burger){burger=document.createElement("button");burger.className="lg-burger";burger.type="button";burger.textContent="☰";top.insertBefore(burger,top.firstChild)}
 burger.setAttribute("aria-label","Open menu");burger.setAttribute("aria-controls",side.id);burger.setAttribute("aria-expanded","false");
 if(!top.querySelector(".lg-mobile-logo")){
   var logo=document.createElement("a");logo.className="lg-mobile-logo";logo.href="/";
   logo.innerHTML="LAGERTHA <b>GAMING</b>";logo.setAttribute("aria-label","Lagertha Gaming home");
   top.insertBefore(logo,burger.nextSibling);
 }
 if(!top.querySelector(".lg-top-actions")&&!isAdmin){
   var actions=document.createElement("div");actions.className="lg-top-actions";
   if(isPlayer)actions.innerHTML='<a class="lg-join" href="/player-portal/claim/">🎁 Claim</a><a class="lg-login" href="/player-portal/login/">Login</a>';
   else if(isAgent)actions.innerHTML='<a class="lg-join" href="/agent-dashboard/signup/">Join</a><a class="lg-login" href="/agent-dashboard/login/">Login</a>';
   else actions.innerHTML='<a class="lg-join" href="/signup/">Join</a><a class="lg-login" href="/login/">Login</a>';
   top.appendChild(actions);
 }
 /* Backdrop + close */
 var backdrop=document.getElementById("lgDrawerBackdrop");
 if(!backdrop){backdrop=document.createElement("div");backdrop.id="lgDrawerBackdrop";backdrop.setAttribute("aria-hidden","true");document.body.appendChild(backdrop)}
 var closeBtn=side.querySelector(".lg-drawer-close");
 if(!closeBtn){closeBtn=document.createElement("button");closeBtn.className="lg-drawer-close";closeBtn.type="button";
   closeBtn.textContent="✕";closeBtn.setAttribute("aria-label","Close menu");side.insertBefore(closeBtn,side.firstChild)}
 function setOpen(open){
   side.classList.toggle("open",!!open);
   backdrop.classList.toggle("on",!!open);
   document.body.classList.toggle("lg-drawer-open",!!open&&window.innerWidth<=860);
   burger.setAttribute("aria-expanded",open?"true":"false");
   burger.setAttribute("aria-label",open?"Close menu":"Open menu");
 }
 function close(){setOpen(false)}
 setOpen(false); /* default closed, every load */
 burger.onclick=function(e){e.preventDefault();setOpen(!side.classList.contains("open"))};
 closeBtn.onclick=function(e){e.preventDefault();close()};
 backdrop.addEventListener("click",close);
 document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
 side.querySelectorAll("nav a").forEach(function(a){a.addEventListener("click",close)});
 window.addEventListener("resize",function(){if(window.innerWidth>860)close()});
 /* Swipe left on drawer/backdrop closes */
 var startX=null,startY=null;
 function ts(e){var t=e.changedTouches&&e.changedTouches[0];if(t){startX=t.clientX;startY=t.clientY}}
 function te(e){var t=e.changedTouches&&e.changedTouches[0];if(!t||startX===null)return;
   var dx=t.clientX-startX,dy=Math.abs(t.clientY-startY);
   if(dx<-50&&dy<80)close();startX=startY=null}
 [side,backdrop].forEach(function(el){el.addEventListener("touchstart",ts,{passive:true});
   el.addEventListener("touchend",te,{passive:true})});
 /* Bottom nav: create if missing, clear active state */
 var mnav=document.querySelector(".lg-mnav");
 if(!mnav&&!isAdmin){
   mnav=document.createElement("nav");mnav.className="lg-mnav";mnav.setAttribute("aria-label","Mobile");
   mnav.innerHTML=isAgent?
    '<a href="/agent-dashboard/">🏠 Home</a><a href="/agent-dashboard/dashboard/">📊 Dashboard</a><a href="/agent-dashboard/players/">👥 Players</a><a href="/agent-dashboard/ads/">📣 Ads</a><a href="https://t.me/lagerthagamingofficial">💬 Support</a>':
    '<a href="/">🏠 Home</a><a href="/games/">🎰 Games</a><a href="/player-portal/claim/">🎁 Claim</a><a href="/player-portal/">👤 Player</a><a href="/agent-dashboard/">🤝 Agent</a>';
   document.body.appendChild(mnav);
 }
 if(mnav){
   var links=[].slice.call(mnav.querySelectorAll("a[href]"));
   var best=null,bestLen=-1;
   links.forEach(function(a){
     var href=a.getAttribute("href")||"";
     if(href.charAt(0)!=="/")return;
     var clean=href.split("#")[0];
     if(clean&&path.indexOf(clean)===0&&clean.length>bestLen){best=a;bestLen=clean.length}
     if(path==="/"&&clean==="/"){best=a;bestLen=99}
   });
   if(best){links.forEach(function(a){a.classList.toggle("on",a===best);
     if(a===best)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
 }
 /* Floating de-overlap */
 var install=document.getElementById("installBtn");
 if(install){install.style.display="none";install.setAttribute("aria-hidden","true");install.tabIndex=-1}
 function killFast(){var f=document.getElementById("lgFastSupport");if(f)f.remove()}
 killFast();setTimeout(killFast,400);setTimeout(killFast,1200);
 var sound=document.getElementById("soundToggle");
 if(sound&&side&&!side.contains(sound)){
   var age=side.querySelector(".lg-age");
   if(age)side.insertBefore(sound,age);else side.appendChild(sound);
 }
 /* Back to top, small, opposite the single Support pill */
 if(!document.getElementById("lgBackTop")){
   var bt=document.createElement("button");bt.id="lgBackTop";bt.type="button";bt.textContent="↑";
   bt.setAttribute("aria-label","Back to top");
   bt.onclick=function(){window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};
   document.body.appendChild(bt);
   var onScroll=function(){bt.classList.toggle("on",window.scrollY>600)};
   window.addEventListener("scroll",onScroll,{passive:true});onScroll();
 }
 /* Tables: horizontal scroll wrapper */
 document.querySelectorAll("table").forEach(function(t){
   if(t.closest(".lg-table-scroll,.lg-tblwrap"))return;
   var w=document.createElement("div");w.className="lg-table-scroll";
   t.parentNode.insertBefore(w,t);w.appendChild(t);
 });

 /* One-tap quick actions: home + player dashboard */
 if((path==="/"||path==="/player-portal/dashboard/"||path==="/player-portal/")&&!document.getElementById("lgQuick")){
   var q=document.createElement("nav");q.id="lgQuick";q.className="lg-quick";q.setAttribute("aria-label","Quick actions");
   q.innerHTML='<a href="/player-portal/claim/">🎁 Claim $3</a><a href="/player-portal/deposit/">💰 Deposit</a>'+
    '<a href="/player-portal/cashout/">🏧 Cashout</a><a href="/player-portal/wheel/">🎡 Bonus Wheel</a>';
   var main=document.querySelector("main");
   if(top&&top.parentNode)top.parentNode.insertBefore(q,top.nextSibling);
   else if(main)main.insertBefore(q,main.firstChild);
 }
 /* Big font option, saved on device */
 try{if(localStorage.getItem("lg_big_font")==="1")document.documentElement.classList.add("lg-big-font")}catch(e){}
 if(side&&!document.getElementById("lgFontToggle")){
   var ft=document.createElement("button");ft.id="lgFontToggle";ft.className="btn btn2";ft.type="button";
   var paint=function(){ft.textContent=document.documentElement.classList.contains("lg-big-font")?"🔠 Text: Big (tap for Normal)":"🔠 Text: Normal (tap for Big)"};
   paint();
   ft.onclick=function(){var on=document.documentElement.classList.toggle("lg-big-font");
     try{localStorage.setItem("lg_big_font",on?"1":"0")}catch(e){} paint()};
   var age2=side.querySelector(".lg-age");
   if(age2)side.insertBefore(ft,age2);else side.appendChild(ft);
 }
 /* Copy buttons for referral/link inputs without one */
 document.querySelectorAll("input[readonly],input[id*='refLink'],input[id*='Link']").forEach(function(inp){
   if(inp.dataset.lgCopy||!inp.value)return;
   var near=inp.parentElement&&inp.parentElement.textContent||"";
   if(/copy/i.test(near))return;
   inp.dataset.lgCopy="1";
   var cb=document.createElement("button");cb.type="button";cb.className="btn btn2";cb.textContent="📋 Copy";
   cb.style.marginTop="8px";
   cb.onclick=function(){var done=function(){cb.textContent="✅ Copied";setTimeout(function(){cb.textContent="📋 Copy"},1800)};
     if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(inp.value).then(done).catch(function(){inp.select();document.execCommand("copy");done()});
     else{inp.select();document.execCommand("copy");done()}};
   inp.parentNode.insertBefore(cb,inp.nextSibling);
 });
 window.lgCloseDrawer=close;
});
})();
