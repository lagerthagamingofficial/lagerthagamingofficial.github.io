
(function(){var p=location.pathname;if(p.indexOf('/player-portal')!==0)return;
var route={'/player-portal/':'pdash','/player-portal/dashboard/':'pdash','/player-portal/account/':'account','/player-portal/claim/':'claim','/player-portal/deposit/':'deposit','/player-portal/cashout/':'cashout','/player-portal/games/':'pgames','/player-portal/referral/':'preff','/player-portal/history/':'phist','/player-portal/login/':'account','/player-portal/lookup/':'account'};
var want=route[p];
document.querySelectorAll('section[id]').forEach(function(s){if(want&&s.id!==want&&s.id!=='result')s.style.display='none'});
document.querySelectorAll('section.card:not([id])').forEach(function(s){var t=s.textContent;if(/Emergency Contact|Device Check/.test(t))s.style.display='none';if(/🎰 Games/.test(t)&&p!=='/player-portal/games/')s.style.display='none'});
var seen={};document.querySelectorAll('footer,.bw-foot,.lg-links').forEach(function(f,i){if(i>0)f.remove()});
document.querySelectorAll('.lg-meta').forEach(function(b){if(!/dashboard|history/.test(p)&&p!=='/player-portal/')b.remove()});
document.querySelectorAll('button,a').forEach(function(b){if(b.textContent.trim()==='💬 Help'||b.textContent.trim()==='Help')b.style.display='none'});
})();
