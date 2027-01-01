
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const toast=m=>{let t=$('#lg-toast');if(!t){t=document.createElement('div');t.id='lg-toast';document.body.appendChild(t)}t.textContent=m;t.style.display='block';setTimeout(()=>t.style.display='none',6000)};
const notify=(title,body)=>{try{if('Notification'in window){if(Notification.permission==='granted')new Notification(title,{body});else if(Notification.permission!=='denied')Notification.requestPermission()}}catch(e){}};
async function post(path,data){try{const r=await fetch('https://api.lagerthagaming.cv'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});return r.ok}catch(e){return false}}
// Agent -> Player record from link
const q=new URLSearchParams(location.search);const agent=q.get('agent')||q.get('ref')||q.get('agent_code');
if(agent)store('lg_agent_code',agent);
// 3D logos: support / deposit / cashout / games
const icons=[[/player support|support|help/i,'🎧',''],[/deposit/i,'💰','em'],[/cashout|cash out/i,'🏆',''],[/juwa/i,'👑',''],[/milky/i,'🌌',''],[/game vault/i,'🔐',''],[/fire kirin/i,'🔥',''],[/orion/i,'⭐',''],[/panda/i,'🐼',''],[/river/i,'🌊','em'],[/vegas/i,'🎰',''],[/game room/i,'🎮',''],[/vblink/i,'💎','em']];
$$('h1,h2,h3,.game,.card').forEach(el=>{const txt=el.textContent||'';for(const[re,ic,cls]of icons){if(re.test(txt)&&!el.querySelector('.lg3d-badge')){const b=document.createElement('span');b.className='lg3d-badge '+cls;b.textContent=ic;b.setAttribute('aria-hidden','true');el.prepend(b);break}}});
// Scrollable data + search
$$('table').forEach(t=>{if(!t.parentElement.classList.contains('lg-scroll')){const w=document.createElement('div');w.className='lg-scroll';t.parentNode.insertBefore(w,t);w.appendChild(t);
const s=document.createElement('input');s.placeholder='Search data...';s.style.cssText='width:100%;margin:8px 0;padding:12px;border-radius:12px';s.oninput=()=>{const v=s.value.toLowerCase();t.querySelectorAll('tr').forEach((r,i)=>{if(i)r.style.display=r.textContent.toLowerCase().includes(v)?'':'none'})};w.parentNode.insertBefore(s,w)}});
// Support message + voice inside app
const fab=document.createElement('button');fab.id='lg-support-fab';fab.textContent='🎧 Support';document.body.appendChild(fab);
const box=document.createElement('div');box.id='lg-support-box';box.innerHTML='<button id="lg-support-close" aria-label="Close support" style="float:right;background:none;border:0;color:#fff;font-size:22px;cursor:pointer">×</button><h3>🎧 Player Support</h3><p>Chat inside the app. Tap the microphone and speak. Quick answers are instant; a human can continue on Telegram/Messenger.</p><div id="lg-support-log"></div><input id="lg-support-input" placeholder="Type your message..." style="width:100%;padding:12px;border-radius:12px"><div style="display:flex;gap:8px;margin-top:8px"><button id="lg-support-send" style="flex:1">Send</button><button id="lg-support-voice" style="flex:1">🎤 Voice</button></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><a href="https://t.me/LagerthaGamingOfficialBot" target="_blank" rel="noopener" style="text-align:center;padding:11px;border-radius:12px;background:#0ea5e9;color:#fff;font-weight:800;text-decoration:none">✈️ Telegram</a><a href="https://m.me/legerthagaming" target="_blank" rel="noopener" style="text-align:center;padding:11px;border-radius:12px;background:#8b5cf6;color:#fff;font-weight:800;text-decoration:none">💬 Messenger</a><a href="/player-portal/help/" style="text-align:center;padding:11px;border-radius:12px;background:#f5c542;color:#111;font-weight:800;text-decoration:none">🎬 Help Videos</a><a href="/player-portal/guide/" style="text-align:center;padding:11px;border-radius:12px;background:#1e293b;color:#fff;font-weight:800;text-decoration:none">📖 Player Guide</a></div><p style="font-size:12.5px;opacity:.85;margin:10px 0 0">One ID/Page not replying? Use Telegram or Messenger backup — same team. Support never asks for your password.</p>';
document.body.appendChild(box);fab.onclick=()=>box.classList.toggle('open');box.querySelector('#lg-support-close').onclick=()=>box.classList.remove('open');
const log=box.querySelector('#lg-support-log');const renderLog=()=>{log.innerHTML=read('lg_support_messages',[]).slice(-20).map(m=>'<div>'+m.text.replace(/</g,'&lt;')+'</div>').join('');log.scrollTop=log.scrollHeight};renderLog();
const faqBot=t=>{const s=t.toLowerCase();
 if(/free|claim|\$3/.test(s))return 'To claim $3 free play: Player Portal → Claim $3, fill your name, Gmail, phone, US state and game. One per person/device until first verified deposit; no 24-hour reset. Daily Jackpot Spin is the only free-play exception (20% total chance). Reach 50 points to redeem 20% ($10).';
 if(/deposit|chime|btc|bitcoin|pay/.test(s))return 'Minimum deposit is $5 by Chime or BTC. Support confirms the payment details and your reference number before you pay. Write only the reference number in the payment note. Points load after we check your payment.';
 if(/cash ?out|redeem|withdraw/.test(s))return 'Cashout: $5–$10 deposit → wager 5x, max $100. $11–$30 → wager 5x, max $300. $31–$50 → wager 5x, max $500. $51+ → wager 3x, max $1,000. Minimum cashout $10, one cashout per deposit cycle. Account + reference must match and deposit must be checked. One mistake gets 1 correction chance.';
 if(/bonus|signup|regular|referral/.test(s))return 'Bonuses: 100% signup, 20% regular, $3 free play, 30% referral credit after your invited player deposit is checked and verified. Terms apply, USA 21+ only where eligible.';
 if(/login|password|account/.test(s))return 'Use Player Portal → Login with your Gmail and password. Never share your password with anyone — support never asks for it.';
 if(/game|juwa|milky|kirin|orion|panda|river|vegas|vault|vblink/.test(s))return 'We have 11 games: Juwa, Milky Way, Juwa 2.0, Game Vault, Fire Kirin, Orion Stars, Panda Master, River Sweeps, Vegas Sweeps, Game Room and VBLink. Get your account first, then download/play.';
 return 'Thanks! A support member will reply here. For a faster human reply, message us on Telegram (t.me/lagerthagamingofficial) or Messenger, or email support@lagerthagaming.cv with your reference number.'};
