
(function(){if(window.__bw)return;window.__bw=1;var p=location.pathname;
function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstElementChild}
function main(){return document.querySelector("main")||document.querySelector(".wrap")||document.body}
// Trust strip (not admin lock)
if(p.indexOf("/admin-portal/login")<0){var t=el('<div class="bw-trust" aria-label="Trust"><span>✓ USA 21+ only</span><span>✓ $5 min deposit</span><span>✓ Cashout rules clear before deposit</span><span>✓ Support in minutes</span><span>✓ We never ask for your password</span></div>');var m=main();if(m&&m.firstChild)m.insertBefore(t,m.firstChild);else document.body.appendChild(t)}
// Footer trust + help links
var f=el('<div class="bw-foot"><b style="color:#f2d57e">Lagertha Gaming</b> · <a href="/terms/">Terms</a> · <a href="/privacy/">Privacy</a> · <a href="/rules/">Rules</a> · <a href="/player-portal/help/">Help Center</a> · <a href="/player-portal/security/">Security Center</a> · <a href="/player-portal/deposit-settings/">My Deposit Settings</a> · <a href="https://facebook.com/legerthagaming">Facebook</a> · support@lagerthagaming.cv<br>Sir / Ma\'am, your money, your choice. Deposit Chime + BTC only. Points load after Final Received. We never ask for your password.</div>');
document.body.appendChild(f);
// Get App all devices
var app=el('<section class="bw-box" id="bwGetApp"><h2>📱 Get the App — All Devices</h2><div class="bw-grid"><div class="bw-mini"><b>🤖 Android</b><p>Chrome menu ⋮ → Install app / Add to Home screen → Install.</p></div><div class="bw-mini"><b>🍎 iPhone / iPad</b><p>Safari → Share → Add to Home Screen → Add.</p></div><div class="bw-mini"><b>🪟 Windows</b><p>Chrome/Edge address bar → Install icon → Install. Desktop app jasari khulchha.</p></div><div class="bw-mini"><b>🍏 MacBook</b><p>Safari → File → Add to Dock, or Chrome → Install icon.</p></div></div></section>');
if(p==="/"||p.indexOf("player-portal")>=0)document.body.appendChild(app);
// Dashboard extras
if(p.indexOf("dashboard")>=0||p==="/player-portal/"){
 var bal=(localStorage.getItem("lg_wallet")||"$0"),pts=(localStorage.getItem("lg_points")||"0"),ref=(localStorage.getItem("lg_referral")||"$0");
 var d=el('<section class="bw-box"><h2>🔔 Notifications <span class="bw-badge">2 new</span></h2><p>🎁 $3 Free Play ready — claim garera game khelna suru garnus.</p><p>🤝 Referral 30% — sathi invite garnus, deposit Final Received pachhi credit.</p><div class="bw-duo"><a class="bw-dep" href="/player-portal/deposit/">💰 Deposit</a><a class="bw-cash" href="/player-portal/cashout/">🏧 Cashout</a></div><div class="bw-grid" style="margin-top:14px"><div class="bw-mini">Wallet Balance<b style="display:block">'+bal+'</b></div><div class="bw-mini">Bonus / Points<b style="display:block">'+pts+' pts</b><p>50 points = $10</p></div><div class="bw-mini">Referral Balance<b style="display:block">'+ref+'</b></div></div><h3 style="margin-top:18px">📅 Daily Rewards Streak + Bonus Wheel</h3><div class="bw-streak">'+[5,5,10,10,15,20,25].map(function(v,i){return "<div>Day "+(i+1)+"<b>"+v+" pts</b></div>"}).join("")+'</div><p><a href="/player-portal/wheel/" style="color:#f2d57e;font-weight:800">🎡 Spin Bonus Wheel →</a></p><h3>⭐ VIP Progress</h3><p>Bronze 20% → Silver $100 · 25% → Gold $500 · 30% → Diamond $2,000 · 40%</p><div class="bw-progress"><i style="width:20%"></i></div><h3 style="margin-top:16px">🤝 Referral Tracker</h3><p>Invited → Verified → Deposited (Final Received) → 30% earned. No extra bonus stacking. Cashout wager 3x bonus, max 5x bonus.</p><h3>🧾 Status Timeline</h3><p>Request received → Verified → Loaded / Paid. History ra invoice dashboard mai download huncha.</p><p><a href="/player-portal/help/" style="color:#f2d57e;font-weight:800">Help Center</a> · <a href="/player-portal/security/" style="color:#f2d57e;font-weight:800">Security Center</a> · <a href="/player-portal/deposit-settings/" style="color:#f2d57e;font-weight:800">My Deposit Settings</a></p></section>');
 main().appendChild(d);
}
// Deposit: bonus terms + cashout calculator
if(p.indexOf("deposit")>=0||p==="/"){
 var c=el('<section class="bw-box"><h2>🎁 Bonus Terms — Deposit Agadi Clear</h2><p>$3 Free Play · 100% Signup Bonus · 20% Regular Bonus. Cashout: $5–$50 deposit → wager 5x, max $500 · $51+ → wager 3x, max $1,000. First mistake ma inform + 1 correction chance.</p><h3>🧮 Cashout Calculator</h3><label>Deposit amount ($)<input id="bwCalcAmt" type="number" min="5" value="25" style="width:100%;margin-top:6px"></label><div class="bw-calc"><div><span>Wager required</span><b id="bwWager">$125</b></div><div><span>Max cashout</span><b id="bwMax">$500</b></div></div><p>Payment: <b>Chime — Active</b> · <b>₿ BTC — Active</b>. Only Chime + BTC open for players today, min $5.</p></section>');
 main().appendChild(c);
 var inp=c.querySelector("#bwCalcAmt");function calc(){var a=+inp.value||0;c.querySelector("#bwWager").textContent="$"+(a<=50?a*5:a*3);c.querySelector("#bwMax").textContent=a<=50?"$500":"$1,000"}inp.addEventListener("input",calc);calc();
}
// Games filter/search/favorites
if(p.indexOf("games")>=0){
 var g=el('<section class="bw-box"><h2>🎰 Games — Search & Filter</h2><input id="bwGameSearch" type="text" placeholder="Search game name…" style="width:100%"><div class="bw-chips"><button class="bw-chip on" data-f="all">All</button><button class="bw-chip" data-f="fish">Fish</button><button class="bw-chip" data-f="slots">Slots</button><button class="bw-chip" data-f="fav">★ Favorites</button><button class="bw-chip" data-f="popular">Popular</button></div><p>11 games real logo sahit. ★ tap garera favorite save garnus.</p></section>');
 main().insertBefore(g,main().firstChild);
 var favs=JSON.parse(localStorage.getItem("lg_favs")||"[]");
 document.querySelectorAll("a,div,li,tr").forEach(function(n){var tx=(n.textContent||"").trim();});
 // favorite buttons on game-like cards containing known names
 var names=["Juwa","Milky Way","Game Vault","Fire Kirin","Orion Stars","Panda Master","River Sweeps","Vegas Sweeps","Game Room","VBLink"];
 document.querySelectorAll(".game,.card,li").forEach(function(card){var tx=card.textContent||"";names.forEach(function(n){if(tx.indexOf(n)>=0&&!card.querySelector(".bw-fav")){var b=document.createElement("button");b.className="bw-fav";b.textContent=favs.indexOf(n)>=0?"★ Favorite":"☆ Favorite";b.onclick=function(e){e.preventDefault();var i=favs.indexOf(n);if(i>=0)favs.splice(i,1);else favs.push(n);localStorage.setItem("lg_favs",JSON.stringify(favs));b.textContent=favs.indexOf(n)>=0?"★ Favorite":"☆ Favorite"};card.appendChild(b);card.dataset.game=n}})});
 var s=g.querySelector("#bwGameSearch");function filt(){var q=s.value.toLowerCase(),mode=g.querySelector(".bw-chip.on").dataset.f;document.querySelectorAll("[data-game]").forEach(function(card){var n=card.dataset.game,show=n.toLowerCase().indexOf(q)>=0;if(mode==="fav")show=show&&favs.indexOf(n)>=0;if(mode==="fish")show=show&&["Juwa","Fire Kirin","Orion Stars","Panda Master"].indexOf(n)>=0;if(mode==="slots")show=show&&["Milky Way","Game Vault","Vegas Sweeps","Game Room"].indexOf(n)>=0;card.style.display=show?"":"none"})}
 s.addEventListener("input",filt);g.querySelectorAll(".bw-chip").forEach(function(ch){ch.onclick=function(){g.querySelectorAll(".bw-chip").forEach(function(x){x.classList.remove("on")});ch.classList.add("on");filt()}});
}
})();
