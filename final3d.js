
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
const box=document.createElement('div');box.id='lg-support-box';box.innerHTML='<button id="lg-support-close" aria-label="Close support" style="float:right;background:none;border:0;color:#fff;font-size:22px;cursor:pointer">×</button><h3>🎧 Player Support</h3><p>Chat inside the app. Tap the microphone and speak. Quick answers are instant; a human can continue on Telegram/Messenger.</p><div id="lg-support-log"></div><input id="lg-support-input" placeholder="Type your message..." style="width:100%;padding:12px;border-radius:12px"><div style="display:flex;gap:8px;margin-top:8px"><button id="lg-support-send" style="flex:1">Send</button><button id="lg-support-voice" style="flex:1">🎤 Voice</button></div>';
document.body.appendChild(box);fab.onclick=()=>box.classList.toggle('open');box.querySelector('#lg-support-close').onclick=()=>box.classList.remove('open');
const log=box.querySelector('#lg-support-log');const renderLog=()=>{log.innerHTML=read('lg_support_messages',[]).slice(-20).map(m=>'<div>'+m.text.replace(/</g,'&lt;')+'</div>').join('');log.scrollTop=log.scrollHeight};renderLog();
const faqBot=t=>{const s=t.toLowerCase();
 if(/free|claim|\$3/.test(s))return 'To claim $3 free play: Player Portal → Claim $3, fill your name, Gmail, phone, US state and game. One per person/device every 24 hours. Reach 50 points to redeem 20% ($10).';
 if(/deposit|chime|btc|bitcoin|pay/.test(s))return 'Minimum deposit is $5 by Chime or BTC. Support confirms the payment details and your reference number before you pay. Write only the reference number in the payment note. Points load after we check your payment.';
 if(/cash ?out|redeem|withdraw/.test(s))return 'Cashout: $5–$50 deposit → wager 5x, max $500. $51+ → wager 3x, max $1,000. Account + reference must match and deposit must be checked. One mistake gets 1 correction chance.';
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
var gated=(path.indexOf('/player-portal/signup')===0||path.indexOf('/player-portal/deposit')===0||
           path.indexOf('/agent-dashboard/signup')===0);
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