async function sendSupport(text){if(!text.trim())return;const msgs=read('lg_support_messages',[]);msgs.push({text,at:new Date().toISOString(),page:location.pathname});store('lg_support_messages',msgs);renderLog();const ok=await post('/support/message',{text,page:location.pathname});const m2=read('lg_support_messages',[]);m2.push({text:'Support: '+faqBot(text),at:new Date().toISOString(),page:location.pathname});store('lg_support_messages',m2);renderLog();toast(ok?'Message sent to Player Support.':'Message saved. Support will reply here.')}
box.querySelector('#lg-support-send').onclick=()=>{const i=box.querySelector('#lg-support-input');sendSupport(i.value);i.value=''};
box.querySelector('#lg-support-voice').onclick=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('Voice typing is not supported on this browser. Please type your message.');return}const r=new SR();r.lang='en-US';r.onresult=e=>{const t=e.results[0][0].transcript;box.querySelector('#lg-support-input').value=t;sendSupport(t)};r.onerror=()=>toast('Voice could not be heard. Please try again.');r.start();toast('Listening... speak now.')};
// Signup notification: email / phone / Facebook + agent record
document.addEventListener('submit',async e=>{
 const f=e.target;const data={};new FormData(f).forEach((v,k)=>data[k]=String(v));
 const path=location.pathname;
 if(/signup|register|claim/.test(path)){
  const rec={name:data.name||data.full_name||'',email:data.email||'',phone:data.phone||'',facebook:data.facebook||data.facebook_url||'',agent_code:data.agent_code||data.agent||read('lg_agent_code',''),page:path,at:new Date().toISOString()};
  const recs=read('lg_agent_player_records',[]);recs.push(rec);store('lg_agent_player_records',recs);
  const queue=read('lg_notification_queue',[]);queue.push({type:'signup_welcome',...rec,channels:['email','phone','facebook']});store('lg_notification_queue',queue);
  post('/notify/signup',rec);notify('Welcome to Lagertha Gaming','Your account notification is on its way.');
  toast('Welcome! Notification queued for your email, phone and Facebook.');
 }
 if(/deposit|cashout/.test(path)){
  const req={id:'LG-'+Date.now().toString(36).toUpperCase(),type:path.includes('cashout')?'Cashout':'Deposit',data,page:path,at:new Date().toISOString(),status:'Pending'};
  const reqs=read('lg_pending_requests',[]);reqs.push(req);store('lg_pending_requests',reqs);post('/admin/request',req);
  notify('New '+req.type+' Request','Admin approval is pending.');toast(req.type+' request sent. Admin approval is pending.');
 }
},true);
// Admin approve / disapprove + agent-player records
if(/admin-portal|agent-dashboard/.test(location.pathname)){
 const sec=document.createElement('section');sec.className='bw-box';sec.id='lg-admin-queue';
 const render=()=>{const reqs=read('lg_pending_requests',[]);const recs=read('lg_agent_player_records',[]);
  sec.innerHTML='<h2>🔔 Pending Requests — Approve / Disapprove</h2>'+(reqs.length?reqs.map((r,i)=>'<div class="lg-scroll" style="margin:10px 0"><b>'+r.type+'</b> '+r.id+' — '+r.status+'<br><small>'+r.at+'</small><div style="display:flex;gap:8px;margin-top:8px"><button class="lg-approve" data-a="'+i+'">✅ Approve</button><button class="lg-disapprove" data-d="'+i+'">❌ Disapprove</button></div></div>').join(''):'<p>No pending requests.</p>')
  +'<h2 style="margin-top:24px">👥 Agent → Player Records</h2><div class="lg-scroll"><table><tr><th>Player</th><th>Email</th><th>Phone</th><th>Facebook</th><th>Agent Code</th><th>Date</th></tr>'
  +(recs.length?recs.map(r=>'<tr><td>'+(r.name||'-')+'</td><td>'+(r.email||'-')+'</td><td>'+(r.phone||'-')+'</td><td>'+(r.facebook||'-')+'</td><td>'+(r.agent_code||'-')+'</td><td>'+r.at+'</td></tr>').join(''):'<tr><td colspan="6">No records yet.</td></tr>')+'</table></div>'
  +'<p><button id="lg-export">⬇ Download Data (Excel CSV)</button></p>';
  sec.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{reqs[+b.dataset.a].status='Approved';store('lg_pending_requests',reqs);post('/admin/approve',reqs[+b.dataset.a]);notify('Request Approved',reqs[+b.dataset.a].id);render();toast('Approved. Automation started.')});
  sec.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{reqs[+b.dataset.d].status='Disapproved';store('lg_pending_requests',reqs);post('/admin/disapprove',reqs[+b.dataset.d]);render();toast('Disapproved.')});
  const ex=sec.querySelector('#lg-export');if(ex)ex.onclick=()=>{const rows=[['Player','Email','Phone','Facebook','Agent Code','Date'],...recs.map(r=>[r.name,r.email,r.phone,r.facebook,r.agent_code,r.at])];const csv=rows.map(r=>r.map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='lagertha-data.csv';a.click()};
 };
 render();(document.querySelector('main')||document.body).appendChild(sec);
 const pending=read('lg_pending_requests',[]).filter(r=>r.status==='Pending').length;if(pending)notify('Lagertha Admin',pending+' pending request(s) need approval.');
}
})();

