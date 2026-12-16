/* ============================================================
   zone.js — SimCity-style growth layer
   Adds the three things a SimCity HUD always has:
     • RCI demand meter  (Residential / Commercial / Industrial)
     • approval rating   (how happy the city is)
     • automatic growth  — the city keeps building itself on empty
       plots beside roads, in the mix the demand meter asks for.
   Purely additive: it only uses window.OC (cell / apply / where /
   getCash / toast), so the simulation code stays untouched.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const T = OC.T || 3;

  // ---------- what can grow, and what it costs ----------
  const RES = ['house', 'house', 'villa', 'apartment'];
  const COM = ['business', 'office', 'office', 'mall'];
  const IND = ['factory', 'godown'];
  const CIVIC = ['park', 'school', 'hospital', 'police', 'playground', 'library'];
  const COST = { house: 800, villa: 1800, apartment: 3200, business: 4500, office: 4500, mall: 6000,
                 factory: 3500, godown: 4200, park: 400, school: 3800, hospital: 7000,
                 police: 6500, playground: 500, library: 3000 };

  const KEY = 'owncity_growth';
  let on = true, speed = 1, timer = 0, lastAt = 0;
  try { const s = localStorage.getItem(KEY); if (s === '0') on = false; } catch (e) {}

  // ---------- counting ----------
  function counts() {
    const c = { R: 0, C: 0, I: 0, civic: 0, roads: 0, empty: 0 };
    const w = OC.where();
    const cx = Math.floor(w.tx / T), cz = Math.floor(w.tz / T);
    for (let i = -16; i <= 16; i++) {
      for (let j = -16; j <= 16; j++) {
        const cell = OC.cell(cx + i, cz + j);
        if (!cell) continue;
        const b = cell.b;
        if (cell.t === 1 || cell.t === 5) c.roads++;
        if (!b) { if (cell.t === 0) c.empty++; continue; }
        const k = b.kind;
        if (k === 'house' || k === 'villa' || k === 'apartment' || k === 'hblock') c.R++;
        else if (k === 'office' || k === 'business' || k === 'mall' || k === 'bank' ||
                 k === 'cinema' || k === 'carshowroom' || k === 'bikeshowroom') c.C++;
        else if (k === 'factory' || k === 'godown' || k === 'cement' || k === 'silo') c.I++;
        else if (CIVIC.indexOf(k) >= 0 || k === 'court' || k === 'museum' || k === 'stadium') c.civic++;
      }
    }
    return c;
  }

  // ---------- demand: target mix minus what is already built ----------
  function demand(c) {
    const total = Math.max(1, c.R + c.C + c.I);
    const dR = 0.60 - c.R / total;
    const dC = 0.25 - c.C / total;
    const dI = 0.15 - c.I / total;
    const norm = v => Math.max(0, Math.min(1, 0.5 + v * 2.2));
    return { R: norm(dR), C: norm(dC), I: norm(dI), total: total };
  }

  // ---------- approval ----------
  function approval(c) {
    const pop = Math.max(1, c.R * 4);
    const civicPer = c.civic / Math.max(1, c.R / 12);      // one civic per 12 homes is "covered"
    let a = 48 + Math.min(30, civicPer * 22);
    a += Math.min(10, c.roads / 40);
    a -= Math.max(0, (c.R - c.C * 6) * 0.02);             // too many homes, no jobs
    return Math.max(5, Math.min(99, Math.round(a)));
  }

  // ---------- pick a plot beside a road ----------
  function findPlot(radius) {
    const w = OC.where();
    const cx = Math.floor(w.tx / T), cz = Math.floor(w.tz / T);
    for (let tries = 0; tries < 60; tries++) {
      const gx = cx + Math.round((Math.random() * 2 - 1) * radius);
      const gz = cz + Math.round((Math.random() * 2 - 1) * radius);
      const cell = OC.cell(gx, gz);
      if (!cell || cell.b || cell.t !== 0) continue;
      let road = false;
      for (let a = -1; a <= 1 && !road; a++) {
        for (let b = -1; b <= 1; b++) {
          if (!a && !b) continue;
          const n = OC.cell(gx + a, gz + b);
          if (n && (n.t === 1 || n.t === 5)) { road = true; break; }
        }
      }
      if (road) return { gx: gx, gz: gz };
    }
    return null;
  }

  function grow() {
    if (!on) return;
    const c = counts();
    if (!c.roads) return;
    const d = demand(c);
    // what the city asks for most, with a little civic housekeeping
    let kind = null;
    const r = Math.random();
    if (c.civic < c.R / 12 && r < 0.22) kind = CIVIC[(Math.random() * CIVIC.length) | 0];
    else {
      const pickMax = d.R >= d.C && d.R >= d.I ? RES : (d.C >= d.I ? COM : IND);
      kind = pickMax[(Math.random() * pickMax.length) | 0];
    }
    const price = COST[kind] || 1000;
    if (OC.getCash() < price + 500) return;         // never bankrupt the player
    const plot = findPlot(14);
    if (!plot) return;
    OC.apply(kind, plot.gx, plot.gz);
    paint();
  }

  // ---------- HUD ----------
  const css = document.createElement('style');
  css.textContent = [
    '#rci{position:fixed;top:58px;left:50%;transform:translateX(-50%);z-index:30;display:flex;align-items:flex-end;gap:6px;',
    'padding:6px 9px;border-radius:12px;background:rgba(10,24,30,.95);border:1.5px solid rgba(255,255,255,.14);',
    'box-shadow:0 6px 18px rgba(0,0,0,.4);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
    'font-family:inherit;pointer-events:auto;-webkit-tap-highlight-color:transparent}',
    '#rci .rci-bar{width:13px;height:34px;border-radius:4px;background:rgba(255,255,255,.12);position:relative;overflow:hidden}',
    '#rci .rci-bar i{position:absolute;left:0;right:0;bottom:0;height:0%;border-radius:4px;transition:height .45s ease}',
    '#rci .rci-lbl{font-size:9px;font-weight:800;color:#9db4bd;text-align:center;letter-spacing:.3px}',
    '#rci .rci-col{display:flex;flex-direction:column;align-items:center;gap:2px}',
    '#rci .rci-app{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;',
    'padding-left:7px;margin-left:2px;border-left:1px solid rgba(255,255,255,.14);min-width:44px}',
    '#rci .rci-app b{font-size:13px;font-weight:800;color:#7fe6d8;line-height:1}',
    '#rci .rci-app span{font-size:8px;font-weight:700;color:#9db4bd;letter-spacing:.4px}',
    '#rci #rci-toggle{width:26px;height:26px;border-radius:8px;border:1px solid rgba(255,255,255,.16);',
    'background:rgba(255,255,255,.10);color:#e6f1f4;font-size:11px;font-weight:800;cursor:pointer;margin-left:4px}',
    '#rci #rci-toggle.off{color:#ff8f8f;border-color:rgba(255,143,143,.5)}',
    '@media (max-width:380px){#rci{gap:4px;padding:5px 7px}#rci .rci-bar{width:11px;height:30px}}'
  ].join('\n');
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.id = 'rci';
  el.innerHTML =
    '<div class="rci-col"><div class="rci-bar"><i id="rci-r" style="background:#3fbf72"></i></div><span class="rci-lbl">R</span></div>' +
    '<div class="rci-col"><div class="rci-bar"><i id="rci-c" style="background:#4a90d9"></i></div><span class="rci-lbl">C</span></div>' +
    '<div class="rci-col"><div class="rci-bar"><i id="rci-i" style="background:#e0a92b"></i></div><span class="rci-lbl">I</span></div>' +
    '<div class="rci-app"><b id="rci-app">–</b><span>APPROVAL</span></div>' +
    '<button id="rci-toggle" type="button" title="Auto growth">II</button>';
  document.body.appendChild(el);

  function paint() {
    const c = counts();
    const d = demand(c);
    const r = document.getElementById('rci-r'), cc = document.getElementById('rci-c'), ii = document.getElementById('rci-i');
    if (r) r.style.height = Math.round(8 + d.R * 92) + '%';
    if (cc) cc.style.height = Math.round(8 + d.C * 92) + '%';
    if (ii) ii.style.height = Math.round(8 + d.I * 92) + '%';
    const ap = document.getElementById('rci-app');
    if (ap) ap.textContent = approval(c) + '%';
    const tg = document.getElementById('rci-toggle');
    if (tg) { tg.classList.toggle('off', !on); tg.textContent = on ? 'II' : '▶'; }
  }

  document.getElementById('rci-toggle').onclick = function (e) {
    e.stopPropagation();
    on = !on;
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (err) {}
    paint();
    if (OC.toast) OC.toast(on ? 'City growth on — new plots are developing' : 'City growth paused');
  };

  // ---------- loop ----------
  function tick(now) {
    if (!lastAt) lastAt = now;
    const dt = Math.min(2, (now - lastAt) / 1000);
    lastAt = now;
    timer += dt;
    if (timer > 3.5 / speed) { timer = 0; try { grow(); grow(); } catch (e) { console.warn('[zone]', e); } }
    requestAnimationFrame(tick);
  }
  paint();
  setInterval(paint, 4000);
  requestAnimationFrame(tick);
  console.info('[zone] RCI growth layer ready');
})();
