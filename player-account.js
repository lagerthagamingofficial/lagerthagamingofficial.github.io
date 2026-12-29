/* Lagertha Player Portal - top right account circle (Gmail style) */
(function(){
var css='.lg-acct{position:fixed;top:14px;right:16px;z-index:95;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif}'
+'.lg-acct-btn{display:flex;align-items:center;gap:10px;background:rgba(10,18,32,.92);border:1px solid #263650;border-radius:999px;padding:5px 14px 5px 5px;cursor:pointer;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.45)}'
+'.lg-acct-btn:hover{border-color:#38bdf8}'
+'.lg-acct-ava{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#f5c542,#059669);display:grid;place-items:center;font-size:19px;font-weight:900;color:#111;flex:0 0 42px}'
+'.lg-acct-name{font-size:14.5px;font-weight:800;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;line-height:1.25}'
+'.lg-acct-name small{display:block;font-size:11.5px;color:#94a3b8;font-weight:600;max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
+'.lg-acct-menu{display:none;position:absolute;top:58px;right:0;width:300px;max-width:calc(100vw - 24px);background:#0a1220;border:1px solid #263650;border-radius:20px;padding:22px;box-shadow:0 24px 60px rgba(0,0,0,.6);color:#fff;text-align:center}'
+'.lg-acct-menu.open{display:block}'
+'.lg-acct-big{width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#f5c542,#059669);display:grid;place-items:center;font-size:32px;font-weight:900;color:#111;margin:0 auto 12px}'
+'.lg-acct-menu h3{font-size:19px;margin:0 0 4px;word-break:break-word}'
+'.lg-acct-menu p{color:#94a3b8;font-size:14px;margin:0 0 12px;word-break:break-all}'
+'.lg-acct-code{display:inline-block;background:#050b16;border:1px solid #263650;border-radius:999px;padding:7px 14px;font-size:13.5px;font-weight:800;color:#f5c542;margin-bottom:16px;cursor:pointer}'
+'.lg-acct-menu a,.lg-acct-menu button{display:block;width:100%;box-sizing:border-box;padding:13px;border-radius:12px;font-size:15px;font-weight:800;text-decoration:none;margin-top:9px;cursor:pointer;border:0}'
+'.lg-acct-menu .pri{background:linear-gradient(90deg,#06b6d4,#8b5cf6);color:#fff}'
+'.lg-acct-menu .dark{background:#1e293b;color:#fff}'
+'.lg-acct-menu .out{background:transparent;border:1px solid #ef4444;color:#fca5a5}'
+'@media(max-width:640px){.lg-acct-name{display:none}.lg-acct-btn{padding:4px}.lg-acct{top:10px;right:12px}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function esc(s){return String(s||'').replace(/[<>&"]/g,'')}
var p=null;try{p=JSON.parse(localStorage.getItem('lg_player')||'null')}catch(e){}
var name=(p&&p.name)||'',email=(p&&p.email)||'',code=(p&&p.player_code)||'';
var initial=name?name.trim()[0].toUpperCase():(email?email[0].toUpperCase():'👤');
var wrap=document.createElement('div');wrap.className='lg-acct';
var menu=p
 ?'<div class="lg-acct-big">'+esc(initial)+'</div><h3>'+esc(name||'Player')+'</h3><p>'+esc(email||'')+'</p>'
  +(code?'<span class="lg-acct-code" id="lgAcctCode" title="Tap to copy">Player Code: '+esc(code)+' ⧉</span>':'')
  +'<a class="pri" href="/player-portal/account/"><img data-icon="account" alt="" style="width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-6px;margin-right:6px">My Account</a>'
  +'<a class="dark" href="/player-portal/history/"><img data-icon="history" alt="" style="width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-6px;margin-right:6px">My History</a>'
  +'<button class="out" id="lgAcctLogout"><img data-icon="logout" alt="" style="width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-6px;margin-right:6px">Logout</button>'
 :'<div class="lg-acct-big">👤</div><h3>Welcome!</h3><p>Login to see your account</p>'
  +'<a class="pri" href="/player-portal/login/"><img data-icon="key" alt="" style="width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-6px;margin-right:6px">Player Login</a>'
  +'<a class="dark" href="/player-portal/signup/"><img data-icon="signup" alt="" style="width:24px;height:24px;border-radius:6px;object-fit:cover;vertical-align:-6px;margin-right:6px">Player Signup — $3 Free</a>';
wrap.innerHTML='<button class="lg-acct-btn" id="lgAcctBtn" aria-label="My account"><span class="lg-acct-ava">'+esc(initial)+'</span>'
 +(p?'<span class="lg-acct-name">'+esc(name||'Player')+'<small>'+esc(email||code||'')+'</small></span>':'<span class="lg-acct-name">Login<small>Player account</small></span>')
 +'<span style="color:#94a3b8;font-size:13px">▾</span></button>'
 +'<div class="lg-acct-menu" id="lgAcctMenu">'+menu+'</div>';
document.body.appendChild(wrap);
var btn=document.getElementById('lgAcctBtn'),m=document.getElementById('lgAcctMenu');
btn.onclick=function(e){e.stopPropagation();m.classList.toggle('open')};
document.addEventListener('click',function(e){if(!wrap.contains(e.target))m.classList.remove('open')});
document.addEventListener('keydown',function(e){if(e.key==='Escape')m.classList.remove('open')});
var lo=document.getElementById('lgAcctLogout');
if(lo)lo.onclick=function(){localStorage.removeItem('lg_token');localStorage.removeItem('lg_player');location.href='/player-portal/login/'};
var cc=document.getElementById('lgAcctCode');
if(cc)cc.onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(code);cc.textContent='Copied ✓ '+code};
})();