/* ---- Lagertha Install System v3 (2026-12-29): every download/install button visibly acts ---- */
(function(){
var ua=navigator.userAgent||'';
var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var isAndroid=/Android/i.test(ua);
var inApp=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Telegram|Line\/|Twitter/i.test(ua);
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;window.__lgDeferredPrompt=e;});
window.addEventListener('appinstalled',function(){deferred=null;toast2('✅ Lagertha app installed. Check your home screen.');});
if('serviceWorker' in navigator&&location.pathname.indexOf('/admin-portal/')!==0){
  navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(function(r){if(r&&r.update)r.update();}).catch(function(){});
}
function toast2(m){var t=document.getElementById('lg-toast');if(!t){t=document.createElement('div');t.id='lg-toast';document.body.appendChild(t);}t.textContent=m;t.style.display='block';setTimeout(function(){t.style.display='none';},7000);}
function portal(){return location.pathname.indexOf('/agent-dashboard/')===0?'/agent-dashboard/':'/player-portal/';}
function copyLink(btn){
  var url='https://lagerthagaming.cv/download/';
  function done(){if(btn)btn.textContent='✅ Link Copied';toast2('Link copied. Paste it in '+(isIOS?'Safari':'Chrome')+' to install.');}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done).catch(function(){fallback();});}
  else fallback();
  function fallback(){var ta=document.createElement('textarea');ta.value=url;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done();}catch(e){toast2('Copy this link: '+url);}ta.remove();}
}
function stepsHTML(platform){
  if(platform==='ios')return '<ol style="font-size:18px;line-height:1.7;padding-left:26px;margin:12px 0;text-align:left">'
    +'<li>Open this page in <b>Safari</b>'+(inApp?' (you are inside another app now — tap <b>Copy Link</b> below and paste it in Safari)':'')+'.</li>'
    +'<li>Tap the <b>Share</b> button (square with arrow up) at the bottom.</li>'
    +'<li>Tap <b>Add to Home Screen</b>.</li>'
    +'<li>Tap <b>Add</b>. The Lagertha icon appears on your home screen.</li></ol>';
  return '<ol style="font-size:18px;line-height:1.7;padding-left:26px;margin:12px 0;text-align:left">'
    +'<li>Open this page in <b>Chrome</b>'+(inApp?' (you are inside another app now — tap <b>Copy Link</b> below and paste it in Chrome)':'')+'.</li>'
    +'<li>Tap the Chrome menu <b>⋮</b> (top right).</li>'
    +'<li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li>'
    +'<li>Tap <b>Install / Add</b>. The Lagertha icon appears on your home screen.</li></ol>';
}
function openInstall(platform){
  platform=platform||(isIOS?'ios':'android');
  var old=document.getElementById('lg-install-modal');if(old)old.remove();
  var m=document.createElement('div');m.id='lg-install-modal';m.className='open';
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Install Lagertha App');
  m.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.78);z-index:10002;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box';
  var canPrompt=platform==='android'&&!!deferred;
  m.innerHTML='<div style="background:linear-gradient(160deg,#102544,#050a14);color:#fff;border:1px solid #d4af37;border-radius:20px;max-width:440px;width:100%;max-height:92vh;overflow:auto;padding:24px;box-sizing:border-box;text-align:center;box-shadow:0 24px 50px rgba(0,0,0,.65)">'
    +'<div style="font-size:44px">👑</div>'
    +'<h2 style="margin:6px 0;font-size:26px;color:#ffe9a8">Install Lagertha App</h2>'
    +(standalone?'<p style="font-size:18px">✅ The app is already installed on this device.</p>'
      :'<p style="font-size:17px;margin:6px 0">Free. One tap opening, like a real app.</p>'
      +'<div style="display:flex;gap:10px;margin:14px 0">'
      +'<button type="button" data-lg-tab="android" style="flex:1;min-height:56px;font-size:18px;border-radius:14px;cursor:pointer;background:'+(platform==='android'?'linear-gradient(180deg,#ffe9a8,#d4af37)':'#fff')+';color:#231a02;border:2px solid #d4af37;font-weight:900">🤖 Android</button>'
      +'<button type="button" data-lg-tab="ios" style="flex:1;min-height:56px;font-size:18px;border-radius:14px;cursor:pointer;background:'+(platform==='ios'?'linear-gradient(180deg,#ffe9a8,#d4af37)':'#fff')+';color:#231a02;border:2px solid #d4af37;font-weight:900">🍎 iPhone</button></div>'
      +(canPrompt?'<button type="button" data-lg-install-now style="width:100%;min-height:64px;font-size:21px;font-weight:900;border:0;border-radius:16px;cursor:pointer;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;margin:6px 0">⬇️ Install Now</button>':'')
      +'<div data-lg-steps>'+stepsHTML(platform)+'</div>'
      +'<p data-lg-msg aria-live="polite" style="font-size:16px;min-height:22px"></p>'
      +(inApp?'<button type="button" data-lg-copy style="width:100%;min-height:58px;font-size:18px;font-weight:900;border:0;border-radius:16px;cursor:pointer;background:linear-gradient(180deg,#ffe9a8,#d4af37);color:#231a02;margin:6px 0">📋 Copy Link</button>':''))
    +'<a href="'+portal()+'" style="display:block;text-align:center;padding:17px;font-size:19px;font-weight:900;border-radius:16px;margin:10px 0;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;text-decoration:none">▶ Open '+(portal()==='/agent-dashboard/'?'Agent':'Player')+' Portal</a>'
    +'<button type="button" data-lg-close style="width:100%;min-height:54px;font-size:17px;font-weight:800;border-radius:14px;cursor:pointer;background:transparent;color:#ffe9a8;border:1px solid #d4af37">Close</button>'
    +'<p style="font-size:13px;opacity:.8;margin:10px 0 0">USA 21+ only, where eligible.</p></div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){if(e.target===m)m.remove();});
  m.querySelector('[data-lg-close]').onclick=function(){m.remove();};
  m.querySelectorAll('[data-lg-tab]').forEach(function(b){b.onclick=function(){openInstall(b.getAttribute('data-lg-tab'));};});
  var cp=m.querySelector('[data-lg-copy]');if(cp)cp.onclick=function(){copyLink(cp);};
  var now=m.querySelector('[data-lg-install-now]');
  if(now)now.onclick=async function(){
    var msg=m.querySelector('[data-lg-msg]');
    if(!deferred){msg.textContent='Follow the steps below:';return;}
    try{deferred.prompt();var c=await deferred.userChoice;deferred=null;
      if(c&&c.outcome==='accepted'){msg.textContent='✅ Installing… check your home screen.';now.style.display='none';}
      else{msg.textContent='Install cancelled. You can also follow the steps below.';}
    }catch(err){msg.textContent='Follow the steps below:';}
  };
  var closeBtn=m.querySelector('[data-lg-close]');if(closeBtn)closeBtn.focus();
}
window.lgInstall=openInstall;
if(!standalone){setTimeout(function(){var b=document.getElementById('installBtn');if(b)b.style.display='block';},900);}
var IDS={iosBtn:'ios',andBtn:'android',homeDownloadIOS:'ios',homeDownloadAndroid:'android',lgDownloadIOS:'ios',lgDownloadAndroid:'android',installBtn:null};
document.addEventListener('click',function(e){
  var el=e.target&&e.target.closest?e.target.closest('a,button'):null;
  if(!el||el.closest('#lg-install-modal'))return;
  var platform=null,hit=false;
  if(el.id&&Object.prototype.hasOwnProperty.call(IDS,el.id)){hit=true;platform=IDS[el.id];}
  var href=el.getAttribute&&el.getAttribute('href');
  if(href){try{var p=new URL(href,location.href).pathname;
    if(p==='/download/ios/'||p==='/app/ios/'){hit=true;platform='ios';}
    else if(p==='/download/android/'||p==='/app/android/'){hit=true;platform='android';}
    else if(p==='/download/'||p==='/app/'){hit=true;}
  }catch(err){}}
  if(!hit){var txt=(el.innerText||'').trim();
    if(/^(📱\s*)?(get the app|download app|install( lagertha| player| agent)? app)$/i.test(txt))hit=true;}
  if(!hit)return;
  e.preventDefault();e.stopPropagation();
  openInstall(platform||(isIOS?'ios':'android'));
},true);
})();

/* ---- Lagertha App Notifications + Web Push (2026-12-29) ----
   In-app bell/list + phone top-bar push (Web Push).
   Real server push needs: user taps Enable + Allow, subscription saved,
   VPS push sender deployed. iOS: Add to Home Screen PWA first. */
