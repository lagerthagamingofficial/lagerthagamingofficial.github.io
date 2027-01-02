/* ---- Lagertha Festival Theme Engine v1 (2027-01-01) ----
   Auto festival interface: New Year / Valentine / St Patrick / Independence /
   Halloween / Thanksgiving / Christmas / default Lagertha gold.
   Lightweight animated canvas (video-like background, no heavy video file,
   no cost, fast on mobile). Respects reduced-motion, pauses when tab hidden. */
(function(){
"use strict";
if(window.__lgFestival)return; window.__lgFestival=1;
if(/\/(admin-portal|agent-dashboard)\//.test(location.pathname))return;
function themeFor(d){
 var m=d.getMonth()+1, day=d.getDate(), y=d.getFullYear();
 var md=m*100+day;
 if(md>=1226||md<=107) return {id:'newyear',label:'🎆 Happy New Year '+ (md>=1226?y+1:y)+'!',sub:'🎁 New Year Offer: spin for $5 Free Play jackpot (20% total free-play chance) • First deposit DOUBLE 100% + extra 10% New Year bonus up to $5 on verified deposit • Instant cashout',colors:['#f5c542','#22c55e','#38bdf8','#f472b6','#ffffff'],kind:'fireworks',bg:'#ffffff'};
 if(md>=207&&md<=215) return {id:'valentine',label:'💘 Valentine Special',sub:'Bring your lucky one — referral 30% + Daily Jackpot Spin.',colors:['#f472b6','#ef4444','#fda4af','#ffffff'],kind:'hearts',bg:'#ffffff'};
 if(md>=310&&md<=318) return {id:'patrick',label:'🍀 St. Patrick’s Luck',sub:'Feeling lucky? Daily Jackpot Spin — 20% free-play chance.',colors:['#22c55e','#84cc16','#f5c542','#ffffff'],kind:'clover',bg:'#ffffff'};
 if(md>=628&&md<=705) return {id:'july4',label:'🎆 Independence Day Special',sub:'Red, white & winning — instant cashout, quick service.',colors:['#ef4444','#ffffff','#3b82f6','#f5c542'],kind:'fireworks',bg:'#ffffff'};
 if(md>=1024&&md<=1031) return {id:'halloween',label:'🎃 Halloween Jackpot',sub:'Scary-good bonuses inside. No tricks — instant cashout.',colors:['#f97316','#a855f7','#22c55e','#ffffff'],kind:'pumpkin',bg:'#ffffff'};
 if(m===11&&day>=22&&day<=30) return {id:'thanks',label:'🦃 Thanksgiving Special',sub:'Thank you, players — referral 30% + Daily Jackpot Spin.',colors:['#f59e0b','#ea580c','#84cc16','#ffffff'],kind:'leaves',bg:'#ffffff'};
 if(md>=1218&&md<=1225) return {id:'christmas',label:'🎄 Merry Christmas!',sub:'Christmas bonuses are live — Daily Jackpot Spin + instant cashout.',colors:['#ef4444','#22c55e','#f5c542','#ffffff'],kind:'snow',bg:'#ffffff'};
 return {id:'lagertha',label:'👑 Lagertha Gaming',sub:'Quick service • Instant cashout • Daily Jackpot Spin',colors:['#f5c542','#22c55e','#38bdf8'],kind:'sparkle',bg:'#ffffff'};
}
var T=themeFor(new Date());
try{window.LG_FESTIVAL_THEME=T;document.documentElement.setAttribute('data-lg-theme',T.id);}catch(e){}
function start(){
 if(location.pathname.includes('player-portal')||location.pathname.includes('agent-dashboard')||location.pathname.includes('admin-portal')||location.pathname.includes('login'))return;if(!document.body||document.getElementById('lg-festival-banner'))return;
 var style=document.createElement('style');
 style.textContent='#lg-festival-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background:'+T.bg+'}'
  +'#lg-festival-canvas{position:fixed;inset:0;z-index:1;pointer-events:none}'
  +'#lg-festival-banner{position:relative;z-index:5;margin:10px auto;max-width:none;width:calc(100% - 24px);box-sizing:border-box;text-align:center;padding:14px 16px;border-radius:18px;color:#000000;background:#ffffff;border:2px solid #b08d3e;box-shadow:0 10px 30px rgba(90,70,30,.12);font-family:Inter,Arial,sans-serif}'
  +'#lg-festival-banner b{display:block;font-size:clamp(22px,5vw,38px);letter-spacing:.01em;color:#000000;font-family:Georgia,serif}'
  +'#lg-festival-banner span{display:block;margin-top:4px;font-size:clamp(13px,3.4vw,16px);opacity:.94;font-weight:700}'
  +'#lg-festival-banner a{display:inline-block;margin-top:10px;padding:11px 18px;border-radius:999px;background:#b21820;color:#ffffff;font-weight:1000;text-decoration:none}';
 document.head.appendChild(style);
 var bg=document.createElement('div');bg.id='lg-festival-bg';document.body.prepend(bg);
 var banner=document.createElement('div');banner.id='lg-festival-banner';
 banner.innerHTML='<img src="/logo-brand.jpg" style="width:100%;height:420px;object-fit:cover;object-position:top;border-radius:16px;display:block"><div class="lg-topbar"><img src="/logo-brand.jpg" alt="Lagertha Gaming"><div class="lg-brandtext"><strong>LAGERTHA <em>GAMING</em></strong><small>PLAY GAMES ONLINE</small></div></div><b></b><div class="lgfan"><div class="lgpc c1"><b>10</b><span>♠</span></div><div class="lgpc c2"><b>J</b><span>♠</span></div><div class="lgpc c3 red"><b>Q</b><span>♥</span></div><div class="lgpc c4"><b>K</b><span>♠</span></div><div class="lgpc c5 ace"><b>A</b><span>♠</span><em>♠</em><small>LAGERTHA</small></div></div><span class="lg-offer"></span><div class="lg-brands"><span class="brand juwa"><i>J</i>JUWA</span><span class="brand firekirin"><i>🔥</i>FireKirin</span><span class="brand orion"><i>★</i>ORION STARS</span><span class="brand milkyway"><i>✦</i>Milky Way</span><span class="brand vault"><i>🔐</i>Game Vault</span><span class="brand panda"><i>🐼</i>Panda Master</span><span class="brand vegas"><i>🎰</i>Vegas Sweeps</span><span class="brand chime"><i>C</i>Chime</span><span class="brand cashapp"><i>$</i>Cash App</span><span class="brand btc"><i>₿</i>Bitcoin</span></div><a href="/player-portal/wheel/">🎡 Daily Jackpot Spin</a>';
 banner.querySelector('b').textContent=T.label;
 banner.querySelector('.lg-offer').textContent=T.sub;
 var strip=document.createElement('div');strip.id='lg-topstrip';
 strip.innerHTML='<a href="/player-portal/new-year/">🎆 Happy New Year 2027! 🎁 $5 Free Play Spin • First Deposit DOUBLE 100% + Extra 10% • Instant Cashout • Tap Here 🎆</a>';
 document.body.prepend(strip);
 var host=document.querySelector('.main')||document.body;if(host===document.body)document.body.insertBefore(banner,bg.nextSibling);else host.insertBefore(banner,host.firstChild);
 var nav=document.createElement('nav');nav.id='lg-bottomnav';
 nav.innerHTML='<a href="/player-portal/">🏠<span>Home</span></a><a href="/player-portal/claim/">🎁<span>Claim $3</span></a><a href="/player-portal/deposit/">💰<span>Deposit</span></a><a href="/player-portal/cashout/">🏧<span>Cashout</span></a><a href="/player-portal/new-year/">🎆<span>New Year</span></a><a href="/player-portal/help/">🎧<span>Support</span></a>';
 document.body.appendChild(nav);
 var chat=document.createElement('a');chat.id='lg-chat-support';chat.href='/player-portal/help/';
 chat.innerHTML='💬 Chat with Support';document.body.appendChild(chat);
 var reduced=false;try{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
 if(reduced)return;
 var cv=document.createElement('canvas');cv.id='lg-festival-canvas';document.body.appendChild(cv);
 var ctx=cv.getContext('2d'),W=0,H=0,parts=[],bursts=[],raf=0,lastBurst=0;
 function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight}
 resize();addEventListener('resize',resize);
 var glyph={hearts:'💘',clover:'🍀',pumpkin:'🎃',leaves:'🍂',snow:'❄'}[T.kind]||'';
 var N=Math.min(70,Math.max(28,Math.floor(innerWidth/18)));
 for(var i=0;i<N;i++)parts.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,s:1+Math.random()*2.6,v:.25+Math.random()*.9,ph:Math.random()*6.28,c:T.colors[i%T.colors.length]});
 function burst(now){
   if(T.kind!=='fireworks'||now-lastBurst<900||bursts.length>5)return;lastBurst=now;
   var cx=W*(.15+Math.random()*.7),cy=H*(.08+Math.random()*.32),c=T.colors[Math.floor(Math.random()*T.colors.length)],ps=[];
   for(var i=0;i<42;i++){var a=Math.random()*6.283,sp=1+Math.random()*3.4;ps.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1})}
   bursts.push({c:c,ps:ps});
 }
 function frame(now){
   raf=requestAnimationFrame(frame);
   if(document.hidden)return;
   ctx.clearRect(0,0,W,H);burst(now);
   parts.forEach(function(p){
     p.y+=p.v;p.x+=Math.sin(now/900+p.ph)*.35;
     if(p.y>H+20){p.y=-20;p.x=Math.random()*W}
     if(glyph){ctx.font=(12+p.s*7)+'px serif';ctx.globalAlpha=.75;ctx.fillText(glyph,p.x,p.y)}
     else{ctx.globalAlpha=.55+.45*Math.sin(now/500+p.ph);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,6.283);ctx.fill()}
   });
   ctx.globalAlpha=1;
   bursts=bursts.filter(function(b){return b.ps.some(function(p){return p.life>0})});
   bursts.forEach(function(b){b.ps.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.life-=.016;
     ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,6.283);ctx.fill()})});
   ctx.globalAlpha=1;
 }
 raf=requestAnimationFrame(frame);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* ---- Festival Music + Bubble Sound v1 ----
   Auto music: browsers block sound before first tap, so music starts
   automatically on the player's first tap/click anywhere. Player can
   turn it OFF and control volume; choice is remembered on the device.
   Music is generated live (no file, no cost, no copyright track). */
