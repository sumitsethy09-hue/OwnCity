/* ============================================================
   filters.js — look presets for the city view
   The same colour grading a photo app gives you: a handful of
   ready looks (realistic, vivid, golden hour, cinema, soft, classic)
   that are applied straight to the 3D view, with a small picker that
   shows a live preview of each look.
   ============================================================ */
(function () {
  var OC = window.OC;
  if (!OC || !OC.renderer) return;
  var cv = OC.renderer.domElement || document.querySelector('canvas');
  var KEY = 'owncity_look';

  // css: the grade on the canvas.  wash: a soft colour laid over the view.
  // vig: strength of the vignette that polish.js already draws.
  var LOOKS = [
    { id: 'realistic', n: 'Realistic', hint: 'Clean, true colour',
      css: 'saturate(1.14) contrast(1.07) brightness(1.02)', wash: 'rgba(255,240,214,.05)', vig: .20 },
    { id: 'vivid', n: 'Vivid', hint: 'Punchy greens and blues',
      css: 'saturate(1.38) contrast(1.12) brightness(1.03)', wash: 'rgba(120,200,255,.06)', vig: .17 },
    { id: 'golden', n: 'Golden Hour', hint: 'Warm evening light',
      css: 'sepia(.16) saturate(1.26) contrast(1.05) brightness(1.05) hue-rotate(-8deg)', wash: 'rgba(255,186,92,.13)', vig: .26 },
    { id: 'cinema', n: 'Cinema', hint: 'Deep contrast, cool shadows',
      css: 'saturate(.94) contrast(1.18) brightness(.97) hue-rotate(-4deg)', wash: 'rgba(60,110,150,.10)', vig: .34 },
    { id: 'soft', n: 'Soft Morning', hint: 'Light, airy, low contrast',
      css: 'saturate(1.06) contrast(.94) brightness(1.09)', wash: 'rgba(255,255,255,.07)', vig: .13 },
    { id: 'classic', n: 'Classic', hint: 'The plain look, no grade',
      css: 'none', wash: 'transparent', vig: .20 }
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
      v.style.background = 'radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 52%,rgba(12,20,28,' + p.vig + ') 100%)';
    }
  }

  // ---------- the picker ----------
  var css = document.createElement('style');
  css.textContent = [
    '#look-btn{position:fixed;top:58px;right:10px;z-index:31;display:inline-flex;align-items:center;gap:7px;',
    'height:38px;padding:0 12px 0 10px;border-radius:11px;background:rgba(245,242,235,.92);',
    'border:1.5px solid rgba(45,52,54,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'color:#1e242b;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;',
    'box-shadow:0 4px 14px rgba(0,0,0,.16);pointer-events:auto;-webkit-tap-highlight-color:transparent}',
    '#look-btn.open{background:#fff;border-color:#0f766e;color:#0b4f4a}',
    '#look-btn svg{width:16px;height:16px;flex:0 0 auto;opacity:.8}',
    '#look-btn .look-name{max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#look-sheet{position:fixed;left:10px;right:10px;bottom:12px;margin:0 auto;max-width:430px;z-index:70;',
    'display:none;background:rgba(245,242,235,.97);border:1.5px solid rgba(45,52,54,.18);border-radius:16px;',
    'padding:11px;box-shadow:0 18px 46px rgba(0,0,0,.34);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}',
    '#look-sheet.open{display:block}',
    '#look-sheet .look-head{display:flex;align-items:flex-start;gap:8px;margin-bottom:9px}',
    '#look-sheet .look-title{font-size:13px;font-weight:800;letter-spacing:-.2px;color:#1e242b}',
    '#look-sheet .look-sub{display:block;font-size:10.5px;font-weight:600;color:#57606a;margin-top:2px}',
    '#look-sheet .look-x{margin-left:auto;width:28px;height:28px;flex:0 0 auto;border-radius:9px;border:1.5px solid rgba(45,52,54,.16);',
    'background:#fff;color:#1e242b;font-size:13px;font-weight:800;cursor:pointer;line-height:1}',
    '#look-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}',
    '.look-tile{border:1.5px solid rgba(45,52,54,.14);background:#fff;border-radius:11px;padding:5px;cursor:pointer;',
    'display:flex;flex-direction:column;gap:5px;font-family:inherit;text-align:left;-webkit-tap-highlight-color:transparent}',
    '.look-tile.on{border-color:#0f766e;box-shadow:0 0 0 2px rgba(15,118,110,.16)}',
    '.look-thumb{display:block;height:44px;border-radius:8px;overflow:hidden;position:relative;',
    'background:linear-gradient(#a9d3ef 0%,#cfe6f5 54%,#8fbf6a 54%,#5f9444 100%)}',
    '.look-thumb i{position:absolute;bottom:44%;background:#e6d7bd;border-radius:1px}',
    '.look-thumb i:nth-child(1){left:14%;width:20%;height:34%}',
    '.look-thumb i:nth-child(2){left:42%;width:16%;height:52%}',
    '.look-thumb i:nth-child(3){left:66%;width:22%;height:26%}',
    '.look-thumb i:nth-child(4){left:0;right:0;bottom:0;height:10%;background:rgba(60,90,40,.25);border-radius:0}',
    '.look-name{font-size:11px;font-weight:800;color:#1e242b;line-height:1.15;letter-spacing:-.1px}',
    '.look-hint{font-size:9.5px;font-weight:600;color:#57606a;line-height:1.25}',
    '@media (max-width:360px){#look-btn{padding:0 9px;font-size:11px}.look-hint{display:none}}'
  ].join('\n');
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'look-btn';
  btn.type = 'button';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="9"/><path d="M12 3v6M20.5 8.2l-5.2 3M20.5 15.8l-5.2-3M12 21v-6M3.5 15.8l5.2-3M3.5 8.2l5.2 3"/></svg>' +
    '<span class="look-name" id="look-btn-name">Realistic</span>';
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

  var btnName = document.getElementById('look-btn-name');

  function mark() {
    [].forEach.call(sheet.querySelectorAll('.look-tile'), function (t) {
      t.classList.toggle('on', t.getAttribute('data-look') === cur.id);
    });
    if (btnName) btnName.textContent = cur.n;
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
  use(saved || 'realistic', false);

  // polish.js draws its vignette a moment after load; paint again so the
  // chosen look owns that layer
  setTimeout(function () { paint(cur); }, 400);
  setTimeout(function () { paint(cur); }, 1600);

  console.info('[filters] looks ready');
})();
