/* ============================================================
   filters.js — look presets for the city view
   A handful of ready colour grades (cinema, vivid, golden hour,
   soft, classic) applied straight to the 3D view, with a small
   picker that shows a live preview of each look.
   ============================================================ */
(function () {
  var OC = window.OC;
  if (!OC || !OC.renderer) return;
  var cv = OC.renderer.domElement || document.querySelector('canvas');
  var KEY = 'owncity_look';

  // css: the grade on the canvas.  wash: a soft colour laid over the view.
  // vig: strength of the vignette that polish.js already draws.
  // Cinema is the default: a slightly darker, deeper grade so the city reads
  // as real daylight rather than a bright toy render.
  var LOOKS = [
    { id: 'cinema', n: 'Cinema', hint: 'Rich, deep, cinematic',
      css: 'saturate(1.10) contrast(1.13) brightness(0.97)', wash: 'rgba(36,64,88,.09)', vig: .30 },
    { id: 'natural', n: 'Natural', hint: 'True daylight colour',
      css: 'saturate(1.06) contrast(1.06) brightness(1.00)', wash: 'rgba(255,246,224,.04)', vig: .20 },
    { id: 'golden', n: 'Golden Hour', hint: 'Warm sunset light',
      css: 'sepia(.12) saturate(1.18) contrast(1.06) brightness(1.02) hue-rotate(-6deg)', wash: 'rgba(255,178,92,.13)', vig: .28 },
    { id: 'overcast', n: 'Overcast', hint: 'Soft, cool, low contrast',
      css: 'saturate(.92) contrast(.98) brightness(1.01) hue-rotate(-4deg)', wash: 'rgba(150,175,195,.10)', vig: .16 },
    { id: 'night', n: 'Night', hint: 'Deep blue after dark',
      css: 'saturate(1.14) contrast(1.10) brightness(.88) hue-rotate(-8deg)', wash: 'rgba(24,44,80,.16)', vig: .38 }
  ];

  var cur = LOOKS[0];

  // ---------- the two layers the grade is painted on ----------
  var wash = document.createElement('div');
  wash.id = 'look-wash';
  wash.style.cssText = 'position:fixed;inset:0;z-index:5;pointer-events:none;mix-blend-mode:soft-light;' +
    'transition:background .25s ease;';
  document.body.appendChild(wash);

  function vignette() { return document.getElementById('vignette'); }

  function paint(p) {
    if (cv) {
      cv.style.transition = 'filter .25s ease';
      cv.style.filter = p.css === 'none' ? 'none' : p.css;
    }
    wash.style.background = p.wash;
    var v = vignette();
    if (v) {
      v.style.transition = 'background .25s ease';
      v.style.background = 'radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 52%,rgba(8,16,22,' + p.vig + ') 100%)';
    }
  }

  // ---------- the picker ----------
  var css = document.createElement('style');
  css.textContent = [
    '#look-btn{position:fixed;top:58px;right:10px;z-index:31;display:inline-flex;align-items:center;justify-content:center;',
    'width:38px;height:38px;padding:0;border-radius:11px;background:rgba(12,28,34,.92);',
    'border:1.5px solid rgba(255,255,255,.14);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'color:#dff0f3;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;',
    'box-shadow:0 4px 14px rgba(0,0,0,.34);pointer-events:auto;-webkit-tap-highlight-color:transparent}',
    '#look-btn.open{background:#123038;border-color:#17a99a;color:#7fe6d8}',
    '#look-btn svg{width:17px;height:17px;flex:0 0 auto;opacity:.9}',
    '#look-sheet{position:fixed;left:10px;right:10px;bottom:12px;margin:0 auto;max-width:430px;z-index:70;',
    'display:none;background:rgba(10,24,30,.97);border:1.5px solid rgba(255,255,255,.14);border-radius:16px;',
    'padding:11px;box-shadow:0 18px 46px rgba(0,0,0,.5);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}',
    '#look-sheet.open{display:block}',
    '#look-sheet .look-head{display:flex;align-items:flex-start;gap:8px;margin-bottom:9px}',
    '#look-sheet .look-title{font-size:13px;font-weight:800;letter-spacing:-.2px;color:#e8f3f6}',
    '#look-sheet .look-sub{display:block;font-size:10.5px;font-weight:600;color:#9db4bd;margin-top:2px}',
    '#look-sheet .look-x{margin-left:auto;width:28px;height:28px;flex:0 0 auto;border-radius:9px;border:1.5px solid rgba(255,255,255,.16);',
    'background:rgba(255,255,255,.06);color:#e8f3f6;font-size:13px;font-weight:800;cursor:pointer;line-height:1}',
    '#look-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}',
    '.look-tile{border:1.5px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);border-radius:11px;padding:5px;cursor:pointer;',
    'display:flex;flex-direction:column;gap:5px;font-family:inherit;text-align:left;-webkit-tap-highlight-color:transparent}',
    '.look-tile.on{border-color:#17a99a;box-shadow:0 0 0 2px rgba(23,169,154,.24)}',
    '.look-thumb{display:block;height:44px;border-radius:8px;overflow:hidden;position:relative;',
    'background:linear-gradient(#7fa9c6 0%,#b6d2e2 54%,#6f9a55 54%,#48732f 100%)}',
    '.look-thumb i{position:absolute;bottom:44%;background:#cbbca2;border-radius:1px}',
    '.look-thumb i:nth-child(1){left:14%;width:20%;height:34%}',
    '.look-thumb i:nth-child(2){left:42%;width:16%;height:52%}',
    '.look-thumb i:nth-child(3){left:66%;width:22%;height:26%}',
    '.look-thumb i:nth-child(4){left:0;right:0;bottom:0;height:10%;background:rgba(40,64,28,.30);border-radius:0}',
    '.look-name{font-size:11px;font-weight:800;color:#e8f3f6;line-height:1.15;letter-spacing:-.1px}',
    '.look-hint{font-size:9.5px;font-weight:600;color:#9db4bd;line-height:1.25}',
    '@media (max-width:360px){.look-hint{display:none}}'
  ].join('\n');
  document.head.appendChild(css);

  // icon-only button: no look name is written on the screen
  var btn = document.createElement('button');
  btn.id = 'look-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Look and filters');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#17a99a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="9"/><path d="M12 3v6M20.5 8.2l-5.2 3M20.5 15.8l-5.2-3M12 21v-6M3.5 15.8l5.2-3M3.5 8.2l5.2 3"/></svg>';
  document.body.appendChild(btn);

  var sheet = document.createElement('div');
  sheet.id = 'look-sheet';
  sheet.innerHTML = '<div class="look-head"><div><b class="look-title">Look &amp; Filters</b>' +
    '<span class="look-sub">Pick the colour grade for your city</span></div>' +
    '<button class="look-x" id="look-close" type="button" aria-label="Close filters">&#10005;</button></div>' +
    '<div id="look-grid">' + LOOKS.map(function (p) {
      return '<button class="look-tile" type="button" data-look="' + p.id + '">' +
        '<span class="look-thumb" style="filter:' + (p.css === 'none' ? 'none' : p.css) + '">' +
        '<i></i><i></i><i></i><i></i></span>' +
        '<span class="look-name">' + p.n + '</span>' +
        '<span class="look-hint">' + p.hint + '</span></button>';
    }).join('') + '</div>';
  document.body.appendChild(sheet);

  function mark() {
    [].forEach.call(sheet.querySelectorAll('.look-tile'), function (t) {
      t.classList.toggle('on', t.getAttribute('data-look') === cur.id);
    });
  }

  function use(id, save) {
    var p = null;
    for (var i = 0; i < LOOKS.length; i++) if (LOOKS[i].id === id) p = LOOKS[i];
    if (!p) p = LOOKS[0];
    cur = p;
    paint(p);
    mark();
    if (save) { try { localStorage.setItem(KEY, p.id); } catch (e) {} }
    if (save && OC.toast) OC.toast(p.n + ' look applied');
  }

  function openSheet(on) {
    sheet.classList.toggle('open', on);
    btn.classList.toggle('open', on);
  }

  btn.onclick = function (e) {
    e.stopPropagation();
    openSheet(!sheet.classList.contains('open'));
  };
  document.getElementById('look-close').onclick = function () { openSheet(false); };
  sheet.addEventListener('click', function (e) {
    var t = e.target;
    while (t && t !== sheet && !t.getAttribute) t = t.parentNode;
    var id = t && t.getAttribute ? t.getAttribute('data-look') : null;
    if (id) use(id, true);
  });
  document.addEventListener('pointerdown', function (e) {
    if (!sheet.classList.contains('open')) return;
    if (sheet.contains(e.target) || btn.contains(e.target)) return;
    openSheet(false);
  });

  // restore the look the player picked last time
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  use(saved || 'cinema', false);

  // polish.js draws its vignette a moment after load; paint again so the
  // chosen look owns that layer
  setTimeout(function () { paint(cur); }, 400);
  setTimeout(function () { paint(cur); }, 1600);

  console.info('[filters] looks ready');
})();