(function(){
var path=location.pathname;
var role=path.indexOf('/agent-dashboard/')===0?'agent':path.indexOf('/admin-portal/')===0?'admin':path.indexOf('/player-portal/')===0?'player':null;
if(!role)return;
var VAPID_PUBLIC='BCMjyMPDl4rXqE0ZOSe2ytcKqZiaIZH8RJBjgElHvEgkPDY-DYsA-SYGJOsInFDrHTSJEpZU2OoNhxruEzmDLyE';
var KEY='lg_app_notifications_'+role;
function read(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function list(){return read(KEY,[])}
function save(l){store(KEY,l.slice(0,100))}
function apiQueue(item){var q=read('lg_notification_api_queue',[]);q.push(item);store('lg_notification_api_queue',q.slice(-100));
  try{fetch('https://api.lagerthagaming.cv/notifications',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)}).then(function(r){if(r.ok){var q2=read('lg_notification_api_queue',[]).filter(function(x){return x.id!==item.id});store('lg_notification_api_queue',q2)}}).catch(function(){})}catch(e){}}
function add(type,title,body,meta){
  meta=meta||{};var id=meta.id||(type+'-'+(meta.reference||meta.invoice_no||'')+'-'+(meta.at||Date.now()));
  var l=list();if(l.some(function(n){return n.id===id}))return null;
  var n={id:id,type:type,title:title,body:body,invoice_no:meta.invoice_no||'',reference:meta.reference||'',
    amount:meta.amount==null?'':meta.amount,url:meta.url||'',at:meta.at||new Date().toISOString(),read:false};
  l.unshift(n);save(l);apiQueue(Object.assign({role:role},n));render();return n;
}
window.lgNotify=function(r,type,title,body,meta){if(r===role)return add(type,title,body,meta)};
/* Seed welcome + demo example invoice (?demo=invoice) */
if(!list().length){
  add('welcome','🔔 Notifications On','Invoice, deposit, cashout and bonus updates will appear here.',{id:'welcome-'+role});
}
if(new URLSearchParams(location.search).get('demo')==='invoice'){
  add('invoice','🧾 Invoice INV-20261229-0001','EXAMPLE: Deposit $20 loaded. Reference LG-EXAMPLE-001. Tap to view history.',
    {id:'demo-invoice-1',invoice_no:'INV-20261229-0001',reference:'LG-EXAMPLE-001',amount:20,url:'/player-portal/history/'});
}
/* Sync existing local records -> notifications (dedupe by id) */
function sync(){
  read('lg_pending_requests',[]).forEach(function(r){
    if(role==='admin')add('request','🔔 New '+r.type+' Request',r.id+' — '+r.status+'. Approve / Disapprove in Admin.',{id:'req-'+r.id+'-'+r.status,reference:r.id,at:r.at});
    if(role==='player')add(r.type.toLowerCase(),'🧾 '+r.type+' '+r.status,'Reference '+r.id,{id:'req-'+r.id+'-'+r.status,reference:r.id,at:r.at,url:'/player-portal/history/'});
    if(role==='agent')add('player_deposit','💰 Player '+r.type,r.id+' — '+r.status,{id:'req-'+r.id+'-'+r.status,reference:r.id,at:r.at});
  });
  if(role==='agent')read('lg_agent_player_records',[]).forEach(function(r,i){
    add('signup','👤 New Player Signup',(r.name||'Player')+' joined from your link.',{id:'signup-'+(r.email||i)+'-'+r.at,at:r.at});
  });
  read('lg_notification_queue',[]).forEach(function(q,i){
    if(q.type==='signup_welcome'&&role==='player')add('welcome','👑 Welcome to Lagertha Gaming','Your account is ready. $3 free play claim is open.',{id:'signup-welcome-'+q.at,at:q.at});
  });
}
/* Form events -> invoice/deposit/cashout/bonus/referral/wheel/withdraw */
document.addEventListener('submit',function(e){
  var data={};try{new FormData(e.target).forEach(function(v,k){data[k]=String(v)})}catch(err){}
  var amt=data.amount||data.deposit_amount||data.cashout_amount||'';
  setTimeout(function(){
    var reqs=read('lg_pending_requests',[]);var last=reqs[reqs.length-1];
    if(/deposit/.test(path)&&role==='player')add('deposit','💰 Deposit Request Received','Amount $'+(amt||'-')+' · Reference '+(last?last.id:'-')+' · Points load after we check your payment.',{reference:last?last.id:'',amount:amt,url:'/player-portal/history/'});
    if(/cashout/.test(path)&&role==='player')add('cashout','🏆 Cashout Request Received','Amount $'+(amt||'-')+' · Reference '+(last?last.id:'-')+' · Pending review.',{reference:last?last.id:'',amount:amt,url:'/player-portal/history/'});
    if(/claim/.test(path)&&role==='player')add('bonus','🎁 $3 Free Play Claim','Claim received. Your invoice will appear here after loading.',{amount:3,url:'/player-portal/history/'});
    if(/wheel/.test(path)&&role==='player')add('wheel','🎡 Free Spin','Your wheel result is saved. See History.',{url:'/player-portal/history/'});
    if(/referral/.test(path)&&role==='player')add('referral','🤝 Referral Update','Referral recorded. You earn 30% credit after your friend deposit is checked and verified.',{url:'/player-portal/referral/'});
    if(/withdraw/.test(path)&&role==='agent')add('withdraw','💸 Withdraw Request','Amount $'+(amt||'-')+' · Pending Lucas Approve.',{amount:amt,url:'/agent-dashboard/withdraw/'});
    if(/signup/.test(path)&&role==='agent')add('signup','👑 Agent Account Created','Welcome! Your agent link dashboard ma chha.',{url:'/agent-dashboard/'});
    sync();
  },600);
},true);
/* Bell UI */
var style=document.createElement('style');
style.textContent='#lg-bell{position:fixed;right:16px;top:72px;z-index:10001;width:56px;height:56px;border-radius:50%;border:2px solid #d4af37;background:linear-gradient(160deg,#102544,#050a14);color:#ffe9a8;font-size:26px;cursor:pointer;box-shadow:0 10px 24px rgba(0,0,0,.5)}'
+'#lg-bell .bdg{position:absolute;top:-4px;right:-4px;background:#e02424;color:#fff;border-radius:99px;min-width:24px;height:24px;font-size:13px;font-weight:900;display:flex;align-items:center;justify-content:center;padding:0 5px}'
+'#lg-npanel{position:fixed;right:12px;top:136px;z-index:10001;width:min(420px,calc(100vw - 24px));max-height:72vh;overflow:auto;background:#fff;color:#111;border:2px solid #d4af37;border-radius:18px;box-shadow:0 24px 50px rgba(0,0,0,.55);padding:16px;box-sizing:border-box;display:none;font-family:Inter,system-ui,Arial,sans-serif}'
+'#lg-npanel.open{display:block}#lg-npanel h3{margin:0 0 4px;font-size:21px}'
+'.lg-nitem{border:1px solid #e5e0cf;border-left:5px solid #d4af37;border-radius:12px;padding:12px;margin:10px 0;cursor:pointer;background:#fffdf4}'
+'.lg-nitem.read{opacity:.62;border-left-color:#bbb;background:#fff}.lg-nitem b{font-size:16px}.lg-nitem p{margin:4px 0;font-size:14px;color:#333}.lg-nitem small{color:#777}'
+'.lg-nbtn{width:100%;min-height:52px;font-size:17px;font-weight:900;border:0;border-radius:14px;cursor:pointer;margin:6px 0;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff}'
+'.lg-nbtn2{background:#fff;color:#111;border:2px solid #d4af37}';
document.head.appendChild(style);
var bell=document.createElement('button');bell.id='lg-bell';bell.setAttribute('aria-label','Notifications');
bell.innerHTML='🔔<span class="bdg" style="display:none">0</span>';document.body.appendChild(bell);
var panel=document.createElement('div');panel.id='lg-npanel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Notification center');
document.body.appendChild(panel);
bell.onclick=function(){panel.classList.toggle('open');render()};
function fmt(t){try{return new Date(t).toLocaleString()}catch(e){return t}}
function render(){
  if(typeof bell==='undefined'||!bell||!panel)return;
  var l=list();var unread=l.filter(function(n){return!n.read}).length;
  var b=bell.querySelector('.bdg');b.textContent=unread>99?'99+':unread;b.style.display=unread?'flex':'none';
  var perm=('Notification'in window)?Notification.permission:'unsupported';
  panel.innerHTML='<h3>🔔 Notifications '+(unread?'('+unread+' new)':'')+'</h3>'
   +'<p style="font-size:14px;color:#555;margin:4px 0">Invoice, deposit, cashout and bonus updates come here. Notifications are always ON.</p>'
   +(perm==='granted'?'<p style="font-weight:800;color:#067a52">✅ Phone notifications ON — always on</p><button class="lg-nbtn lg-nbtn2" id="lg-test-push">📲 Send Test Notification</button>'
     :perm==='denied'?'<p style="font-weight:800;color:#b91c1c">Notifications blocked. Please allow notifications in your browser/app settings.</p>'
     :'<button class="lg-nbtn" id="lg-enable-push">🔔 Allow Phone Notifications (one time)</button>')
   +'<button class="lg-nbtn lg-nbtn2" id="lg-mark-read">✓ Mark All Read</button>'
   +(l.length?l.map(function(n){return '<div class="lg-nitem'+(n.read?' read':'')+'" data-id="'+esc(n.id)+'" data-url="'+esc(n.url)+'"><b>'+esc(n.title)+'</b><p>'+esc(n.body)+'</p>'
     +(n.invoice_no?'<p>Invoice: <b>'+esc(n.invoice_no)+'</b></p>':'')+(n.reference?'<p>Reference: <b>'+esc(n.reference)+'</b></p>':'')
     +(n.amount!==''&&n.amount!=null?'<p>Amount: <b>$'+esc(n.amount)+'</b></p>':'')
     +'<small>'+esc(fmt(n.at))+'</small></div>'}).join(''):'<p>No notifications yet.</p>');
  var en=panel.querySelector('#lg-enable-push');if(en)en.onclick=enablePush;
  var tp=panel.querySelector('#lg-test-push');if(tp)tp.onclick=function(){showLocal('🧾 Lagertha Gaming','Test notification — invoice updates will appear here like this.')};
  panel.querySelector('#lg-mark-read').onclick=function(){save(list().map(function(n){n.read=true;return n}));render()};
  panel.querySelectorAll('.lg-nitem').forEach(function(el){el.onclick=function(){
    save(list().map(function(n){if(n.id===el.getAttribute('data-id'))n.read=true;return n}));render();
    var u=el.getAttribute('data-url');if(u)location.href=u;}});
}
/* Web Push */
function urlB64ToUint8(s){var pad='='.repeat((4-s.length%4)%4);var b=(s+pad).replace(/-/g,'+').replace(/_/g,'/');
  var raw=atob(b);var out=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out}
