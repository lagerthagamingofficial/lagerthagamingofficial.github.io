/* Lagertha play-method choice (Lucas 2026-12-29): ask upfront website / app / chat.
   App features explained; no app = play via chat. Choice saved + sent once. */
(function(){
var KEY='lg_play_method';
var GFORM='https://docs.google.com/forms/d/e/1FAIpQLSd9EvCXkQjArNx8nIAuG0y5fKyYGYwF6Rltw2F6kiE29tOHHQ/formResponse';
function saved(){try{return localStorage.getItem(KEY)||''}catch(e){return''}}
function player(){try{return JSON.parse(localStorage.getItem('lg_player')||'null')||{}}catch(e){return{}}}
function isTest(p){return p.player_code==='LG-ARDM71'||p.player_code==='LG-HMXZDO'||/virginia/i.test((p.email||'')+(p.name||''))}
function notify(method){
  var p=player(),r='LG-METHOD-'+Math.random().toString(36).slice(2,8).toUpperCase();
  var d='Play Method Choice\nReference: '+r+'\nMethod: '+method+
    '\nPlayer: '+(p.name||'-')+'\nGmail: '+(p.email||'-')+'\nPlayer Code: '+(p.player_code||'-')+
    (isTest(p)?'\nTEST - NO LOAD':'');
  try{var b=new URLSearchParams();b.append('entry.177036121','SUPPORT');b.append('entry.2059074653',r);b.append('entry.1470218985',d);
    fetch(GFORM,{method:'POST',mode:'no-cors',body:b})}catch(e){}
}
var css='.pm{margin:0 0 18px}.pm h2{font-size:23px;font-weight:900;margin-bottom:6px}.pm .pmsub{color:#94a3b8;font-size:15px;line-height:1.55;margin-bottom:16px}'
+'.pmgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}'
+'.pmc{background:#0a1220;border:1px solid #1c2a44;border-radius:18px;padding:22px 18px;text-align:left;color:#fff;cursor:pointer;font:inherit;width:100%}'
+'.pmc:hover{border-color:#f5c542}.pmc.on{border-color:#22c55e;box-shadow:0 0 0 2px rgba(34,197,94,.45)}'
+'.pmc img{width:64px;height:64px;border-radius:15px;object-fit:cover;display:block;margin-bottom:12px}'
+'.pmc b{font-size:18px;display:block;margin-bottom:8px}.pmc p{color:#cbd5e1;font-size:14.5px;line-height:1.6}'
+'.pmc ul{color:#94a3b8;font-size:14px;line-height:1.7;margin:10px 0 0 18px}'
+'.pmgo{display:inline-block;margin-top:14px;background:linear-gradient(90deg,#f5c542,#ff9d00);color:#111;font-weight:900;border-radius:11px;padding:12px 18px;font-size:15px}'
+'.pmnote{display:none;margin-top:14px;background:rgba(34,197,94,.13);border:1px solid #22c55e;border-radius:14px;padding:15px 17px;line-height:1.6;font-size:15px}'
+'@media(max-width:900px){.pmgrid{grid-template-columns:1fr}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var html='<section class="pm" id="playMethod"><h2>How do you want to play?</h2>'
+'<p class="pmsub">Pick one — all 3 are fine. You can change anytime. No confusion, we help you in every way.</p>'
+'<div class="pmgrid">'
+'<button type="button" class="pmc" data-m="website"><img data-icon="home" alt=""><b>1. Website</b>'
+'<p>Play right here in your browser. Nothing to download.</p>'
+'<ul><li>$3 free play + 100% first-deposit bonus</li><li>Deposit, cashout, history in one place</li><li>Works on phone and computer</li></ul>'
+'<span class="pmgo">Play on Website</span></button>'
+'<button type="button" class="pmc" data-m="app"><img data-icon="phone" alt=""><b>2. Mobile App ⭐</b>'
+'<p>Best experience — install Lagertha on your phone home screen.</p>'
+'<ul><li>🎁 Daily bonus + free spin wheel</li><li>🔔 Jackpot &amp; bonus alerts, free-play reminders</li><li>⚡ Fast deposit / cashout, invoice on phone</li><li>🎤 Voice support, points &amp; history anytime</li></ul>'
+'<span class="pmgo">Get the App</span></button>'
+'<button type="button" class="pmc" data-m="chat"><img data-icon="chat" alt=""><b>3. Chat Only</b>'
+'<p>No app? No problem — play fully in chat with our team.</p>'
+'<ul><li>Message us game + username + amount</li><li>We send Chime details + your reference</li><li>Send screenshot, we load + send invoice here</li></ul>'
+'<span class="pmgo">Play in Chat</span></button>'
+'</div><div class="pmnote" id="pmNote"></div></section>';
function mount(){
  var main=document.querySelector('main.main')||document.querySelector('main');
  if(!main||document.getElementById('playMethod'))return;
  var sub=main.querySelector('.sub');
  var wrap=document.createElement('div');wrap.innerHTML=html;
  if(sub&&sub.nextSibling)main.insertBefore(wrap.firstChild,sub.nextSibling);
  else main.insertBefore(wrap.firstChild,main.firstChild);
  var cur=saved();
  document.querySelectorAll('.pmc').forEach(function(c){
    if(c.dataset.m===cur)c.classList.add('on');
    c.onclick=function(){
      var m=c.dataset.m,prev=saved();
      document.querySelectorAll('.pmc').forEach(function(x){x.classList.toggle('on',x===c)});
      try{localStorage.setItem(KEY,m)}catch(e){}
      if(prev!==m)notify(m);
      var n=document.getElementById('pmNote');n.style.display='block';
      if(m==='website'){n.innerHTML='✅ <b>Website selected.</b> Tap <b>Claim $3 Free Play</b> or <b>Deposit</b> below to start.';
        setTimeout(function(){location.href='/player-portal/claim/'},900)}
      else if(m==='app'){n.innerHTML='✅ <b>App selected.</b> Opening download — Android / iPhone steps are there. Daily bonus, jackpot alerts and free play will be on your phone.';
        setTimeout(function(){location.href='/download/'},900)}
      else{n.innerHTML='✅ <b>Chat selected.</b> Message us on <a href="https://m.me/legerthagaming" target="_blank" rel="noopener" style="color:#f5c542;font-weight:900">Messenger</a> or use Support chat — send game + username + amount, we do everything in chat.'}
    };
  });
  document.querySelectorAll('#playMethod img[data-icon]').forEach(function(im){
    var d=(window.LG_ICONS||{})[im.getAttribute('data-icon')];if(d)im.src=d});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
