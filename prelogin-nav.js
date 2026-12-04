// ── Pre-login Mockup Nav ──
// Mockup-only bar listing every page a signed-out user can see (login, access-link states, welcome splash).
// Not part of the real app. Loaded by login.html, access-link.html and welcome-splash.html.
(function () {
  var PAGES = [
    { label: 'Sign in', href: 'login.html', match: /login\.html$/ },
    { label: 'Link: signing in (#661)', href: 'access-link.html?state=signing-in', match: /access-link\.html\?state=signing-in/ },
    { label: 'Link: switch user (#661)', href: 'access-link.html?state=switch', match: /access-link\.html\?state=switch/ },
    { label: 'Link: invalid or revoked (#661)', href: 'access-link.html?state=invalid', match: /access-link\.html\?state=invalid/ },
    { label: 'Link: can\'t open, offline (#661)', href: 'access-link.html?state=failed', match: /access-link\.html\?state=failed/ },
    { label: 'Welcome splash (#662)', href: 'welcome-splash.html', match: /welcome-splash\.html$/ }
  ];

  // ── Styles ──
  var css =
    '.prelogin-nav{position:fixed;top:0;left:0;right:0;z-index:30;direction:ltr;display:flex;flex-wrap:wrap;align-items:center;gap:6px;' +
    'padding:6px 12px;background:#0f172a;color:#cbd5e1;font:500 12px/1.4 Inter,system-ui,sans-serif;}' +
    '.prelogin-nav .pn-title{font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8;margin-right:6px;}' +
    '.prelogin-nav a{color:#e2e8f0;text-decoration:none;padding:4px 10px;border-radius:999px;border:1px solid #334155;}' +
    '.prelogin-nav a:hover{background:#1e293b;}' +
    '.prelogin-nav a.active{background:#f8fafc;color:#0f172a;border-color:#f8fafc;font-weight:700;}' +
    '.login-help,.mock-help{top:var(--pn-h,40px) !important;}' +
    'body{padding-top:calc(var(--pn-h,40px) + 56px) !important;}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ── Markup ──
  var here = location.pathname.split('/').pop() + location.search;
  var bar = document.createElement('nav');
  bar.className = 'prelogin-nav';
  bar.setAttribute('aria-label', 'Pre-login mockup pages');
  var html = '<span class="pn-title">Signed-out pages</span>';
  PAGES.forEach(function (p) {
    html += '<a href="' + p.href + '"' + (p.match.test(here) ? ' class="active" aria-current="page"' : '') + '>' + p.label + '</a>';
  });
  bar.innerHTML = html;

  function mount() {
    document.body.insertBefore(bar, document.body.firstChild);
    document.documentElement.style.setProperty('--pn-h', bar.offsetHeight + 'px');
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.addEventListener('resize', function () {
    document.documentElement.style.setProperty('--pn-h', bar.offsetHeight + 'px');
  });
})();