(function(){
"use strict";
if(window.__lgMusic)return; window.__lgMusic=1;
if(/\/(admin-portal|agent-dashboard)\//.test(location.pathname))return;
var theme=(window.LG_FESTIVAL_THEME&&window.LG_FESTIVAL_THEME.id)||'lagertha';
var SCALES={
 newyear:[523.25,587.33,659.25,783.99,880,1046.5,880,783.99],
 christmas:[659.25,783.99,659.25,587.33,523.25,587.33,659.25,783.99],
 halloween:[440,466.16,523.25,622.25,587.33,466.16,440,349.23],
 valentine:[523.25,659.25,783.99,659.25,587.33,659.25,523.25,440],
 patrick:[587.33,659.25,783.99,880,783.99,659.25,587.33,493.88],
 july4:[523.25,659.25,783.99,1046.5,783.99,659.25,587.33,659.25],
 thanks:[440,523.25,587.33,659.25,587.33,523.25,493.88,440],
 lagertha:[440,523.25,659.25,783.99,659.25,587.33,523.25,493.88]
};
var notes=SCALES[theme]||SCALES.lagertha;
var enabled=true, vol=0.35;
try{enabled=localStorage.getItem('lg_music_off')!=='1';
 var v=parseFloat(localStorage.getItem('lg_music_vol')); if(v>=0&&v<=1)vol=v;}catch(e){}
var ctx=null,master=null,timer=null,step=0,started=false;
function ensureCtx(){
 if(ctx)return true;
 try{
  return false;var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
  ctx=new AC(); master=ctx.createGain(); master.gain.value=enabled?vol*0.5:0;
  master.connect(ctx.destination); return true;
 }catch(e){return false}
}
function tone(freq,dur,type,gain,when,slideTo){
 if(!ctx||!enabled)return;
 var t=when||ctx.currentTime;
 var o=ctx.createOscillator(),g=ctx.createGain();
 o.type=type||'triangle'; o.frequency.setValueAtTime(freq,t);
 if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
 g.gain.setValueAtTime(0.0001,t);
 g.gain.exponentialRampToValueAtTime(gain||0.16,t+0.03);
 g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.05);
}
var CHORDS=[[220,261.6,329.6,392],[146.8,220,293.7,349.2],[196,246.9,293.7,349.2],[261.6,329.6,392,493.9]];
function playStep(){
 if(!ctx||!enabled||document.hidden)return;
 var ch=CHORDS[Math.floor(step/8)%CHORDS.length];
 if(step%8===0){ch.forEach(function(f){tone(f,3.4,'sine',0.045)});tone(ch[0]/2,3.4,'sine',0.09)}
 var mel=[0,2,1,3,2,1,2,3][step%8];
 tone(ch[mel]*2,0.5,'triangle',0.07);
 if(step%4===2)tone(ch[3]*3,0.22,'sine',0.025);
 step++;
}
function startMusic(){
 if(!enabled||started)return;
 if(!ensureCtx())return;
 if(ctx.state==='suspended')ctx.resume();
 started=true; playStep();
 timer=setInterval(playStep,460);try{sessionStorage.setItem('lg_music_on','1')}catch(e){}
 updateBtn();
}
function stopMusic(){
 started=false;
 if(timer){clearInterval(timer);timer=null}
 if(master)master.gain.value=0;
 updateBtn();
}
function bubble(){
 if(!enabled||!ensureCtx())return;
 if(ctx.state==='suspended')ctx.resume();
 if(!started)startMusic();
 var base=620+Math.random()*380;
 tone(base,0.16,'sine',0.10,ctx.currentTime,base*1.9); /* water bubble pop */
}
var btn=null,slider=null;
function updateBtn(){
 if(btn)btn.textContent=enabled?'🎵 Casino Music ON':'🔇 Music OFF';
 if(slider)slider.value=Math.round(vol*100);
}
function buildUI(){
 if(location.pathname.includes('player-portal')||location.pathname.includes('agent-dashboard')||location.pathname.includes('admin-portal')||location.pathname.includes('login'))return;if(!document.body||document.getElementById('lg-music-box'))return;
 var box=document.createElement('div');box.id='lg-music-box';
 box.style.cssText='position:static;margin:12px;z-index:1;display:flex;align-items:center;gap:8px;background:#ffffff;border:2px solid #b08d3e;border-radius:999px;padding:8px 12px;color:#000000;font-family:Inter,Arial,sans-serif;box-shadow:0 10px 28px rgba(90,70,30,.15)';
 btn=document.createElement('button');btn.type='button';
 btn.style.cssText='background:none;border:0;color:#000000;font-weight:900;font-size:13px;cursor:pointer;padding:4px 2px;white-space:nowrap';
 btn.setAttribute('aria-label','Turn festival music on or off');
 btn.onclick=function(ev){
   ev.stopPropagation();
   enabled=!enabled;
   try{localStorage.setItem('lg_music_off',enabled?'0':'1')}catch(e){}
   if(enabled){if(master)master.gain.value=vol*0.5;startMusic()}
   else stopMusic();
   updateBtn();
 };
 slider=document.createElement('input');slider.type='range';slider.min='0';slider.max='100';slider.step='1';
 slider.style.cssText='width:52px;accent-color:#f5c542;cursor:pointer';
 slider.setAttribute('aria-label','Music volume');
 slider.oninput=function(){
   vol=(+slider.value)/100;
   try{localStorage.setItem('lg_music_vol',String(vol))}catch(e){}
   if(master&&enabled)master.gain.value=vol*0.5;
   if(vol>0&&enabled&&!started)startMusic();
 };
 var lab=document.createElement('span');lab.textContent='🔊';lab.style.fontSize='13px';
 box.appendChild(btn);box.appendChild(lab);box.appendChild(slider);
 var host=document.querySelector('.side nav,.lg-side nav,.side,.lg-side')||document.querySelector('.main')||document.body;host.appendChild(box);updateBtn();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildUI);else buildUI();
/* Default ON: try autoplay, resume on any interaction (browser rule) */
setTimeout(function(){if(enabled)startMusic()},600);
document.addEventListener('visibilitychange',function(){if(enabled&&started&&ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume()});
/* Auto-start on first interaction (browser autoplay rule) */
['pointerdown','keydown','touchstart'].forEach(function(ev){
 document.addEventListener(ev,function first(){
   if(enabled)startMusic();
 },{once:false,passive:true});
});
/* Bubble/water click sound on buttons and links */
document.addEventListener('click',function(e){
 var el=e.target&&e.target.closest?e.target.closest('button,a,.btn'):null;
 if(el&&el!==btn)bubble();
},true);
document.addEventListener('visibilitychange',function(){
 if(!ctx)return;
 if(document.hidden)ctx.suspend();
 else if(enabled&&started)ctx.resume();
});
window.LG_MUSIC={start:startMusic,stop:stopMusic,bubble:bubble,
 setVolume:function(v){vol=Math.max(0,Math.min(1,+v||0));if(master&&enabled)master.gain.value=vol*0.5;updateBtn()}};
})();

/* UI order layer: proper feature placement everywhere player-facing */
(function(){if(window.__lgUiOrder)return;var s=document.createElement('script');s.src='/ui-order.js?v=12';s.defer=true;document.head.appendChild(s)})();

(function(){if(window.__lgOxyLoad)return;window.__lgOxyLoad=1;var s=document.createElement('script');s.src='/oxygen.js?v=1';s.defer=true;document.head.appendChild(s)})();
(function(){if(window.__lgPremium)return;window.__lgPremium=1;
var l=document.createElement('link');l.rel='stylesheet';l.href='/premium-cool.css?v=164';document.head.appendChild(l);
var ic=document.querySelector('link[rel*=icon]')||document.createElement('link');ic.rel='icon';ic.href='/logo-brand.jpg';document.head.appendChild(ic);
})();
