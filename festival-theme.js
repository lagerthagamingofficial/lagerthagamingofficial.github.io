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
 if(!document.body||document.getElementById('lg-festival-banner'))return;
 var style=document.createElement('style');
 style.textContent='#lg-festival-bg{position:fixed;inset:0;z-index:0;pointer-events:none;background:'+T.bg+'}'
  +'#lg-festival-canvas{position:fixed;inset:0;z-index:1;pointer-events:none}'
  +'#lg-festival-banner{position:relative;z-index:5;margin:10px auto;max-width:980px;width:calc(100% - 24px);box-sizing:border-box;text-align:center;padding:14px 16px;border-radius:18px;color:#000000;background:#ffffff;border:2px solid #b08d3e;box-shadow:0 10px 30px rgba(90,70,30,.12);font-family:Inter,Arial,sans-serif}'
  +'#lg-festival-banner b{display:block;font-size:clamp(22px,5vw,38px);letter-spacing:.01em;color:#000000;font-family:Georgia,serif}'
  +'#lg-festival-banner span{display:block;margin-top:4px;font-size:clamp(13px,3.4vw,16px);opacity:.94;font-weight:700}'
  +'#lg-festival-banner a{display:inline-block;margin-top:10px;padding:11px 18px;border-radius:999px;background:#b21820;color:#ffffff;font-weight:1000;text-decoration:none}';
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
if(document.readyState==='loading')})();
