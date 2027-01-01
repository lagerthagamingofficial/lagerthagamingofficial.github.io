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
 if(md>=1226||md<=107) return {id:'newyear',label:'🎆 Happy New Year '+ (md>=1226?y+1:y)+'!',sub:'🎁 New Year Offer: spin for $5 Free Play jackpot (20% total free-play chance) • First deposit DOUBLE 100% + extra 10% New Year bonus up to $5 on verified deposit • Instant cashout',colors:['#f5c542','#22c55e','#38bdf8','#f472b6','#ffffff'],kind:'fireworks',bg:'radial-gradient(ellipse at 50% -10%,rgba(245,197,66,.28),transparent 55%),radial-gradient(ellipse at 85% 10%,rgba(56,189,248,.22),transparent 50%),radial-gradient(ellipse at 10% 15%,rgba(244,114,182,.18),transparent 50%)'};
 if(md>=207&&md<=215) return {id:'valentine',label:'💘 Valentine Special',sub:'Bring your lucky one — referral 30% + Daily Jackpot Spin.',colors:['#f472b6','#ef4444','#fda4af','#ffffff'],kind:'hearts',bg:'radial-gradient(ellipse at 50% -10%,rgba(244,114,182,.30),transparent 55%)'};
 if(md>=310&&md<=318) return {id:'patrick',label:'🍀 St. Patrick’s Luck',sub:'Feeling lucky? Daily Jackpot Spin — 20% free-play chance.',colors:['#22c55e','#84cc16','#f5c542','#ffffff'],kind:'clover',bg:'radial-gradient(ellipse at 50% -10%,rgba(34,197,94,.30),transparent 55%)'};
 if(md>=628&&md<=705) return {id:'july4',label:'🎆 Independence Day Special',sub:'Red, white & winning — instant cashout, quick service.',colors:['#ef4444','#ffffff','#3b82f6','#f5c542'],kind:'fireworks',bg:'radial-gradient(ellipse at 50% -10%,rgba(59,130,246,.28),transparent 55%),radial-gradient(ellipse at 85% 10%,rgba(239,68,68,.20),transparent 50%)'};
 if(md>=1024&&md<=1031) return {id:'halloween',label:'🎃 Halloween Jackpot',sub:'Scary-good bonuses inside. No tricks — instant cashout.',colors:['#f97316','#a855f7','#22c55e','#ffffff'],kind:'pumpkin',bg:'radial-gradient(ellipse at 50% -10%,rgba(249,115,22,.28),transparent 55%),radial-gradient(ellipse at 85% 10%,rgba(168,85,247,.22),transparent 50%)'};
 if(m===11&&day>=22&&day<=30) return {id:'thanks',label:'🦃 Thanksgiving Special',sub:'Thank you, players — referral 30% + Daily Jackpot Spin.',colors:['#f59e0b','#ea580c','#84cc16','#ffffff'],kind:'leaves',bg:'radial-gradient(ellipse at 50% -10%,rgba(245,158,11,.28),transparent 55%)'};
 if(md>=1218&&md<=1225) return {id:'christmas',label:'🎄 Merry Christmas!',sub:'Christmas bonuses are live — Daily Jackpot Spin + instant cashout.',colors:['#ef4444','#22c55e','#f5c542','#ffffff'],kind:'snow',bg:'radial-gradient(ellipse at 50% -10%,rgba(34,197,94,.26),transparent 55%),radial-gradient(ellipse at 85% 10%,rgba(239,68,68,.18),transparent 50%)'};
 return {id:'lagertha',label:'👑 Lagertha Gaming',sub:'Quick service • Instant cashout • Daily Jackpot Spin',colors:['#f5c542','#22c55e','#38bdf8'],kind:'sparkle',bg:'radial-gradient(ellipse at 50% -10%,rgba(245,197,66,.20),transparent 55%)'};
}
var T=themeFor(new Date());
try{window.LG_FESTIVAL_THEME=T;document.documentElement.setAttribute('data-lg-theme',T.id);}catch(e){}
function start(){
 if(!document.body||document.getElementById('lg-festival-banner'))return;
 var style=document.createElement('style');
 style.textContent='#lg-festival-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background:'+T.bg+'}'
  +'#lg-festival-canvas{position:fixed;inset:0;z-index:1;pointer-events:none}'
  +'#lg-festival-banner{position:relative;z-index:5;margin:10px auto;max-width:980px;width:calc(100% - 24px);box-sizing:border-box;text-align:center;padding:14px 16px;border-radius:18px;color:#fff;background:linear-gradient(135deg,rgba(10,15,26,.88),rgba(10,15,26,.62));border:1px solid rgba(245,197,66,.55);box-shadow:0 12px 34px rgba(0,0,0,.35);font-family:Inter,Arial,sans-serif}'
  +'#lg-festival-banner b{display:block;font-size:clamp(22px,5vw,38px);letter-spacing:.01em;text-shadow:0 3px 18px rgba(245,197,66,.45)}'
  +'#lg-festival-banner span{display:block;margin-top:4px;font-size:clamp(13px,3.4vw,16px);opacity:.94;font-weight:700}'
  +'#lg-festival-banner a{display:inline-block;margin-top:10px;padding:11px 18px;border-radius:999px;background:linear-gradient(180deg,#ffe9a8,#d4af37);color:#231a02;font-weight:1000;text-decoration:none}';
 document.head.appendChild(style);
 var bg=document.createElement('div');bg.id='lg-festival-bg';document.body.prepend(bg);
 var banner=document.createElement('div');banner.id='lg-festival-banner';
 banner.innerHTML='<b></b><span></span><a href="/player-portal/wheel/">🎡 Daily Jackpot Spin</a>';
 banner.querySelector('b').textContent=T.label;
 banner.querySelector('span').textContent=T.sub;
 document.body.insertBefore(banner,bg.nextSibling);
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
  var AC=window.AudioContext||window.webkitAudioContext; if(!AC)return false;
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
function playStep(){
 if(!ctx||!enabled||document.hidden)return;
 var n=notes[step%notes.length];
 tone(n,0.42,'triangle',0.14);
 tone(n*2,0.25,'sine',0.035); /* sparkle / bubble top */
 if(step%4===0)tone(n/2,0.9,'sine',0.10); /* warm bass */
 if(step%8===4)tone(n*1.5,0.5,'sine',0.05);
 step++;
}
function startMusic(){
 if(!enabled||started)return;
 if(!ensureCtx())return;
 if(ctx.state==='suspended')ctx.resume();
 started=true; playStep();
 timer=setInterval(playStep,430);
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
 if(btn)btn.textContent=enabled?(started?'🎵 Music ON':'🎵 Tap anywhere — Music ON'):'🔇 Music OFF';
 if(slider)slider.value=Math.round(vol*100);
}
function buildUI(){
 if(!document.body||document.getElementById('lg-music-box'))return;
 var box=document.createElement('div');box.id='lg-music-box';
 box.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9998;display:flex;align-items:center;gap:8px;background:rgba(10,15,26,.88);border:1px solid rgba(245,197,66,.55);border-radius:999px;padding:8px 12px;color:#fff;font-family:Inter,Arial,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.4)';
 btn=document.createElement('button');btn.type='button';
 btn.style.cssText='background:none;border:0;color:#fff;font-weight:900;font-size:13px;cursor:pointer;padding:4px 2px;white-space:nowrap';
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
 slider.style.cssText='width:74px;accent-color:#f5c542;cursor:pointer';
 slider.setAttribute('aria-label','Music volume');
 slider.oninput=function(){
   vol=(+slider.value)/100;
   try{localStorage.setItem('lg_music_vol',String(vol))}catch(e){}
   if(master&&enabled)master.gain.value=vol*0.5;
   if(vol>0&&enabled&&!started)startMusic();
 };
 var lab=document.createElement('span');lab.textContent='🔊';lab.style.fontSize='13px';
 box.appendChild(btn);box.appendChild(lab);box.appendChild(slider);
 document.body.appendChild(box);updateBtn();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',buildUI);else buildUI();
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
(function(){if(window.__lgUiOrder)return;var s=document.createElement('script');s.src='/ui-order.js?v=1';s.defer=true;document.head.appendChild(s)})();

(function(){if(window.__lgOxyLoad)return;window.__lgOxyLoad=1;var s=document.createElement('script');s.src='/oxygen.js?v=1';s.defer=true;document.head.appendChild(s)})();
(function(){if(window.__lgPremium)return;window.__lgPremium=1;
var l=document.createElement('link');l.rel='stylesheet';l.href='/premium-cool.css?v=1';document.head.appendChild(l);
var ic=document.querySelector('link[rel*=icon]')||document.createElement('link');ic.rel='icon';ic.href='/logo-brand.jpg';document.head.appendChild(ic);
document.addEventListener('DOMContentLoaded',function(){
 document.querySelectorAll('.brand,.logo,.lg-logo').forEach(function(el){
  if(el.querySelector('img,svg')||el.dataset.lgBadge)return;el.dataset.lgBadge=1;
  var s=document.createElement('span');s.className='lg-premium-badge';
  s.innerHTML='<img src="/logo-brand.jpg" alt="Lagertha" width="38" height="38" style="border-radius:50%">';
  el.prepend(s);});});})();
