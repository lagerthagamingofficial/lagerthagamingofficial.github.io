/* Lagertha Player Portal — mobile hamburger drawer, all pages (Lucas 2026-12-29)
   Top-left Menu button opens/closes the sidebar drawer on mobile.
   Self-contained: injects its own CSS, builds the drawer on pages that
   have no sidebar, and replaces any inline burger handler (double-toggle fix). */
(function () {
  var NAV = [
    ['/player-portal/', 'dashboard', 'Dashboard'],
    ['/player-portal/signup/', 'signup', 'Player Signup'],
    ['/player-portal/login/', 'key', 'Player Login'],
    ['/player-portal/account/', 'account', 'My Account'],
    ['/player-portal/claim/', 'gift', 'Claim $3 Free Play'],
    ['/player-portal/deposit/', 'money', 'Deposit'],
    ['/player-portal/cashout/', 'cashout', 'Cashout'],
    ['/player-portal/games/', 'games', 'Game Accounts'],
    ['/player-portal/referral/', 'referral', 'Invite Friends 30%'],
    ['/player-portal/history/', 'history', 'History'],
    ['/player-portal/guide/', 'history', 'Player Guide'],
    ['/player-portal/help/', 'support', 'Support']
  ];

  var css = document.createElement('style');
  css.textContent =
    '.lg-backdrop{position:fixed;inset:0;background:rgba(2,6,16,.72);z-index:65;opacity:0;pointer-events:none;transition:opacity .25s}' +
    '.lg-backdrop.show{opacity:1;pointer-events:auto}' +
    'body.lg-menu-open{overflow:hidden}' +
    '@media(max-width:1000px){' +
    ' .side{transition:transform .25s ease;z-index:70!important}' +
    ' .side.open{transform:none!important;box-shadow:24px 0 60px rgba(0,0,0,.6)}' +
    ' .burger:not(.lg-burger-fixed),#burger:not(.lg-burger-fixed){position:sticky;top:10px;z-index:60;min-height:48px;min-width:48px;cursor:pointer}' +
    ' .lg-burger-fixed{position:fixed!important;top:10px!important;left:10px!important;z-index:80!important;margin:0!important;display:inline-flex;align-items:center;gap:8px;' +
    '  background:linear-gradient(180deg,#334155,#1e293b);color:#fff;border:1px solid #475569;border-radius:12px;' +
    '  padding:12px 18px;font-weight:900;font-size:15px;min-height:48px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.5)}' +
    ' .lg-side-built{position:fixed!important;left:0!important;top:0!important;margin:0!important;width:min(84vw,300px);height:100dvh;overflow-y:auto;z-index:70;' +
    '  background:linear-gradient(180deg,rgba(8,47,73,.97),rgba(10,18,32,.99) 45%,rgba(46,16,101,.95));' +
    '  border-right:1px solid rgba(245,197,66,.4);border-radius:0 24px 24px 0;padding:20px 16px;' +
    '  transform:translateX(-114%);transition:transform .25s ease;font-family:Inter,system-ui,Arial,sans-serif}' +
    ' .lg-side-built.open{transform:none;box-shadow:24px 0 60px rgba(0,0,0,.6)}' +
    ' .lg-side-built .brand{display:flex;gap:12px;align-items:center;padding:2px 4px 18px;color:#fff}' +
    ' .lg-side-built .logo{width:48px;height:48px;border-radius:14px;background:linear-gradient(135deg,#f5c542,#059669);' +
    '  display:grid;place-items:center;font-size:24px;font-weight:900;color:#111;flex:0 0 48px}' +
    ' .lg-side-built .brand b{font-size:16px;display:block}.lg-side-built .brand span{font-size:12px;color:#f5c542;font-weight:700}' +
    ' .lg-side-built .nav{display:flex;flex-direction:column;gap:5px}' +
    ' .lg-side-built .nav a{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:13px;' +
    '  font-size:15px;font-weight:700;color:#e2e8f0;text-decoration:none;border:1px solid transparent}' +
    ' .lg-side-built .nav a.on{background:linear-gradient(90deg,rgba(245,197,66,.26),rgba(16,185,129,.22));border-color:rgba(245,197,66,.75);color:#fff}' +
    ' .lg-side-built .ic{width:40px;height:40px;flex:0 0 40px;border-radius:12px;background:rgba(15,23,42,.9);display:grid;place-items:center}' +
    ' .lg-side-built .ic img{width:38px;height:38px;border-radius:11px;object-fit:cover;display:block}' +
    '}' +
    '@media(min-width:1001px){.lg-burger-fixed{display:none!important}.lg-side-built{display:none!important}.lg-backdrop{display:none!important}}';
  document.head.appendChild(css);

  function init() {
    var side = document.querySelector('.side') || document.getElementById('side') ||
      document.querySelector('.lg-side');
    if (!side) {
      side = document.createElement('aside');
      side.className = 'lg-side-built';
      side.id = 'side';
      var here = location.pathname;
      var links = NAV.map(function (n) {
        var on = (here === n[0]) ? ' class="on"' : '';
        return '<a' + on + ' href="' + n[0] + '"><span class="ic"><img data-icon="' + n[1] + '" alt=""></span>' + n[2] + '</a>';
      }).join('');
      side.innerHTML = '<div class="brand"><div class="logo">L</div><div><b>Lagertha Gaming</b>' +
        '<span>Player Portal · USA 21+</span></div></div><nav class="nav">' + links + '</nav>';
      document.body.appendChild(side);
      if (window.LG_ICONS) {
        side.querySelectorAll('img[data-icon]').forEach(function (im) {
          var d = window.LG_ICONS[im.getAttribute('data-icon')];
          if (d) im.src = d;
        });
      }
    }

    var burger = document.getElementById('burger') || document.querySelector('.burger') ||
      document.querySelector('.lg-burger');
    if (!burger) {
      burger = document.createElement('button');
      burger.className = 'lg-burger-fixed';
      burger.id = 'burger';
      burger.type = 'button';
      burger.textContent = '☰ Menu';
      document.body.appendChild(burger);
    }
    burger.setAttribute('aria-label', 'Open menu');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-controls', side.id || 'side');

    var backdrop = document.createElement('div');
    backdrop.className = 'lg-backdrop';
    document.body.appendChild(backdrop);

    function setOpen(open) {
      side.classList.toggle('open', open);
      backdrop.classList.toggle('show', open);
      document.body.classList.toggle('lg-menu-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    function isOpen() { return side.classList.contains('open'); }

    /* Replace any inline onclick handler so one tap = one toggle. */
    burger.removeAttribute('onclick');
    burger.onclick = null;
    burger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(!isOpen());
    });
    backdrop.addEventListener('click', function () { setOpen(false); });
    side.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1000) setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