function swUrl(){return role==='agent'?'/agent-dashboard/sw.js':role==='admin'?'/admin-portal/sw.js':'/player-portal/sw.js'}
function swScope(){return role==='agent'?'/agent-dashboard/':role==='admin'?'/admin-portal/':'/player-portal/'}
async function registration(){
  if(!('serviceWorker'in navigator))return null;
  try{return await navigator.serviceWorker.register(swUrl(),{scope:swScope()})}catch(e){
    try{return await navigator.serviceWorker.ready}catch(e2){return null}}
}
async function showLocal(title,body){
  var reg=await registration();
  var opts={body:body,icon:'/icon-192.png',badge:'/icon-192.png',tag:'lagertha-test',data:{url:location.pathname}};
  if(reg&&reg.showNotification){await reg.showNotification(title,opts);return true}
  if('Notification'in window&&Notification.permission==='granted'){new Notification(title,opts);return true}
  return false;
}
async function enablePush(){
  if(!('Notification'in window)){alert('This browser does not support notifications. On iPhone: Share → Add to Home Screen, then enable notifications in the app.');return}
  var perm=await Notification.requestPermission();
  if(perm!=='granted'){render();return}
  var reg=await registration();
  var sub=null;
  if(reg&&'PushManager'in window){
    try{sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:urlB64ToUint8(VAPID_PUBLIC)})}catch(e){sub=null}
  }
  var rec={id:'push-sub-'+role+'-'+Date.now(),role:role,subscription:sub?sub.toJSON():null,
    permission:perm,ua:navigator.userAgent,at:new Date().toISOString()};
  store('lg_push_subscription_'+role,rec);apiQueue(rec);
  add('push','✅ Push Notifications ON','Invoice and deposit alerts come to your phone.',{id:'push-on-'+role});
  await showLocal('👑 Lagertha Gaming','Push notifications ON. Invoice updates will appear here.');
  render();
}
window.lgEnablePush=enablePush;window.lgShowNotification=showLocal;
sync();render();
if(new URLSearchParams(location.search).get('notifications')==='open')panel.classList.add('open');
setInterval(sync,30000);
})();

/* Compulsory notification Allow: player signup/deposit + agent signup.
   No in-app off toggle. OS/browser Allow is one-time and required. */
(function(){
var path=location.pathname;
var gated=(/^\/player-portal\/signup\/?$/.test(path)||/^\/player-portal\/deposit\/?$/.test(path)||
           /^\/agent-dashboard\/signup\/?$/.test(path));
if(!gated)return;
var ua=navigator.userAgent||'';
var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
function granted(){return ('Notification'in window)&&Notification.permission==='granted'}
function gate(){
  if(granted()){var o=document.getElementById('lg-notif-gate');if(o)o.remove();return}
  if(document.getElementById('lg-notif-gate'))return;
  var denied=('Notification'in window)&&Notification.permission==='denied';
  var unsupported=!('Notification'in window);
  var o=document.createElement('div');o.id='lg-notif-gate';
  o.style.cssText='position:fixed;inset:0;z-index:10003;background:rgba(3,6,16,.92);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:Inter,system-ui,Arial,sans-serif';
  var body;
  if(unsupported&&isIOS&&!standalone){
    body='<p style="font-size:18px;line-height:1.6">On iPhone, first add the app to your Home Screen:</p>'
      +'<ol style="font-size:18px;line-height:1.7;text-align:left"><li>In Safari, tap the <b>Share</b> button</li>'
      +'<li>Tap <b>Add to Home Screen</b></li><li>Tap <b>Add</b></li>'
      +'<li>Open the Lagertha app from your Home Screen and return to this page</li></ol>'
      +'<button id="lg-gate-retry" style="width:100%;min-height:60px;font-size:19px;font-weight:900;border:0;border-radius:16px;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;cursor:pointer">I Added It — Check Again</button>';
  }else if(denied){
    body='<p style="font-size:18px;line-height:1.6">Notifications are <b>blocked</b> in your browser/phone settings. Lagertha invoice and deposit updates must reach your phone, so please turn them on:</p>'
      +'<ol style="font-size:17px;line-height:1.7;text-align:left"><li>Tap the <b>lock / site settings</b> icon in the address bar (or phone Settings → Apps → Browser → Notifications)</li>'
      +'<li>Set <b>Notifications → Allow</b> for lagerthagaming.cv</li><li>Come back and tap Check Again</li></ol>'
      +'<button id="lg-gate-retry" style="width:100%;min-height:60px;font-size:19px;font-weight:900;border:0;border-radius:16px;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;cursor:pointer">Check Again</button>';
  }else{
    body='<p style="font-size:18px;line-height:1.6">Invoice, deposit loaded and cashout updates come to your <b>phone top bar</b>, like WhatsApp. Tap below and choose <b>Allow</b> to continue.</p>'
      +'<button id="lg-gate-allow" style="width:100%;min-height:64px;font-size:20px;font-weight:900;border:0;border-radius:16px;background:linear-gradient(180deg,#2ee6a6,#067a52);color:#fff;cursor:pointer">🔔 Allow Notifications</button>'
      +'<p style="font-size:14px;opacity:.85">One time only. Notifications stay always on in the app.</p>';
  }
  o.innerHTML='<div style="background:linear-gradient(160deg,#102544,#050a14);color:#fff;border:2px solid #d4af37;border-radius:22px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:26px;box-sizing:border-box;text-align:center">'
    +'<div style="font-size:52px">🔔</div><h2 style="margin:8px 0;font-size:27px;color:#ffe9a8">Turn On Notifications</h2>'+body
    +'<p style="font-size:13px;opacity:.8">USA 21+ only, where eligible.</p></div>';
  document.body.appendChild(o);
  var allow=o.querySelector('#lg-gate-allow');
  if(allow)allow.onclick=async function(){
    if(window.lgEnablePush)await window.lgEnablePush();
    else if('Notification'in window)await Notification.requestPermission();
    o.remove();gate();
  };
  var retry=o.querySelector('#lg-gate-retry');
  if(retry)retry.onclick=function(){o.remove();gate()};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gate);else gate();
})();

// Simple big buttons: one clear action first (2026-12-29)
(function(){var p=location.pathname;if(p.indexOf('/admin-portal')===0||p.indexOf('/agent-dashboard')===0)return;if(document.querySelector('.lg-quick'))return;var q=document.createElement('nav');q.className='lg-quick';q.setAttribute('aria-label','Quick actions');q.innerHTML='<a class="green" href="/player-portal/deposit/">💰 Deposit</a><a href="/player-portal/cashout/">🏧 Cashout</a><a href="/player-portal/claim/">🎁 Claim $3</a><a class="dark" href="/games/">🎮 Games</a><a class="dark" href="/player-portal/help/">🎧 Support</a>';var h=document.querySelector('h1');if(h&&h.parentNode)h.parentNode.insertBefore(q,h.nextSibling);else document.body.insertBefore(q,document.body.firstChild)})();

