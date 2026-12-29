/* Lagertha Player Portal — USA only region gate (Lucas 2026-12-29)
   Player portal only. Agent/Admin not blocked.
   Non-US IP -> Region Restricted. API fail -> state confirm (fail-open for USA players). */
(function(){
  if(!/\/player-portal(\/|$)/.test(location.pathname)) return;
  var KEY='lg_region_ok', CACHE='lg_region_country';
  function overlay(html){
    var d=document.createElement('div');d.id='lg-region-gate';
    d.setAttribute('style','position:fixed;inset:0;z-index:2147483647;background:radial-gradient(ellipse at top,#10233f,#050b16 65%);color:#fff;font-family:Inter,Arial,sans-serif;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center');
    d.innerHTML=html;document.documentElement.appendChild(d);
    document.documentElement.style.overflow='hidden';return d;
  }
  function blocked(country){
    overlay('<div style="max-width:520px;background:rgba(10,18,32,.92);border:1px solid #f5c542;border-radius:24px;padding:36px 28px;box-shadow:0 20px 60px rgba(0,0,0,.6)">'
    +'<div style="font-size:44px">🇺🇸</div>'
    +'<h1 style="margin:12px 0 8px;font-size:30px">Region Restricted</h1>'
    +'<p style="color:#cbd5e1;line-height:1.6">Lagertha Gaming is available in the <b style="color:#f5c542">United States only</b>, for players <b>21+</b> where eligible.</p>'
    +'<p style="color:#94a3b8;line-height:1.6">This service is not available in your country'+(country?' ('+country+')':'')+'. Thank you for your understanding.</p>'
    +'<a href="/contact/" style="display:inline-block;margin-top:14px;background:linear-gradient(90deg,#f5c542,#ff9d00);color:#111;font-weight:900;padding:14px 28px;border-radius:999px;text-decoration:none">Contact Support</a>'
    +'<p style="color:#64748b;font-size:13px;margin-top:16px">USA 21+ only. If you are in the USA and see this by mistake, contact support.</p></div>');
  }
  function stateConfirm(){
    if(sessionStorage.getItem(KEY)) return;
    var states=['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY'];
    var d=overlay('<div style="max-width:480px;background:rgba(10,18,32,.95);border:1px solid #f5c542;border-radius:24px;padding:32px 26px">'
    +'<div style="font-size:40px">🇺🇸</div><h1 style="margin:10px 0;font-size:26px">USA Players Only</h1>'
    +'<p style="color:#cbd5e1;line-height:1.6">We could not confirm your location. Please confirm your US state to continue. Players must be <b style="color:#f5c542">21+</b>.</p>'
    +'<select id="lg-state" style="width:100%;padding:14px;border-radius:12px;background:#0a1220;color:#fff;border:1px solid #475569;font-size:16px;margin:10px 0"><option value="">Select your state</option>'
    +states.map(function(s){return '<option>'+s+'</option>'}).join('')+'</select>'
    +'<label style="display:block;color:#cbd5e1;margin:10px 0;text-align:left"><input type="checkbox" id="lg-age"> I am in the USA and I am 21 or older.</label>'
    +'<button id="lg-go" style="width:100%;padding:15px;border:0;border-radius:999px;background:linear-gradient(90deg,#f5c542,#ff9d00);color:#111;font-weight:900;font-size:16px;cursor:pointer">Continue</button>'
    +'<p id="lg-err" style="color:#f87171;min-height:20px"></p>'
    +'<a href="/contact/" style="color:#f5c542">Contact Support</a></div>');
    d.querySelector('#lg-go').onclick=function(){
      var s=d.querySelector('#lg-state').value, a=d.querySelector('#lg-age').checked;
      if(!s||!a){d.querySelector('#lg-err').textContent='Please select your state and confirm you are 21+.';return;}
      sessionStorage.setItem(KEY,s);d.remove();document.documentElement.style.overflow='';
    };
  }
  // Test simulation: ?region_test=NP forces non-US block (cannot force US/bypass)
  var test=new URLSearchParams(location.search).get('region_test');
  if(test && test.toUpperCase()!=='US'){blocked(test.toUpperCase());return;}
  try{
    var c=JSON.parse(localStorage.getItem(CACHE)||'null');
    if(c && Date.now()-c.t<3600000){ if(c.cc!=='US') blocked(c.cc); return; }
  }catch(e){}
  function save(cc){try{localStorage.setItem(CACHE,JSON.stringify({cc:cc,t:Date.now()}))}catch(e){}}
  function check(url,parse){
    return fetch(url,{signal:AbortSignal.timeout?AbortSignal.timeout(4000):undefined})
      .then(function(r){if(!r.ok)throw 0;return r.json()}).then(parse);
  }
  check('https://ipapi.co/json/',function(j){return j.country_code})
  .catch(function(){return check('https://ipwho.is/',function(j){return j.country_code})})
  .then(function(cc){
    if(!cc) throw 0; cc=String(cc).toUpperCase(); save(cc);
    if(cc!=='US') blocked(cc);
  })
  .catch(function(){ stateConfirm(); });
})();
