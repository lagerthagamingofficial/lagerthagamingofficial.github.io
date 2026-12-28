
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