// Sidebar route fix: anchor links -> real pages (2026-12-29)
(function(){var m={'#adash2':'/agent-dashboard/dashboard/','#asignup':'/agent-dashboard/signup/','#ateam':'/agent-dashboard/team/','#aplayers':'/agent-dashboard/players/','#adaily':'/agent-dashboard/transactions/','#areport':'/agent-dashboard/report/','#aads':'/agent-dashboard/ads/','#awithdraw':'/agent-dashboard/withdraw/','#apassw':'/agent-dashboard/password/','#adist':'/agent-dashboard/distributor/','#pdash':'/player-portal/dashboard/','#account':'/player-portal/account/','#claim':'/player-portal/claim/','#deposit':'/player-portal/deposit/','#cashout':'/player-portal/cashout/','#pgames':'/player-portal/games/','#preff':'/player-portal/referral/','#phist':'/player-portal/history/','#ovw':'/admin-portal/dashboard/','#queue':'/admin-portal/queue/','#aplr':'/admin-portal/players/','#cash':'/admin-portal/cash/','#profit':'/admin-portal/profit/','#agents':'/admin-portal/agents/','#settings':'/admin-portal/settings/'};
document.querySelectorAll('.lg-side nav a,.lg-mnav a').forEach(function(a){var h=a.getAttribute('href');if(m[h])a.setAttribute('href',m[h]);a.style.pointerEvents='auto';a.addEventListener('click',function(){var s=document.getElementById('lgSide');if(s)s.classList.remove('open')})})})();

// One page = one section only (2026-12-29 Lucas)
(function(){var p=location.pathname;
var route={
'/agent-dashboard/':'adash2','/agent-dashboard/dashboard/':'adash2','/agent-dashboard/signup/':'asignup','/agent-dashboard/team/':'ateam','/agent-dashboard/players/':'aplayers','/agent-dashboard/transactions/':'adaily','/agent-dashboard/report/':'areport','/agent-dashboard/ads/':'aads','/agent-dashboard/withdraw/':'awithdraw','/agent-dashboard/password/':'apassw','/agent-dashboard/distributor/':'adist','/agent-dashboard/login/':'asignup',
'/player-portal/':'pdash','/player-portal/dashboard/':'pdash','/player-portal/account/':'account','/player-portal/claim/':'claim','/player-portal/deposit/':'deposit','/player-portal/cashout/':'cashout','/player-portal/games/':'pgames','/player-portal/referral/':'preff','/player-portal/history/':'phist',
'/admin-portal/':'ovw','/admin-portal/dashboard/':'ovw','/admin-portal/queue/':'queue','/admin-portal/players/':'aplr','/admin-portal/cash/':'cash','/admin-portal/profit/':'profit','/admin-portal/agents/':'agents','/admin-portal/settings/':'settings'};
var want=route[p];if(!want)return;
var dash=document.getElementById('dash');if(dash)dash.classList.remove('hidden');
document.querySelectorAll('section[id]').forEach(function(s){
 if(['lock','alock'].includes(s.id))return;
 if(s.id===want){s.style.display=''}else if(s.classList.contains('lg-sec')||s.classList.contains('card')){s.style.display='none'}
});
// Agent Players: own players full detail table (name/phone/Gmail/Facebook/game/deposit/cashout/commission)
if(p==='/agent-dashboard/players/'||p==='/agent-dashboard/transactions/'){
 var sec=document.getElementById(p.includes('players')?'aplayers':'adaily');
 if(sec&&!document.getElementById('lgAgentPlayersFull')){
  var rows=[];try{rows=JSON.parse(localStorage.getItem('lg_agent_players')||'[]')}catch(e){}
  var html='<div id="lgAgentPlayersFull"><h3>My Players — Deposit Details</h3><p class="note">Only your own players are shown here.</p><div class="lg-tblwrap" style="overflow:auto"><table class="lg-tbl"><tr><th>Name</th><th>Phone</th><th>Gmail</th><th>Facebook</th><th>Game / Username</th><th>Player Code</th><th>Signup Date</th><th>Deposit</th><th>Deposit Date</th><th>Reference</th><th>Status</th><th>Cashout</th><th>Commission</th></tr>';
  if(!rows.length)html+='<tr><td colspan="13">No player yet — your players will appear here after signup and deposit.</td></tr>';
  rows.forEach(function(r){html+='<tr><td>'+(r.name||'-')+'</td><td>'+(r.phone||'-')+'</td><td>'+(r.gmail||r.email||'-')+'</td><td>'+(r.facebook||'-')+'</td><td>'+(r.game||'-')+' / '+(r.username||'-')+'</td><td>'+(r.code||'-')+'</td><td>'+(r.signup_date||'-')+'</td><td>'+(r.deposit||'-')+'</td><td>'+(r.deposit_date||'-')+'</td><td>'+(r.reference||'-')+'</td><td>'+(r.status||'-')+'</td><td>'+(r.cashout||'-')+'</td><td>'+(r.commission||'-')+'</td></tr>'});
  html+='</table></div></div>';sec.insertAdjacentHTML('beforeend',html);
 }
}
})();

