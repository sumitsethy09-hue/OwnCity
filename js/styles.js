/* ============================================================
   styles.js — country-wise building style packs (bold edition)
   Every city used to be built from one palette + one roof logic, so
   Italy, India, Japan and Brazil all looked the same. This module adds
   real style packs: each one swaps the wall/roof palette, the roof
   logic (flat vs pitched), the glass, the window frames and adds the
   small architectural details that make a place recognisable —
   jali parapets and chajjas, timber frames, brick bays, azulejo bands.
   The pack is applied to the whole city and rebuilt live.

   v19: every pack now also carries an ACCENT colour (doors, awnings,
   plinths, cornice bands, pergolas) so buildings read as designed
   facades instead of one flat wall colour. Palettes are bolder and
   there are three new packs: Marigold Bazaar, Sahara Grand, Neon Noir.
   ============================================================ */
(function () {
  var OC = window.OC;
  if (!OC || !OC.B || !OC.THEMES) return;
  var B = OC.B, THEMES = OC.THEMES, lin = OC.lin;

  function shade(c, k) {
    var r = Math.min(255, Math.round(((c >> 16) & 255) * k));
    var g = Math.min(255, Math.round(((c >> 8) & 255) * k));
    var b = Math.min(255, Math.round((c & 255) * k));
    return (r << 16) | (g << 8) | b;
  }

  /* ---------- the packs ------------------------------------------
     wall / roof : palettes the builders already read through `th`
     flat        : true  -> flat roofs with parapets + rooftop tanks
                   false -> pitched roofs with eaves and chimneys
     glass/frame : recolour of every window pane and window frame
     accent/door : the bold second colour of the facade
     deco        : the regional detail pass (see decorate())
  ---------------------------------------------------------------- */
  var PACKS = {
    classic: {
      name: 'Classic Europe', hint: 'Terracotta roofs, ochre walls, teal shutters',
      wall: [0xf7e3bc, 0xf0cd93, 0xe4b369, 0xfbeed6, 0xdb9c58, 0xf4c98a, 0xe9b87a, 0xf8d9a6],
      roof: [0xd6521f, 0xc4451b, 0xb03a16, 0xe4692b, 0x98330f],
      flat: false, grass: 0x86a94e, conf: .25,
      tree: [0x86b93f, 0x9acb4a, 0x6fa336, 0xa8d654, 0x5f9433, 0xc8d85c, 0xf0a63c, 0xf07f8f],
      con: [0x2f7a44, 0x3a8a4e],
      glass: 0x8cc8e6, frame: 0xfcf7ec, accent: 0x0e7c6b, door: 0x8a3b1e,
      deco: { sign: 0x8a3b1e, awning: 0x0e7c6b }
    },
    indian: {
      name: 'India', hint: 'Marigold walls, flat roofs, chajja',
      wall: [0xf7c948, 0xf79e5e, 0xe8647a, 0x7ec8a9, 0xf3e3c3, 0xe9a8c0, 0xffd98a, 0xf2b33d],
      roof: [0xb9b2a2, 0xa8a294, 0xc2bbab, 0x9c9689],
      flat: true, grass: 0xb0a25e, conf: .06,
      tree: [0x6f8f3a, 0x7f9f44, 0x8fae4e, 0x5f7f33, 0xc08a3a, 0xd9a04a],
      con: [0x4a7038, 0x568040],
      glass: 0x9fc4d8, frame: 0xfbf1dc, accent: 0xe02f6b, door: 0x1f6f8b,
      deco: { sign: 0xe02f6b, jali: 0xfbf1dc, tank: 1, awning: 0xe02f6b, tileBand: 0xe02f6b }
    },
    british: {
      name: 'Britain', hint: 'Red brick, slate roofs, racing-green doors',
      wall: [0xb65a3c, 0xa54e35, 0xc46a48, 0x8f4530, 0xd3b491, 0xbe9678, 0xb2735a],
      roof: [0x3f4550, 0x4c535e, 0x343a44, 0x59616c],
      flat: false, grass: 0x6f9450, conf: .35,
      tree: [0x5f9440, 0x6fae45, 0x7fbf4f, 0x4f8a3a, 0x8fae58],
      con: [0x2f6a45, 0x3a7a4a],
      glass: 0xafd3e6, frame: 0xfbf8f0, accent: 0x14483a, door: 0x0e3a2e,
      deco: { sign: 0x14483a, bay: 1, tileBand: 0xd8d2c4 }
    },
    japanese: {
      name: 'Japan', hint: 'Dark tile eaves, warm timber, vermilion',
      wall: [0xfaf3e4, 0xefe4ce, 0xe2d5bc, 0xf2e9d6, 0xd6c7a9],
      roof: [0x2f353c, 0x262b31, 0x3a414a, 0x1f242a],
      flat: false, grass: 0x5f8f4a, conf: .45,
      tree: [0x3f7a45, 0x4f8a4f, 0x5f9a55, 0x356b3a, 0xd98f8f, 0xe8b0b0],
      con: [0x2f5f3a, 0x3a6f45],
      glass: 0x93b7c9, frame: 0x3e2c22, accent: 0xc8352b, door: 0x2a1d16,
      deco: { timber: 0x4a3527, sign: 0xc8352b, awning: 0xc8352b }
    },
    brazil: {
      name: 'Brazil', hint: 'Bright stucco, azulejo bands',
      wall: [0xffd23f, 0x6fd3b0, 0xff7a5c, 0xfff0d0, 0x7fc4f0, 0xf06292, 0xffa23f],
      roof: [0xc0b8a8, 0xada595, 0xd2cabb],
      flat: true, grass: 0x6f9f45, conf: .1,
      tree: [0x4f9a3a, 0x62b045, 0x78c452, 0x58a03e, 0xe88f8f],
      con: [0x3a7a45, 0x428850],
      glass: 0xa6d6ee, frame: 0xfffbf0, accent: 0x1f7a9c, door: 0x0f5c7a,
      deco: { tileBand: 0x1f6fa8, tank: 1, awning: 0xe23b4e, sign: 0x1f6fa8 }
    },
    metropolis: {
      name: 'Metropolis', hint: 'Concrete, steel glass, signal orange',
      wall: [0xdde3e8, 0xc7ced4, 0xb4bcc3, 0xebeff2, 0xa9b3bb],
      roof: [0x5f666d, 0x6e757c, 0x525960],
      flat: true, grass: 0x7a9a5e, conf: .15,
      tree: [0x6f9a4f, 0x7fae58, 0x8fbe62, 0x5f8a45],
      con: [0x3f7a55, 0x4a8a60],
      glass: 0x4fa8e0, frame: 0x8a939b, accent: 0xff6b35, door: 0x22303c,
      deco: { sign: 0x22303c, awning: 0xff6b35, tank: 1 }
    },
    nordic: {
      name: 'Nordic', hint: 'Pale plaster, oxblood roofs, ice blue',
      wall: [0xfaeedc, 0xf0dfc4, 0xe3cfaf, 0xfff6e6, 0xd6be9a],
      roof: [0x5a2e28, 0x4a2622, 0x6b3a30],
      flat: false, grass: 0x8aa27a, conf: .6,
      tree: [0x8fb06a, 0x9fc074, 0xc09a58, 0x7fa060],
      con: [0x3f7058, 0x4d8068],
      glass: 0xb6d8ec, frame: 0xfffdf6, accent: 0x1f6e8c, door: 0x14435a,
      deco: { sign: 0x1f6e8c, awning: 0x1f6e8c }
    },
    marigold: {
      name: 'Marigold Bazaar', hint: 'Festive magenta, marigold and teal',
      wall: [0xff9f1c, 0xff4d6d, 0x2ec4b6, 0xffd166, 0xfff3e0, 0xe85d75, 0x39b5a6, 0xffb627],
      roof: [0xc0392b, 0xe05a2b, 0x8e2a4a, 0xd94f3d],
      flat: true, grass: 0x8fae4e, conf: .08,
      tree: [0x4f9a3a, 0x62b045, 0x78c452, 0xff8f4f, 0xffb03a, 0xf06a8a],
      con: [0x2f7a55, 0x3a8a60],
      glass: 0xa8e6f0, frame: 0xfff6e8, accent: 0xff2e63, door: 0x146b6b,
      deco: { sign: 0x146b6b, jali: 0xfff3e0, tank: 1, awning: 0xff2e63, tileBand: 0xff2e63 }
    },
    sahara: {
      name: 'Sahara Grand', hint: 'Sandstone, indigo doors, terracotta domes',
      wall: [0xe9c89b, 0xf2d9ae, 0xd9ae79, 0xf7e7c9, 0xcda06a, 0xe3be8c],
      roof: [0xc97b45, 0xb96b3a, 0xd98e52],
      flat: true, grass: 0xa8a05c, conf: .05,
      tree: [0x9db04c, 0x80a042, 0xaab858, 0xc0b25a, 0xd9a04a],
      con: [0x5a8040, 0x6a9048],
      glass: 0x9cc4d8, frame: 0xfff8ec, accent: 0x1e3a8a, door: 0x1e3a8a,
      deco: { sign: 0x1e3a8a, awning: 0x1e3a8a, tileBand: 0x1e3a8a, jali: 0xfff8ec, tank: 1 }
    },
    neonoir: {
      name: 'Neon Noir', hint: 'Charcoal towers, cyan glass, magenta light',
      wall: [0x2b2f3a, 0x363b48, 0x22252e, 0x3f4553, 0x2e3340],
      roof: [0x1b1e26, 0x24272f, 0x15171c],
      flat: true, grass: 0x3f6b4a, conf: .2,
      tree: [0x2f6b45, 0x3a7a50, 0x255a3a, 0xff4fa0, 0x27d3f5],
      con: [0x245a3c, 0x2f6b45],
      glass: 0x27d3f5, frame: 0xf2c14e, accent: 0xff2fa0, door: 0x141720,
      deco: { sign: 0xff2fa0, awning: 0x27d3f5, tank: 1, tileBand: 0xf2c14e }
    }
  };

  var ORDER = ['classic', 'indian', 'british', 'japanese', 'brazil', 'metropolis',
    'nordic', 'marigold', 'sahara', 'neonoir'];
  var KEY = 'owncity_style_v1';

  var cur = 'classic';
  try { var st = localStorage.getItem(KEY); if (st && PACKS[st]) cur = st; } catch (e) {}
  window.__STYLE_ID = cur;

  // make every pack a valid THEMES entry, so themeName() can return it
  for (var k in PACKS) THEMES[k] = PACKS[k];

  /* ---------- palette re-colour -----------------------------------
     The builders hard-code their cream window frames and blue glass.
     Both live in their own buffers, so a style can repaint them without
     touching a single line of the building geometry.
  ---------------------------------------------------------------- */
  var CREAMS = [0xf6f2e6, 0xf7f3e8, 0xf4ecd8, 0xf7f7f2, 0xf3efe4, 0xfaf6ec, 0xf2efe6];
  var creamLin = CREAMS.map(function (c) { return lin(c); });

  function repaint(mb, p0, g0, p) {
    var i, n;
    var fr = lin(p.frame);
    // body buffer: swap the near-white frame colour for the style's frame
    for (i = p0 * 3, n = mb.c.length; i < n; i += 3) {
      var r = mb.c[i], g = mb.c[i + 1], b = mb.c[i + 2];
      for (var j = 0; j < creamLin.length; j++) {
        var t = creamLin[j];
        if (Math.abs(r - t.r) < 0.012 && Math.abs(g - t.g) < 0.012 && Math.abs(b - t.b) < 0.012) {
          mb.c[i] = fr.r; mb.c[i + 1] = fr.g; mb.c[i + 2] = fr.b; break;
        }
      }
    }
    // glass buffer: one tint for the whole pack
    var gl = lin(p.glass);
    for (i = g0 * 3, n = mb.gc.length; i < n; i += 3) {
      mb.gc[i] = gl.r; mb.gc[i + 1] = gl.g; mb.gc[i + 2] = gl.b;
    }
  }

  /* ---------- regional detail pass --------------------------------
     Runs after a builder, on the primitives it just wrote, so it never
     has to know the building's own measurements.
  ---------------------------------------------------------------- */
  var DECOR = { house: 1, villa: 1, apartment: 1, office: 1, bank: 1, hotel: 1, shop: 1,
    penthouse: 1, hotel: 1, market: 1, arcade: 1,
    police: 1, school: 1, hospital: 1, godown: 1, factory: 1, party: 1, event: 1, court: 1 };

  function bboxUp(mb, p0) {
    var p = mb.p, n = p.length;
    if (n <= p0) return null;
    var mnx = 1e9, mxx = -1e9, mny = 1e9, mxy = -1e9, mnz = 1e9, mxz = -1e9, i, y;
    for (i = p0; i < n; i += 3) { y = p[i + 1]; if (y < mny) mny = y; if (y > mxy) mxy = y; }
    if (!(mxy > mny)) return null;
    var cut = mny + (mxy - mny) * 0.34;      // skip plinths, steps and garden walls
    for (i = p0; i < n; i += 3) {
      if (p[i + 1] < cut) continue;
      var x = p[i], z = p[i + 2];
      if (x < mnx) mnx = x; if (x > mxx) mxx = x;
      if (z < mnz) mnz = z; if (z > mxz) mxz = z;
    }
    if (mnx > mxx) return null;
    return { w: mxx - mnx, d: mxz - mnz, cx: (mnx + mxx) / 2, cz: (mnz + mxz) / 2, top: mxy, base: mny };
  }

  function decorate(mb, kind, p0, p) {
    var D = p.deco;
    if (!D || !DECOR[kind]) return;
    var bb = bboxUp(mb, p0);
    if (!bb || bb.w < 1.1 || bb.d < 1.1) return;
    var w = bb.w, d = bb.d, cx = bb.cx, cz = bb.cz, base = bb.base, top = bb.top;
    var H = top - base;
    if (H < 0.9) return;
    var fz = cz + d / 2, hw = w / 2, i, n;

    // v22: the bbox top is the roof ridge, not the wall. Find the eave —
    // the highest level still at (nearly) the full footprint — so the
    // accent band sits on the wall instead of floating above the roof.
    var eave = base, ehd = d / 2;
    for (i = p0; i < mb.p.length; i += 3) {
      if (mb.p[i + 1] <= eave) continue;
      if (Math.abs(mb.p[i] - cx) >= hw * 0.9 && Math.abs(mb.p[i + 2] - cz) >= ehd * 0.9) eave = mb.p[i + 1];
    }

    // plinth / azulejo band round the base
    if (D.tileBand) {
      mb.add('box', cx, base + 0.13, fz - 0.02, w + 0.02, 0.15, 0.05, D.tileBand, { noEdge: true });
      mb.add('box', cx - hw + 0.03, base + 0.13, cz, 0.05, 0.15, d + 0.02, D.tileBand, { noEdge: true });
      mb.add('box', cx + hw - 0.03, base + 0.13, cz, 0.05, 0.15, d + 0.02, D.tileBand, { noEdge: true });
    }

    // timber frame (Japan): vertical posts + one rail on the street face
    if (D.timber) {
      n = Math.max(2, Math.round(w / 0.55));
      for (i = 0; i <= n; i++) {
        var px = cx - hw + (i * w / n);
        mb.add('box', px, base + 0.04, fz - 0.015, 0.07, H * 0.80, 0.04, D.timber, { noEdge: true });
      }
      mb.add('box', cx, base + H * 0.44, fz - 0.015, w, 0.07, 0.05, D.timber, { noEdge: true });
    }

    // shop sign board
    if (D.sign) {
      var sw = Math.min(1.05, w * 0.52);
      mb.add('box', cx, base + H * 0.40, fz + 0.02, sw, 0.20, 0.04, D.sign, { noEdge: true });
      mb.add('box', cx, base + H * 0.40, fz + 0.045, sw * 0.9, 0.12, 0.02, shade(D.sign, 1.6), { glass: true });
    }

    // shop awning over the ground floor
    if (D.awning && (kind === 'apartment' || kind === 'office' || kind === 'shop' || kind === 'bank' || kind === 'party' || kind === 'hotel' || kind === 'arcade')) {
      mb.add('box', cx, base + H * 0.31, fz + 0.17, w * 0.60, 0.05, 0.34, D.awning, { noEdge: true });
      for (i = 0; i < 4; i++)
        mb.add('box', cx - w * 0.22 + i * w * 0.15, base + H * 0.31, fz + 0.17, w * 0.075, 0.053, 0.35, shade(D.awning, 0.68), { noEdge: true });
    }

    // jali (perforated) parapet on flat roofs
    if (D.jali && p.flat) {
      n = Math.max(4, Math.round(w / 0.22));
      for (i = 0; i < n; i++) {
        var jx = cx - hw + (i + 0.5) * (w / n);
        mb.add('box', jx, top - 0.17, fz - 0.07, (w / n) * 0.45, 0.17, 0.06, D.jali, { noEdge: true });
      }
    }

    // rooftop water tank
    if (D.tank && p.flat && H > 1.5) {
      mb.add('cyl', cx - w * 0.22, top - 0.01, cz - d * 0.18, 0.15, 0.26, 0.15, 0x2f6f8f);
      mb.add('cyl', cx - w * 0.22, top + 0.25, cz - d * 0.18, 0.16, 0.03, 0.16, 0x255a74, { noEdge: true });
    }

    // v19: a painted band at the top of the wall, so the silhouette reads
    // v22: measured from the eave, so it stays on the wall on gabled roofs
    if (p.accent && H > 1.2 && eave - 0.30 > base + 0.15) {
      mb.add('box', cx, eave - 0.30, fz - 0.012, w + 0.03, 0.075, 0.04, p.accent, { noEdge: true });
    }
  }

  /* ---------- wrap every builder ---------------------------------- */
  Object.keys(B).forEach(function (kind) {
    var orig = B[kind];
    if (typeof orig !== 'function') return;
    B[kind] = function (mb, r, th, o) {
      var p = PACKS[window.__STYLE_ID] || PACKS.classic;
      var p0 = mb.p.length, g0 = mb.gc.length;
      o = o || {};
      orig(mb, r, th, o);
      try { repaint(mb, p0, g0, p); } catch (e) {}
      try { decorate(mb, kind, p0, p); } catch (e) {}
    };
  });

  /* ---------- apply + rebuild ------------------------------------ */
  // Mark every loaded chunk for a rebuild instead of rebuilding them all at
  // once: the game already rebuilds dirty chunks a few per frame, nearest
  // first, so the new style fades in around the camera instead of freezing.
  function rebuildAll() {
    if (!OC.chunks) return 0;
    var n = 0;
    OC.chunks.forEach(function (ch) {
      for (var i = 0; i < ch.cells.length; i++) { var c = ch.cells[i]; if (c.b) c.b.mb = null; }
      ch.dirty = true; n++;
    });
    return n;
  }

  function applyStyle(id, quiet) {
    if (!PACKS[id]) return;
    window.__STYLE_ID = id; cur = id;
    try { localStorage.setItem(KEY, id); } catch (e) {}
    var n = rebuildAll();
    if (!quiet) OC.toast(PACKS[id].name + ' style applied · ' + n + ' blocks rebuilt');
    badge();
  }
  window.__style = applyStyle;
  window.__styleList = ORDER.slice();

  /* ---------- picker UI ------------------------------------------ */
  function badge() {
    var b = document.getElementById('style-badge');
    if (b) b.textContent = PACKS[cur].name;
  }

  (function ui() {
    var menu = document.getElementById('three-dots-menu');
    if (!menu) return;

    var css = document.createElement('style');
    css.textContent = [
      '#style-sheet{position:fixed;left:14px;right:14px;bottom:16px;margin:0 auto;max-width:470px;z-index:80;',
      'display:none;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:18px;',
      'padding:14px;box-shadow:0 6px 20px rgba(17,24,39,.07);',
      'backdrop-filter:saturate(1.4) blur(18px);-webkit-backdrop-filter:saturate(1.4) blur(18px)}',
      '#style-sheet.open{display:block}',
      '#style-sheet .st-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:12px}',
      '#style-sheet .st-title{font-size:13.5px;font-weight:700;letter-spacing:-.015em;color:#111827}',
      '#style-sheet .st-sub{display:block;font-size:11px;font-weight:500;color:#6B7280;margin-top:3px}',
      '#style-sheet .st-x{margin-left:auto;width:28px;height:28px;flex:0 0 auto;border-radius:8px;',
      'border:1px solid #E5E7EB;background:#fff;color:#6B7280;',
      'font-size:13px;font-weight:600;cursor:pointer;line-height:1}',
      '#style-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:52vh;overflow-y:auto}',
      '.st-tile{border:1px solid #E5E7EB;background:#fff;border-radius:12px;',
      'padding:9px;cursor:pointer;display:flex;flex-direction:column;gap:7px;font-family:inherit;text-align:left;',
      'color:#111827;-webkit-tap-highlight-color:transparent;transition:border-color .12s ease,background .12s ease}',
      '.st-tile:hover{background:#F7F8F7;border-color:#D1D5DB}',
      '.st-tile.on{border-color:#10B981;box-shadow:0 0 0 2px rgba(16,185,129,.10);background:rgba(16,185,129,.06)}',
      '.st-sw{display:flex;gap:3px}',
      '.st-sw i{display:block;width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1px #E5E7EB}',
      '.st-nm{font-size:11.5px;font-weight:700;letter-spacing:-.01em}',
      '.st-hint{font-size:10px;font-weight:500;color:#6B7280;line-height:1.3}'
    ].join('');
    document.head.appendChild(css);

    var btn = document.createElement('button');
    btn.className = 'dd-item'; btn.id = 'menu-style'; btn.type = 'button';
    btn.innerHTML = '<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M3 21h18M5 21V8l5-4 5 4v13M15 21V11h4v10M8 11h1M8 15h1M11 11h1M11 15h1"/></svg>' +
      '<span>City Style</span></span><span class="dd-tag" id="style-badge">' + PACKS[cur].name + '</span>';
    var lbl = document.createElement('div');
    lbl.className = 'dd-label'; lbl.textContent = 'Look';
    menu.appendChild(lbl);
    menu.appendChild(btn);

    var sheet = document.createElement('div');
    sheet.id = 'style-sheet';
    var grid = '<div id="style-grid">';
    ORDER.forEach(function (id) {
      var p = PACKS[id];
      var sw = p.wall.slice(0, 3).concat(p.roof.slice(0, 1), [p.accent]).map(function (c) {
        return '<i style="background:#' + ('000000' + c.toString(16)).slice(-6) + '"></i>';
      }).join('');
      grid += '<button class="st-tile' + (id === cur ? ' on' : '') + '" data-style="' + id + '">' +
        '<span class="st-sw">' + sw + '</span>' +
        '<span class="st-nm">' + p.name + '</span>' +
        '<span class="st-hint">' + p.hint + '</span></button>';
    });
    grid += '</div>';
    sheet.innerHTML = '<div class="st-head"><div><div class="st-title">City Style</div>' +
      '<span class="st-sub">Building set for the whole city — 10 packs, one tap</span></div>' +
      '<button class="st-x" type="button">&#10005;</button></div>' + grid;
    document.body.appendChild(sheet);

    function close() { sheet.classList.remove('open'); btn.classList.remove('open'); }
    sheet.querySelector('.st-x').onclick = close;
    sheet.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('.st-tile') : null;
      if (!t) return;
      var id = t.getAttribute('data-style');
      sheet.querySelectorAll('.st-tile').forEach(function (x) { x.classList.toggle('on', x === t); });
      applyStyle(id);
    });
    btn.onclick = function (ev) {
      ev.stopPropagation();
      var open = sheet.classList.toggle('open');
      btn.classList.toggle('open', open);
      if (open) {
        var m = document.getElementById('three-dots-menu');
        if (m) m.classList.remove('open');
      }
    };
  })();

  /* ---------- one building at a time ---------------------------
     The city has a default style, but a single plot can be built in
     another country's style: tap a building with the Inspect tool and
     pick from the sheet. The choice is stored on the building and
     survives save/load.
  ---------------------------------------------------------------- */
  var CH = 16;

  function chunkOf(gx, gz) {
    var cx = Math.floor(gx / CH), cz = Math.floor(gz / CH), hit = null;
    if (!OC.chunks) return null;
    OC.chunks.forEach(function (ch) { if (ch.cx === cx && ch.cz === cz) hit = ch; });
    return hit;
  }

  var bsheet = document.createElement('div');
  bsheet.id = 'bstyle-sheet';
  bsheet.innerHTML = '<div class="st-head"><div><div class="st-title" id="bs-title">This building</div>' +
    '<span class="st-sub" id="bs-sub">Pick the style for this plot only</span></div>' +
    '<button class="st-x" type="button">&#10005;</button></div><div id="bs-grid"></div>';
  document.body.appendChild(bsheet);

  var bcss = document.createElement('style');
  bcss.textContent = [
    '#bstyle-sheet{position:fixed;left:14px;right:14px;bottom:100px;margin:0 auto;max-width:470px;z-index:82;',
    'display:none;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:18px;',
    'padding:14px;box-shadow:0 6px 20px rgba(17,24,39,.07);',
    'backdrop-filter:saturate(1.4) blur(18px);-webkit-backdrop-filter:saturate(1.4) blur(18px)}',
    '#bstyle-sheet.open{display:block}',
    '#bs-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;max-height:44vh;overflow-y:auto}'
  ].join('');
  document.head.appendChild(bcss);

  var curCell = null;
  bsheet.querySelector('.st-x').onclick = function () { bsheet.classList.remove('open'); };

  function renderBuilding() {
    var grid = bsheet.querySelector('#bs-grid');
    var b = curCell && curCell.b;
    if (!b) return;
    var active = b.style || '';
    var html = '<button class="st-tile' + (active === '' ? ' on' : '') + '" data-bstyle="">' +
      '<span class="st-nm">City default</span><span class="st-hint">' + PACKS[cur].name + '</span></button>';
    ORDER.forEach(function (id) {
      var p = PACKS[id];
      var sw = p.wall.slice(0, 2).concat(p.roof.slice(0, 1), [p.accent]).map(function (c) {
        return '<i style="background:#' + ('000000' + c.toString(16)).slice(-6) + '"></i>';
      }).join('');
      html += '<button class="st-tile' + (active === id ? ' on' : '') + '" data-bstyle="' + id + '">' +
        '<span class="st-sw">' + sw + '</span><span class="st-nm">' + p.name + '</span>' +
        '<span class="st-hint">' + p.hint + '</span></button>';
    });
    grid.innerHTML = html;
    var label = (window.LABEL && window.LABEL[b.kind]) || b.kind;
    bsheet.querySelector('#bs-title').textContent = label + ' · ' + (active ? PACKS[active].name : 'city default');
    bsheet.querySelector('#bs-sub').textContent = 'Pick the style for this plot only';
  }

  bsheet.addEventListener('click', function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-bstyle]') : null;
    if (!t || !curCell || !curCell.b) return;
    var id = t.getAttribute('data-bstyle');
    curCell.b.style = id || null;
    curCell.b.mb = null;
    var ch = chunkOf(curCell.gx, curCell.gz);
    if (ch) ch.dirty = true;
    renderBuilding();
    OC.toast(id ? PACKS[id].name + ' style on this building' : 'This building follows the city style');
  });

  window.__inspectHook = function (c) {
    if (!c || !c.b) { bsheet.classList.remove('open'); return; }
    curCell = c;
    renderBuilding();
    bsheet.classList.add('open');
  };
  window.__bstyle = function (gx, gz, id) {
    var c = OC.cell(gx, gz); if (!c || !c.b) return false;
    c.b.style = id || null; c.b.mb = null;
    var ch = chunkOf(gx, gz); if (ch) ch.dirty = true;
    return true;
  };

  console.info('[styles] ' + ORDER.length + ' building style packs ready · active: ' + cur);
})();
