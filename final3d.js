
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
const box=document.createElement('div');box.id='lg-support-box';box.innerHTML='<h3>🎧 Player Support</h3><p>Chat inside the app. Tap the microphone and speak.</p><div id="lg-support-log"></div><input id="lg-support-input" placeholder="Type your message..." style="width:100%;padding:12px;border-radius:12px"><div style="display:flex;gap:8px;margin-top:8px"><button id="lg-support-send" style="flex:1">Send</button><button id="lg-support-voice" style="flex:1">🎤 Voice</button></div>';
document.body.appendChild(box);fab.onclick=()=>box.classList.toggle('open');
const log=box.querySelector('#lg-support-log');const renderLog=()=>{log.innerHTML=read('lg_support_messages',[]).slice(-20).map(m=>'<div>'+m.text.replace(/</g,'&lt;')+'</div>').join('');log.scrollTop=log.scrollHeight};renderLog();
async function sendSupport(text){if(!text.trim())return;const msgs=read('lg_support_messages',[]);msgs.push({text,at:new Date().toISOString(),page:location.pathname});store('lg_support_messages',msgs);renderLog();const ok=await post('/support/message',{text,page:location.pathname});toast(ok?'Message sent to Player Support.':'Message saved. Support will reply here.')}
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
// Footer backlinks
const links=[['Home','/'],['Games','/games/'],['Bonuses','/bonuses/'],['Player Portal','/player-portal/'],['Player Dashboard','/player-portal/dashboard/'],['Deposit','/player-portal/deposit/'],['Cashout','/player-portal/cashout/'],['Claim $3 Free Play','/player-portal/claim/'],['Bonus Wheel','/player-portal/wheel/'],['Referral','/player-portal/referral/'],['Agent Portal','/agent-dashboard/'],['Download App','/download/'],['iPhone App','/download/ios/'],['Android App','/download/android/'],['All Links','/links/'],['FAQ','/faq/'],['Rules','/rules/'],['Terms','/terms/'],['Privacy','/privacy/']];
const foot=document.createElement('nav');foot.className='lg-links';foot.innerHTML='<b>Lagertha Gaming</b><br>'+links.map(l=>'<a href="'+l[1]+'">'+l[0]+'</a>').join('')+'<br>USA 21+ only, where eligible. Support: support@lagerthagaming.cv';
document.body.appendChild(foot);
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
