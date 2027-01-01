/* Lagertha Oxygen: retention reminders + funnel data. No personal data collected. */
(function(){if(window.__lgOxygen)return;window.__lgOxygen=1;
var LS=window.localStorage, now=Date.now(), path=location.pathname;
function get(k,d){try{var v=LS.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function set(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
/* ---- FUNNEL ---- */
var F=get('lg_funnel',{counts:{},first:now,last:now,source:'direct',pages:{}});
var qs=new URLSearchParams(location.search);
var src=qs.get('utm_source')||qs.get('ref')||(document.referrer?new URL(document.referrer).hostname:'');
if(src&&F.source==='direct')F.source=src;
function track(ev){F.counts[ev]=(F.counts[ev]||0)+1;F.last=Date.now();set('lg_funnel',F);
 try{var body=JSON.stringify({event:ev,page:path,source:F.source,ts:Date.now()});
  if(navigator.sendBeacon)navigator.sendBeacon('https://api.lagerthagaming.cv/events',new Blob([body],{type:'application/json'}));
 }catch(e){}}
window.LGFunnel={track:track,data:function(){return F}};
var pageEv={'/':'home_view','/player-portal/claim/':'claim_view','/player-portal/wheel/':'spin_view','/player-portal/deposit/':'deposit_view','/player-portal/cashout/':'cashout_view','/player-portal/signup/':'signup_view','/player-portal/login/':'login_view','/player-portal/games/':'games_view'}[path];
track('visit'); if(pageEv)track(pageEv);
document.addEventListener('click',function(e){var a=e.target.closest('a,button');if(!a)return;
 var t=(a.textContent||'').toLowerCase(),h=a.href||'';
 if(h.indexOf('t.me')>-1)track('telegram_click');
 else if(t.indexOf('support')>-1)track('support_click');
 else if(path.indexOf('/claim/')>-1&&(t.indexOf('claim')>-1||t.indexOf('send')>-1))track('claim_submit');
 else if(path.indexOf('/wheel/')>-1&&t.indexOf('spin')>-1)track('spin_click');
 else if(path.indexOf('/deposit/')>-1&&(t.indexOf('verif')>-1||t.indexOf('send')>-1))track('deposit_submit');
 else if(path.indexOf('/cashout/')>-1&&(t.indexOf('cashout')>-1||t.indexOf('send')>-1))track('cashout_submit');
 else if(path.indexOf('/signup/')>-1&&(t.indexOf('sign')>-1||t.indexOf('create')>-1))track('signup_submit');
},true);
/* ---- RETENTION ---- */
var R=get('lg_retention',{visits:0,lastVisit:0,dismissed:{}});
R.visits++; var prevVisit=R.lastVisit; R.lastVisit=now; set('lg_retention',R);
var claimed=!!LS.getItem('lg_free_claimed'), deposited=!!LS.getItem('lg_deposit_verified');
var lastSpin=parseInt(LS.getItem('lg_fp_last')||'0',10);
var spinReady=!lastSpin||(now-lastSpin)>24*3600*1000;
function dismissedToday(k){return R.dismissed[k]&&new Date(R.dismissed[k]).toDateString()===new Date().toDateString()}
function banner(id,emoji,title,sub,btn,href){
 if(dismissedToday(id)||document.getElementById('lgOxy'))return;
 var b=document.createElement('div');b.id='lgOxy';
 b.style.cssText='position:fixed;left:12px;right:12px;bottom:118px;z-index:9998;max-width:520px;margin:auto;background:linear-gradient(135deg,#111827,#1e1b4b);border:2px solid #f5c542;border-radius:18px;padding:14px 16px;color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.55);font-family:inherit';
 b.innerHTML='<button aria-label="Close" style="float:right;background:none;border:0;color:#94a3b8;font-size:20px;cursor:pointer">×</button>'+
 '<div style="font-size:19px;font-weight:800">'+emoji+' '+title+'</div><div style="color:#cbd5e1;font-size:14px;margin:4px 0 10px">'+sub+'</div>'+
 '<a href="'+href+'" style="display:inline-block;background:#f5c542;color:#111827;font-weight:800;padding:11px 18px;border-radius:999px;text-decoration:none">'+btn+'</a> '+
 '<button id="lgOxyRemind" style="background:none;border:1px solid #f5c542;color:#f5c542;font-weight:700;padding:10px 14px;border-radius:999px;cursor:pointer">🔔 Remind me</button>';
 document.body.appendChild(b); track('reminder_shown_'+id);
 b.querySelector('button').onclick=function(){R.dismissed[id]=Date.now();set('lg_retention',R);b.remove();track('reminder_dismiss_'+id)};
 b.querySelector('a').onclick=function(){track('reminder_click_'+id)};
 document.getElementById('lgOxyRemind').onclick=function(){
   if(!('Notification' in window)){alert('Notifications not supported here. Join Telegram for reminders.');return}
   Notification.requestPermission().then(function(p){track('notification_'+p);
     if(p==='granted'){new Notification('Lagertha Gaming 🎡',{body:'Reminder on! Your Daily Spin and bonuses will call you back.',icon:'/icon-192.png'});}
     else alert('No problem — join our Telegram and never miss a spin: t.me/lagerthagamingofficial');});};
}
setTimeout(function(){
 if(path.indexOf('/admin')===0||path.indexOf('/agent')===0)return;
 if(claimed&&spinReady&&path.indexOf('/wheel/')===-1)
   banner('spin','🎡','Your Daily Spin is READY!','Win up to $5 Free Play today. One spin every 24 hours.','Spin Now','/player-portal/wheel/');
 else if(claimed&&!deposited&&prevVisit&&now-prevVisit>2*3600*1000&&path.indexOf('/deposit/')===-1)
   banner('deposit','💰','100% Bonus is waiting for you','Your first deposit doubles. $10 becomes $20 to play.','Deposit & Double','/player-portal/deposit/');
 else if(!claimed&&R.visits>=2&&path.indexOf('/claim/')===-1)
   banner('claim','🎁','Your $3 Free Play is still here','No deposit needed to start. Claim it before you forget.','Claim $3 Free','/player-portal/claim/');
 else if(R.visits>=2&&!dismissedToday('telegram'))
   banner('telegram','✈️','Never miss a bonus','Join Telegram for spin reminders, offers and fast support.','Join Telegram','https://t.me/lagerthagamingofficial');
},2500);
})();
