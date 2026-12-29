/* Lagertha Meta-level features 2026-12-29. English only. Local + API queue; backend-pending items labelled honestly. */
(function(){
"use strict";
var path=location.pathname;
if(path.indexOf('/admin-portal/login')===0)return;
var $=function(s){return document.querySelector(s)};
var store=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var read=function(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function queue(type,data){var q=read('lg_api_queue',[]);q.push({type:type,data:data,at:new Date().toISOString()});store('lg_api_queue',q);
 try{fetch('https://api.lagerthagaming.cv/queue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:type,data:data})}).catch(function(){})}catch(e){}}
function box(html){var s=document.createElement('section');s.className='bw-box lg-meta';s.innerHTML=html;
 var m=document.querySelector('main')||document.body;m.appendChild(s);return s}

/* Cookie banner */
if(!read('lg_cookie_ok',false)){
 var cb=document.createElement('div');cb.id='lg-cookie';
 cb.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:60;background:#0b1526;color:#fff;border:1px solid #d4af37;border-radius:16px;padding:16px;max-width:640px;margin:auto;box-shadow:0 18px 40px rgba(0,0,0,.6)';
 cb.innerHTML='<b>🍪 Cookies</b><p style="margin:8px 0">We use cookies and device checks to keep your account secure, stop duplicate free-play accounts and remember your settings. See our <a href="/privacy/" style="color:#ffe9a8">Privacy Policy</a>.</p><button id="lg-cookie-ok" style="background:linear-gradient(180deg,#ffe9a8,#d4af37);border:0;border-radius:12px;padding:12px 22px;font-weight:900;cursor:pointer">OK, I understand</button>';
 document.body.appendChild(cb);
 cb.querySelector('#lg-cookie-ok').onclick=function(){store('lg_cookie_ok',true);cb.remove()};
}

/* Announcements feed: real updates only */
if(path==='/'||path==='/player-portal/'||path==='/player-portal/dashboard/'){
 box('<h2>📢 Announcements</h2><ul style="line-height:1.8">'
 +'<li><b>Dec 29:</b> App notifications are live — turn on Allow to get invoice and deposit alerts on your phone.</li>'
 +'<li><b>Dec 29:</b> Chime First Name + Last Name + Tag are now required on deposit, cashout and claim forms.</li>'
 +'<li><b>Dec 28:</b> New 3D theme live across Player, Agent and Admin portals. English only.</li>'
 +'<li><b>Always:</b> USA 21+ only, where eligible. Points load only after we check your payment.</li></ul>');
}

/* Login Accounts Center extras */
if(path==='/login/'){
 var a=$('#lg-accounts')||document.querySelector('main');
 if(a&&!$('#lg-accounts-center')){
  var d=document.createElement('div');d.id='lg-accounts-center';d.className='bw-box';
  d.innerHTML='<h2>🔐 Accounts Center</h2>'
  +'<p>Login with your Gmail or phone number. Player, Agent and Admin accounts stay separate.</p>'
  +'<label>Phone (for OTP login)<input id="lgOtpPhone" type="tel" placeholder="+1 555 000 1234" style="width:100%"></label>'
  +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">'
  +'<button class="btn btn2" id="lgGoogleBtn" type="button">Continue with Google</button>'
  +'<button class="btn btn2" id="lgOtpBtn" type="button">Send OTP Code</button>'
  +'<a class="btn btn2" href="/player-portal/security/">🛡️ Security Center</a></div>'
  +'<p id="lgAuthMsg" class="note" aria-live="polite"></p>';
  a.appendChild(d);
  var msg=d.querySelector('#lgAuthMsg');
  d.querySelector('#lgGoogleBtn').onclick=function(){msg.textContent='Google login is being connected. Please login with Gmail + password for now.';queue('auth_google_pending',{})};
  d.querySelector('#lgOtpBtn').onclick=function(){var ph=d.querySelector('#lgOtpPhone').value.trim();
   if(!ph){msg.textContent='Enter your phone number first.';return}
   msg.textContent='OTP sending is being connected (SMS/email setup pending). Please login with Gmail + password for now.';queue('auth_otp_request',{phone:ph})};
 }
}

/* Player: timeline + play needed + game manager + favorites */
if(path==='/player-portal/dashboard/'||path==='/player-portal/history/'||path==='/player-portal/'){
 var reqs=read('lg_pending_requests',[]);
 var hist=read('lg_history',[]);
 var last=reqs[reqs.length-1];
 var stage=!last?0:(/approved|completed|loaded|paid/i.test(last.status||'')?2:1);
 var steps=['Submitted','Reviewing','Completed'];
 var dep=parseFloat(read('lg_last_deposit',0))||0;
 var wagered=parseFloat(read('lg_wagered',0))||0;
 var need=dep?(dep<=50?dep*5:dep*3):0, cap=dep?(dep<=50?500:1000):0;
 var pct=need?Math.min(100,Math.round(wagered/need*100)):0;
 var favs=read('lg_favs',[]);
 var games=['Juwa','Milky Way','Juwa 2.0','Game Vault','Fire Kirin','Orion Stars','Panda Master','River Sweeps','Vegas Sweeps','Game Room','VBLink'];
 var linked=read('lg_game_usernames',{});
 box('<h2>🧾 My Request Status <span class="bw-badge">USA 21+</span></h2>'
  +(last?'<p><b>'+esc(last.type)+'</b> '+esc(last.id)+' — '+esc(last.status)+'</p>':'<p>No request yet. Claim $3 free play or deposit to start.</p>')
  +'<div style="display:flex;gap:8px;flex-wrap:wrap">'+steps.map(function(s,i){
    return '<span style="padding:10px 14px;border-radius:999px;border:1px solid #d4af37;'+(i<=stage&&last?'background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;font-weight:900':'opacity:.65')+'">'+(i<stage||(i===stage&&last)?'✓ ':'')+s+'</span>'}).join('<span style="align-self:center">→</span>')+'</div>'
  +'<h3 style="margin-top:20px">🎯 Bonus Play needed</h3>'
  +(dep?'<p>Deposit $'+dep+' · Wager needed $'+need+' · Wagered $'+wagered+' · Remaining $'+Math.max(0,need-wagered)+' · Cashout cap $'+cap+'</p>'
        +'<div style="height:16px;background:#222;border-radius:999px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#d4af37,#2ee6a6)"></div></div><p>'+pct+'% complete</p>'
       :'<p>After your first deposit, your wager remaining and cashout cap progress will show here. Rules: $5–$50 → wager 5x, max $500. $51+ → wager 3x, max $1,000.</p>')
  +'<h3 style="margin-top:20px">🎮 My Game Accounts</h3>'
  +'<div style="display:grid;gap:8px">'+games.map(function(g){
     return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="min-width:120px">'+g+'</b>'
     +'<span>'+(linked[g]?esc(linked[g]):'Not linked yet')+'</span>'
     +'<button class="btn btn2 lg-fav2" data-g="'+g+'" type="button">'+(favs.indexOf(g)>=0?'★ Favorite':'☆ Favorite')+'</button>'
     +'<button class="btn btn2 lg-reset" data-g="'+g+'" type="button">Password reset request</button></div>'}).join('')+'</div>'
  +'<p class="note">Favorites and history save on this device and sync to your account when the server sync is connected. Launch a game from My Game Accounts after your account is loaded.</p>'
  +'<p><a class="btn btn2" href="/player-portal/deposit-settings/">⚙️ Deposit Choice</a> <a class="btn btn2" href="/player-portal/security/">🛡️ Security Center</a></p>');
 document.querySelectorAll('.lg-fav2').forEach(function(b){b.onclick=function(){
   var f=read('lg_favs',[]),g=b.dataset.g,i=f.indexOf(g);
   if(i>=0)f.splice(i,1);else f.push(g);store('lg_favs',f);queue('favorites_sync',{favorites:f});
   b.textContent=f.indexOf(g)>=0?'★ Favorite':'☆ Favorite'}});
 document.querySelectorAll('.lg-reset').forEach(function(b){b.onclick=function(){
   queue('game_password_reset',{game:b.dataset.g});b.textContent='✓ Reset requested — support will confirm';b.disabled=true}});
}

/* Agent CRM + commission ledger + promo kit */
if(path.indexOf('/agent-dashboard')===0){
 var leads=read('lg_agent_leads',[]);
 var ledger=read('lg_commission_ledger',[]);
 var s=box('<h2>🤝 Agent CRM — My Leads</h2>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="lgLeadSearch" placeholder="Search lead name..." style="flex:1;min-width:180px">'
  +'<select id="lgLeadStage"><option value="">All stages</option><option>New</option><option>Contacted</option><option>Deposited</option><option>Regular</option><option>VIP</option></select></div>'
  +'<div id="lgLeadList" style="margin-top:12px"></div>'
  +'<h3 style="margin-top:20px">💵 Commission Ledger (my data only)</h3>'
  +(ledger.length?'<table style="width:100%"><tr><th>Date</th><th>Player</th><th>Amount</th><th>Status</th></tr>'
    +ledger.map(function(r){return '<tr><td>'+esc(r.date)+'</td><td>'+esc(r.player)+'</td><td>$'+esc(r.amount)+'</td><td>'+esc(r.status)+'</td></tr>'}).join('')+'</table>'
    :'<p>No commission entries yet. Entries appear as Pending, then Cleared, then Paid after admin verification.</p>')
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn2" id="lgLedgerCsv" type="button">⬇ My Ledger CSV</button>'
  +'<button class="btn btn2" id="lgLedgerPdf" type="button">🖨️ Print / PDF</button></div>'
  +'<h3 style="margin-top:20px">📣 Promo Kit</h3>'
  +'<p>Your invite link with campaign tracking:</p>'
  +'<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="lgUtm" placeholder="Campaign name, e.g. facebook-jan" style="flex:1;min-width:180px">'
  +'<button class="btn btn2" id="lgUtmBtn" type="button">Build tracked link</button></div>'
  +'<p id="lgUtmOut" class="note"></p>'
  +'<p><img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https%3A//lagerthagaming.cv/player-portal/signup/" width="160" height="160" alt="Lagertha Gaming signup QR code"></p>'
  +'<p class="note">Caption: "Lagertha Gaming — $3 free play, 100% signup bonus, 11 games. USA 21+ only, where eligible. Terms apply: lagerthagaming.cv"</p>'
  +'<h3>👥 Team Roles</h3><p>Owner (you) · Manager · Support. Role invites are managed by the owner; permission changes need owner approval.</p>');
 function renderLeads(){
  var q=(s.querySelector('#lgLeadSearch').value||'').toLowerCase();
  var st=s.querySelector('#lgLeadStage').value;
  var rows=leads.filter(function(l){return(!q||(l.name||'').toLowerCase().indexOf(q)>=0)&&(!st||l.stage===st)});
  s.querySelector('#lgLeadList').innerHTML=rows.length?rows.map(function(l,i){
   return '<div style="border:1px solid #444;border-radius:12px;padding:12px;margin:8px 0"><b>'+esc(l.name)+'</b> — '+esc(l.stage||'New')
   +'<br><small>'+esc(l.note||'')+'</small></div>'}).join('')
   :'<p>No leads in this stage yet. Players who signup with your agent link appear here.</p>';
 }
 s.querySelector('#lgLeadSearch').oninput=renderLeads;
 s.querySelector('#lgLeadStage').onchange=renderLeads;renderLeads();
 s.querySelector('#lgLedgerCsv').onclick=function(){
  var rows=[['Date','Player','Amount','Status']].concat(ledger.map(function(r){return[r.date,r.player,r.amount,r.status]}));
  var csv=rows.map(function(r){return r.map(function(x){return '"'+String(x==null?'':x).replace(/"/g,'""')+'"'}).join(',')}).join('\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='my-commission-ledger.csv';a.click()};
 s.querySelector('#lgLedgerPdf').onclick=function(){window.print()};
 s.querySelector('#lgUtmBtn').onclick=function(){
  var c=(s.querySelector('#lgUtm').value||'promo').trim().replace(/\s+/g,'-').toLowerCase();
  var code=read('lg_agent_code','')||'YOUR-CODE';
  s.querySelector('#lgUtmOut').textContent='https://lagerthagaming.cv/player-portal/signup/?agent='+code+'&utm_source=agent&utm_medium=promo&utm_campaign='+c;
  queue('utm_campaign',{campaign:c})};
}

/* Games: extra filters + how-to popup + live badges */
var grid=document.getElementById('gamesGrid');
if(grid){
 var pills=document.querySelector('.pills');
 if(pills&&!document.getElementById('lgExtraPills')){
  var extra=document.createElement('div');extra.id='lgExtraPills';extra.className='pills';
  extra.innerHTML='<button class="pill" data-x="fav">★ Favorites</button><button class="pill" data-x="new">🆕 New</button><button class="pill" data-x="mobile">📱 Mobile</button>';
  pills.parentNode.insertBefore(extra,pills.nextSibling);
  extra.querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){
   var mode=b.dataset.x,favs=read('lg_favs',[]);
   grid.querySelectorAll('.card.game').forEach(function(card){
    var name=(card.querySelector('h3')||{}).textContent||'';
    var show=mode==='mobile'?true:mode==='new'?['Juwa 2.0','VBLink'].indexOf(name)>=0:favs.indexOf(name)>=0;
    card.style.display=show?'':'none'});
   if(mode==='fav'&&!favs.length)alert('No favorites yet. Tap ☆ Favorite in your Player Portal game accounts.');
  }});
 }
 var how={'Juwa':'Slot-style games. Get your account, download the app, login with your username.','Milky Way':'Slot and fish games in one app.','Juwa 2.0':'Updated Juwa platform with slot-style games.','Game Vault':'Slot-style games with bonus features.','Fire Kirin':'Arcade fish-shooting: shoot fish to earn points.','Orion Stars':'Fish and slot-style games.','Panda Master':'Slot and fish-style games.','River Sweeps':'Sweepstakes-style games. Download link comes with your account.','Vegas Sweeps':'Sweepstakes-style slot games.','Game Room':'Slot and fish-style games.','VBLink':'Slot and fish-style games.'};
 function badge(){
  grid.querySelectorAll('.card.game').forEach(function(card){
   if(card.querySelector('.lg-live'))return;
   var name=(card.querySelector('h3')||{}).textContent||'';
   var d=document.createElement('div');d.className='lg-live';
   d.innerHTML='<span style="color:#2ee6a6;font-weight:900">● Live</span> <span style="opacity:.8">📱 Mobile ready · HTTPS download</span>'
    +'<br><button class="btn btn2 lg-how" type="button" style="margin-top:8px">How to play</button>';
   card.appendChild(d);
   d.querySelector('.lg-how').onclick=function(){alert(name+'\n\n'+(how[name]||'Get your account first, then download and login.')+'\n\nUSA 21+ only, where eligible. No win is guaranteed. Check in-game rules before you play.')};
  });
 }
 badge();new MutationObserver(function(){setTimeout(badge,60)}).observe(grid,{childList:true});
}

/* Support ticket id on send (wraps existing box) */
var sendBtn=document.getElementById('lg-support-send');
if(sendBtn&&!sendBtn.dataset.ticket){
 sendBtn.dataset.ticket='1';
 sendBtn.addEventListener('click',function(){
  var tickets=read('lg_tickets',[]);
  var id='LG-TKT-'+Date.now().toString(36).toUpperCase();
  tickets.push({id:id,status:'Open',at:new Date().toISOString()});store('lg_tickets',tickets);
  queue('support_ticket',{id:id});
  var log=document.getElementById('lg-support-log');
  if(log){var d=document.createElement('div');d.textContent='🎫 Ticket '+id+' created. Keep this ID — support can close it after your issue is solved. Alerts go to your app notifications and email.';log.appendChild(d);log.scrollTop=log.scrollHeight}
 },true);
}
})();