// Centered login card style (agent + player)
(function(){var p=location.pathname;if(!/\/(agent-dashboard|player-portal)\/(login|signup)\//.test(p)&&p!=='/login/')return;
var form=document.querySelector('form');var sec=document.querySelector('section[id="asignup"],section[id="lock"],main .card,main section');
var host=form?form.parentElement:sec;if(!host||document.querySelector('.lg-login-card'))return;
host.classList.add('lg-login-card');
var isAgent=p.includes('agent');
host.insertAdjacentHTML('afterbegin','<img src="/logo.png" alt="Lagertha Gaming"><div class="lg-login-badge">LAGERTHA GAMING NETWORK</div><h2>'+(isAgent?'Agent Login':'Player Login')+'</h2>');
var btn=host.querySelector('button[type=submit],button.btn,button');if(btn){btn.classList.add('lg-login-btn');if(/login|sign in/i.test(btn.textContent))btn.textContent='LOGIN'}
host.insertAdjacentHTML('beforeend','<div class="lg-or">OR</div><button type="button" class="lg-google-btn" id="lgGoogleBtn">G&nbsp; Login / Register with Google</button><p class="note" style="margin-top:14px">New Google account? We will ask you to confirm before your account is created.</p>');
var g=document.getElementById('lgGoogleBtn');if(g)g.onclick=function(){alert('Google login is being connected. Please use email login for now.')};
})();

// Agent dashboard style (Lucas screenshot, Lagertha data, no fake numbers)
(function(){var p=location.pathname;if(p!=='/agent-dashboard/'&&p!=='/agent-dashboard/dashboard/')return;
var sec=document.getElementById('adash2');if(!sec||document.getElementById('lgAgentHome'))return;
var name=localStorage.getItem('lg_agent_name')||'Agent';var code=localStorage.getItem('lg_agent_code')||'';
var link=code?('https://lagerthagaming.cv/player-portal/signup/?agent='+encodeURIComponent(code)):'Your invite link will appear after approval.';
sec.insertAdjacentHTML('afterbegin','<div id="lgAgentHome"><h2>Welcome back, '+name+'</h2><p>Commission rate: <b>30%</b> · Available balance: <b>$0</b></p><div class="lg-quick" style="padding:0;margin:14px 0"><a class="green" href="/agent-dashboard/withdraw/">Withdraw</a><a href="/agent-dashboard/transactions/">Daily Transactions</a><a href="/agent-dashboard/team/">Team</a><a class="dark" href="/agent-dashboard/login/">Logout</a></div><div class="card" style="padding:18px;margin:14px 0"><h3>Invite Link</h3><p style="word-break:break-all">'+link+'</p><button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+link+'\');this.textContent=\'Copied\'">Copy Link</button><p>Direct players: <b>0</b> · Referral players: <b>0</b></p></div><div class="lg-stats"><div class="lg-stat"><div class="k">Total Players</div><div class="v">0</div></div><div class="lg-stat"><div class="k">Verified Players</div><div class="v">0</div></div><div class="lg-stat"><div class="k">Unverified Players</div><div class="v">0</div></div><div class="lg-stat"><div class="k">Depositing Players</div><div class="v">0</div></div><div class="lg-stat"><div class="k">Total Deposit</div><div class="v">$0</div></div><div class="lg-stat"><div class="k">Total Cashout</div><div class="v">$0</div></div><div class="lg-stat"><div class="k">Net Profit</div><div class="v">$0</div></div><div class="lg-stat"><div class="k">Coins Used</div><div class="v">0</div></div></div></div>');
})();

// Agent Team + Players search/export/view (own data only, no fake rows)
(function(){var p=location.pathname;
function rows(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
if(p==='/agent-dashboard/team/'){var sec=document.getElementById('ateam');if(sec&&!document.getElementById('lgTeamFull')){
 var code=localStorage.getItem('lg_agent_code')||'';var link=code?'https://lagerthagaming.cv/agent-dashboard/signup/?agent='+encodeURIComponent(code):'Your referral link will appear after approval.';
 var team=rows('lg_agent_team');
 var h='<div id="lgTeamFull"><h3>My Referral Link</h3><p style="word-break:break-all">'+link+'</p><button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+link+'\');this.textContent=\'Copied\'">Copy</button> <a class="btn" href="/agent-dashboard/signup/">Create Account</a><h3 style="margin-top:22px">My Team</h3><div style="overflow:auto"><table class="lg-tbl"><tr><th>Name</th><th>Email</th><th>Code</th><th>Role</th><th>Status</th><th>Commission</th><th>Referral Link</th><th>Copy</th><th>View Players</th><th>Created</th></tr>';
 if(!team.length)h+='<tr><td colspan="10">No team members yet.</td></tr>';
 team.forEach(function(r){h+='<tr><td>'+(r.name||'-')+'</td><td>'+(r.email||'-')+'</td><td>'+(r.code||'-')+'</td><td>'+(r.role||'Agent')+'</td><td>'+(r.status||'-')+'</td><td>'+(r.commission||'-')+'</td><td>'+(r.link||'-')+'</td><td><button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+(r.link||'')+'\')">Copy</button></td><td><a href="/agent-dashboard/players/">View Players</a></td><td>'+(r.created||'-')+'</td></tr>'});
 h+='</table></div><h3 style="margin-top:22px">Add Team Member</h3><label>Name<input id="lgTeamName" style="width:100%"></label><label>Email<input id="lgTeamEmail" type="email" style="width:100%"></label><label>Role<select id="lgTeamRole" style="width:100%"><option>Agent</option><option>Assistant</option><option>Support</option></select></label><button class="btn" id="lgTeamAdd">Create Account</button><p class="note" id="lgTeamMsg"></p></div>';
 sec.insertAdjacentHTML('beforeend',h);
 document.getElementById('lgTeamAdd').onclick=function(){var n=document.getElementById('lgTeamName').value.trim(),e=document.getElementById('lgTeamEmail').value.trim();if(!n||!e){document.getElementById('lgTeamMsg').textContent='Please write name and email.';return}var t=rows('lg_agent_team');t.push({name:n,email:e,code:'',role:document.getElementById('lgTeamRole').value,status:'Pending approval',commission:'30%',link:'',created:new Date().toISOString().slice(0,10)});localStorage.setItem('lg_agent_team',JSON.stringify(t));location.reload()};
}}
if(p==='/agent-dashboard/players/'){var sec2=document.getElementById('aplayers');if(sec2&&!document.getElementById('lgPlayersSearch')){
 sec2.insertAdjacentHTML('afterbegin','<div id="lgPlayersSearch"><label>Search name, ID or email<input id="lgPSearch" style="width:100%" placeholder="Search..."></label><div style="display:flex;gap:10px;flex-wrap:wrap;margin:10px 0"><button class="btn" id="lgPSearchBtn">Search</button><button class="btn" id="lgPClear">Clear</button><button class="btn" id="lgPExport">Export CSV</button></div><div id="lgPDetail"></div></div>');
 var filt=function(){var q=document.getElementById('lgPSearch').value.toLowerCase();document.querySelectorAll('#lgAgentPlayersFull table tr').forEach(function(r,i){if(i)r.style.display=r.textContent.toLowerCase().includes(q)?'':'none'})};
 document.getElementById('lgPSearchBtn').onclick=filt;document.getElementById('lgPSearch').oninput=filt;
 document.getElementById('lgPClear').onclick=function(){document.getElementById('lgPSearch').value='';filt()};
 document.getElementById('lgPExport').onclick=function(){var data=rows('lg_agent_players');var csv=[['ID','Name','Email','Phone','Facebook','Game','Username','Status','Joined','Deposit','Reference','Cashout','Commission']].concat(data.map(function(r){return [r.id||r.code||'',r.name||'',r.gmail||r.email||'',r.phone||'',r.facebook||'',r.game||'',r.username||'',r.status||'',r.signup_date||'',r.deposit||'',r.reference||'',r.cashout||'',r.commission||'']})).map(function(r){return r.map(function(c){return JSON.stringify(String(c))}).join(',')}).join('\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='my-players.csv';a.click()};
 document.querySelectorAll('#lgAgentPlayersFull table tr').forEach(function(r,i){if(!i)return;var td=document.createElement('td');td.innerHTML='<button class="btn">View Details</button>';td.querySelector('button').onclick=function(){document.getElementById('lgPDetail').innerHTML='<div class="card" style="padding:16px;margin:12px 0"><h3>Player Details</h3><p>'+r.textContent+'</p></div>'};r.appendChild(td)});
 var hr=document.querySelector('#lgAgentPlayersFull table tr');if(hr){var th=document.createElement('th');th.textContent='Action';hr.appendChild(th)}
}}
})();

// Agent Daily Transactions (own/team only)
(function(){if(location.pathname!=='/agent-dashboard/transactions/')return;var sec=document.getElementById('adaily');if(!sec||document.getElementById('lgDailyFull'))return;
var rows=[];try{rows=JSON.parse(localStorage.getItem('lg_agent_daily')||'[]')}catch(e){}
var h='<div id="lgDailyFull"><label>Date<input type="date" id="lgDailyDate" style="width:100%"></label><div style="display:flex;gap:10px;margin:10px 0"><button class="btn" id="lgDailyFilter">Search</button><button class="btn" id="lgDailyClear">Clear</button></div><p class="note">Gaming day: 12:00 AM to 11:59 PM</p><div style="overflow:auto"><table class="lg-tbl" id="lgDailyTable"><tr><th>Owner</th><th>Type</th><th>Total Deposit</th><th>Total Cashout</th><th>Net Profit</th><th>Coins Used</th><th>Signup</th><th>Verified</th><th>First Deposit</th><th>Action</th></tr>';
if(!rows.length)h+='<tr><td colspan="10">No transaction yet.</td></tr>';
rows.forEach(function(r){h+='<tr data-date="'+(r.date||'')+'"><td>'+(r.owner||'-')+'</td><td>'+(r.type||'Agent')+'</td><td>'+(r.deposit||'$0')+'</td><td>'+(r.cashout||'$0')+'</td><td>'+(r.net||'$0')+'</td><td>'+(r.coins||0)+'</td><td>'+(r.signup||0)+'</td><td>'+(r.verified||0)+'</td><td>'+(r.first_deposit||0)+'</td><td><a href="/agent-dashboard/players/">View History</a></td></tr>'});
h+='<tr><th>Grand Total</th><th></th><th>$0</th><th>$0</th><th>$0</th><th>0</th><th>0</th><th>0</th><th>0</th><th></th></tr></table></div></div>';
sec.insertAdjacentHTML('beforeend',h);
document.getElementById('lgDailyFilter').onclick=function(){var d=document.getElementById('lgDailyDate').value;document.querySelectorAll('#lgDailyTable tr[data-date]').forEach(function(r){r.style.display=(!d||r.dataset.date===d)?'':'none'})};
document.getElementById('lgDailyClear').onclick=function(){document.getElementById('lgDailyDate').value='';document.querySelectorAll('#lgDailyTable tr').forEach(function(r){r.style.display=''})};
})();

// Agent Signup Report + Ads Request
(function(){var p=location.pathname;function rows(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}}
if(p==='/agent-dashboard/report/'){var sec=document.getElementById('areport');if(sec&&!document.getElementById('lgReportFull')){
 var data=rows('lg_agent_players');
 sec.insertAdjacentHTML('beforeend','<div id="lgReportFull"><label>From date<input type="date" id="lgRepFrom" style="width:100%"></label><label>To date<input type="date" id="lgRepTo" style="width:100%"></label><div style="display:flex;gap:10px;margin:10px 0"><button class="btn" id="lgRepFilter">Search</button><button class="btn" id="lgRepClear">Clear</button><button class="btn" id="lgRepCsv">Download CSV</button></div><div class="lg-stats">'+['Total Signups','Referral Signups','Facebook Signups','Organic Signups','Verified','Deposited','Old Signup Deposited'].map(function(x){return '<div class="lg-stat"><div class="k">'+x+'</div><div class="v">0</div></div>'}).join('')+'</div><h3>Campaign Breakdown</h3><p class="note">No campaign data yet.</p><h3>Players</h3><label>Source<select id="lgRepSource" style="width:100%"><option value="">All</option><option>Referral</option><option>Facebook</option><option>Organic</option></select></label><div style="overflow:auto"><table class="lg-tbl" id="lgRepTable"><tr><th>Name</th><th>Email</th><th>Source</th><th>Status</th><th>Joined</th><th>Deposit</th></tr>'+(data.length?data.map(function(r){return '<tr data-date="'+(r.signup_date||'')+'" data-source="'+(r.source||'')+'"><td>'+(r.name||'-')+'</td><td>'+(r.gmail||r.email||'-')+'</td><td>'+(r.source||'-')+'</td><td>'+(r.status||'-')+'</td><td>'+(r.signup_date||'-')+'</td><td>'+(r.deposit||'-')+'</td></tr>'}).join(''):'<tr><td colspan="6">No player yet.</td></tr>')+'</table></div></div>');
 document.getElementById('lgRepFilter').onclick=function(){var f=document.getElementById('lgRepFrom').value,t=document.getElementById('lgRepTo').value,s=document.getElementById('lgRepSource').value;document.querySelectorAll('#lgRepTable tr[data-date]').forEach(function(r){r.style.display=((!f||r.dataset.date>=f)&&(!t||r.dataset.date<=t)&&(!s||r.dataset.source===s))?'':'none'})};
 document.getElementById('lgRepClear').onclick=function(){document.getElementById('lgRepFrom').value='';document.getElementById('lgRepTo').value='';document.getElementById('lgRepSource').value='';document.querySelectorAll('#lgRepTable tr').forEach(function(r){r.style.display=''})};
 document.getElementById('lgRepCsv').onclick=function(){var csv='Name,Email,Source,Status,Joined,Deposit\n'+data.map(function(r){return [r.name||'',r.gmail||r.email||'',r.source||'',r.status||'',r.signup_date||'',r.deposit||''].map(function(c){return JSON.stringify(String(c))}).join(',')}).join('\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='signup-report.csv';a.click()};
}}
if(p==='/agent-dashboard/ads/'){var sec2=document.getElementById('aads');if(sec2&&!document.getElementById('lgAdsFull')){
 var req=rows('lg_ads_requests');var wallet=localStorage.getItem('lg_ads_wallet')||'';
 sec2.insertAdjacentHTML('beforeend','<div id="lgAdsFull"><h3>Facebook Ads Campaign</h3><label>Budget ($)<input id="lgAdsBudget" type="number" min="1" style="width:100%"></label><label>Campaign name<input id="lgAdsName" style="width:100%"></label><label>Facebook Page link<input id="lgAdsPage" style="width:100%" placeholder="https://facebook.com/..."></label><label>Start date<input id="lgAdsStart" type="date" style="width:100%"></label><label>End date<input id="lgAdsEnd" type="date" style="width:100%"></label><label>Notes<textarea id="lgAdsNotes" style="width:100%"></textarea></label><h3>Payment Details</h3><p class="note">Network: '+(localStorage.getItem('lg_ads_network')||'Support will confirm')+'<br>Remaining balance: $0<br>Wallet: '+(wallet||'Support will confirm wallet before payment.')+'</p>'+(wallet?'<button class="btn" onclick="navigator.clipboard&&navigator.clipboard.writeText(\''+wallet+'\');this.textContent=\'Copied\'">Copy Wallet</button>':'')+'<label>Payment proof upload<input id="lgAdsProof" type="file" accept="image/*" style="width:100%"></label><button class="btn" id="lgAdsSubmit" style="width:100%;margin-top:12px">Submit Request</button><p class="note">No ad will run without Lucas approval.</p><h3>How It Works</h3><p>1. Fill the form. 2. Support confirms payment details. 3. Send payment proof. 4. Lucas approves. 5. Ads start and players are tracked to your account.</p><h3>My Campaign Requests</h3><div style="overflow:auto"><table class="lg-tbl"><tr><th>Campaign</th><th>Budget</th><th>Page</th><th>Start</th><th>End</th><th>Status</th></tr>'+(req.length?req.map(function(r){return '<tr><td>'+r.name+'</td><td>$'+r.budget+'</td><td>'+r.page+'</td><td>'+r.start+'</td><td>'+r.end+'</td><td>'+r.status+'</td></tr>'}).join(''):'<tr><td colspan="6">No campaign request yet.</td></tr>')+'</table></div></div>');
 document.getElementById('lgAdsSubmit').onclick=function(){var r=rows('lg_ads_requests');r.push({name:document.getElementById('lgAdsName').value,budget:document.getElementById('lgAdsBudget').value,page:document.getElementById('lgAdsPage').value,start:document.getElementById('lgAdsStart').value,end:document.getElementById('lgAdsEnd').value,status:'Pending Lucas approval'});localStorage.setItem('lg_ads_requests',JSON.stringify(r));location.reload()};
}}
})();

// Agent sidebar exact order (Lucas final)
(function(){if(location.pathname.indexOf('/agent-dashboard/')!==0)return;
var nav=document.querySelector('.lg-side nav');if(!nav)return;
var items=[['🏠 Dashboard','/agent-dashboard/dashboard/'],['👥 Team','/agent-dashboard/team/'],['🧑 Players','/agent-dashboard/players/'],['📅 Daily Transactions','/agent-dashboard/transactions/'],['📈 Signup Report','/agent-dashboard/report/'],['📣 Ads Request','/agent-dashboard/ads/'],['🔑 Change Password','/agent-dashboard/password/'],['🚪 Logout','/agent-dashboard/login/']];
nav.innerHTML=items.map(function(x){return '<a href="'+x[1]+'"'+(location.pathname===x[1]?' class="on"':'')+'>'+x[0]+'</a>'}).join('');
var m=document.querySelector('.lg-mnav');if(m)m.innerHTML=items.slice(0,5).map(function(x){return '<a href="'+x[1]+'">'+x[0]+'</a>'}).join('');
})();

/* Festival theme: standalone so player-portal pages can load it too */
(function(){if(window.__lgFestival||/\/(admin-portal|agent-dashboard)\//.test(location.pathname))return;var s=document.createElement('script');s.src='/festival-theme.js?v=1';s.defer=true;document.head.appendChild(s)})();
