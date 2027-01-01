
(function(){if(window.__bw)return;window.__bw=1;var p=location.pathname;
function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstElementChild}
function main(){return document.querySelector("main")||document.querySelector(".wrap")||document.body}
// Trust strip (not admin lock)
if(p.indexOf("/admin-portal/login")<0){var t=el('<div class="bw-trust" aria-label="Trust"><span>✓ USA 21+ only</span><span>✓ $5 min deposit</span><span>✓ Cashout rules are clear</span><span>✓ Fast support</span><span>✓ We never ask for your password</span></div>');var m=main();if(m&&m.firstChild)m.insertBefore(t,m.firstChild);else document.body.appendChild(t)}
// Get App all devices
var app=el('<section class="bw-box" id="bwGetApp"><h2>📱 Get the App — All Devices</h2><div class="bw-grid"><div class="bw-mini"><b>🤖 Android</b><p>Chrome menu ⋮ → Install app / Add to Home screen → Install.</p></div><div class="bw-mini"><b>🍎 iPhone / iPad</b><p>Safari → Share → Add to Home Screen → Add.</p></div><div class="bw-mini"><b>🪟 Windows</b><p>Chrome/Edge address bar → Install icon → Install. Opens like a desktop app.</p></div><div class="bw-mini"><b>🍏 MacBook</b><p>Safari → File → Add to Dock, or Chrome → Install icon.</p></div></div></section>');
if(p.indexOf("/download")===0)document.body.appendChild(app);
// Dashboard extras
if(p.indexOf("dashboard")>=0||p==="/player-portal/"){
 var bal=(localStorage.getItem("lg_wallet")||"$0"),pts=(localStorage.getItem("lg_points")||"0"),ref=(localStorage.getItem("lg_referral")||"$0");
 var d=el('<section class="bw-box"><h2>What do you want to do?</h2><div class="bw-duo"><a class="bw-dep" href="/player-portal/deposit/">💰 Deposit</a><a class="bw-cash" href="/player-portal/cashout/">🏧 Cashout</a></div><div class="bw-grid" style="margin-top:14px"><div class="bw-mini">My Money<b style="display:block">'+bal+'</b></div><div class="bw-mini">My Points<b style="display:block">'+pts+' pts</b><p>50 points = $10</p></div><div class="bw-mini">Invite Money<b style="display:block">'+ref+'</b></div></div><p style="margin-top:14px"><a href="/player-portal/claim/" style="color:#f2d57e;font-weight:800">🎁 Claim $3 Free</a> · <a href="/player-portal/wheel/" style="color:#f2d57e;font-weight:800">🎡 Free Spin</a> · <a href="/player-portal/help/" style="color:#f2d57e;font-weight:800">🎧 Support</a></p></section>');
 main().appendChild(d);
}
// Deposit: bonus terms + cashout calculator
if(p.indexOf("deposit")>=0){
 var c=el('<section class="bw-box"><h2>🎁 Bonus — Read Before You Deposit</h2><p>$3 Free Play · 100% Signup Bonus · 20% Regular Bonus. Cashout: $5–$10 → wager 5x, max $100 · $11–$30 → wager 5x, max $300 · $31–$50 → wager 5x, max $500 · $51+ → wager 3x, max $1,000. Minimum cashout $10. First mistake: we inform you and give 1 correction chance.</p><h3>🧮 Cashout Check</h3><label>Deposit amount ($)<input id="bwCalcAmt" type="number" min="5" value="25" style="width:100%;margin-top:6px"></label><div class="bw-calc"><div><span>Play needed</span><b id="bwWager">$125</b></div><div><span>Most you can cash out</span><b id="bwMax">$300</b></div></div><p>Payment: <b>Chime — Active</b> · <b>₿ BTC — Active</b>. Pay with Chime or BTC. Minimum $5.</p></section>');
 main().appendChild(c);
 var inp=c.querySelector("#bwCalcAmt");function calc(){var a=+inp.value||0;c.querySelector("#bwWager").textContent="$"+(a<=50?a*5:a*3);c.querySelector("#bwMax").textContent=a<=10?"$100":a<=30?"$300":a<=50?"$500":"$1,000"}inp.addEventListener("input",calc);calc();
}
})();
