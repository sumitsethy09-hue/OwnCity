/* ============================================================
   budget.js — City Budget panel (SimCity-style ledger)
   A monthly ledger for the city: property tax, business tax,
   service upkeep for every civic building, the net balance and the
   treasury. The tax slider is wired to the game's own tax input, so
   there is only one tax rate and no duplicate state.

   Purely additive: reads window.OC (cell / getCash / toast / where),
   writes nothing into the simulation.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const T = OC.T || 3;

  // monthly upkeep per civic kind (¤)
  const UPKEEP = {
    police: 120, fire: 110, hospital: 160, school: 90, court: 100, library: 40,
    museum: 50, park: 10, playground: 8, stadium: 60, water: 40, power: 50,
    waste: 45, metro: 80, busstand: 30, post: 25, trafficpost: 20,
    temple: 12, mosque: 12, church: 12
  };
  const BIZ = ['office', 'business', 'mall', 'bank', 'cinema', 'carshowroom', 'bikeshowroom'];
  const HOMES = ['house', 'villa', 'apartment', 'hblock'];

  function survey() {
    const c = { homes: 0, biz: 0, pop: 0, upkeep: 0, rows: {} };
    const w = OC.where();
    const cx = Math.floor(w.tx / T), cz = Math.floor(w.tz / T);
    for (let i = -18; i <= 18; i++) {
      for (let j = -18; j <= 18; j++) {
        const cell = OC.cell(cx + i, cz + j);
        if (!cell || !cell.b) continue;
        const k = cell.b.kind, p = cell.b.pop || 0;
        if (HOMES.indexOf(k) >= 0) { c.homes++; c.pop += p || 4; }
        else if (BIZ.indexOf(k) >= 0) c.biz++;
        if (UPKEEP[k]) {
          c.upkeep += UPKEEP[k];
          c.rows[k] = (c.rows[k] || 0) + 1;
        }
      }
    }
    return c;
  }

  function taxRate() {
    const inp = document.getElementById('tax-rate');
    const v = inp ? Number(inp.value) : NaN;
    return isFinite(v) ? Math.max(0, Math.min(40, v)) : 10;
  }

  function money(n) {
    const neg = n < 0;
    const s = Math.abs(Math.round(n)).toLocaleString('en-US');
    return (neg ? '−¤' : '¤') + s;
  }

  // ---------- the panel ----------
  const css = document.createElement('style');
  css.textContent = [
    '#budget-box .bz-line{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:12px;',
    'border-bottom:1px solid rgba(255,255,255,.07)}',
    '#budget-box .bz-line:last-child{border-bottom:none}',
    '#budget-box .bz-line span:last-child{font-variant-numeric:tabular-nums;font-weight:800}',
    '#budget-box .bz-sec{font-size:10px;font-weight:700;letter-spacing:.06em;color:#9ca3af;margin:10px 0 2px}',
    '#budget-box .bz-total{display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding:9px 11px;',
    'border-radius:10px;background:rgba(23,169,154,.16);border:1px solid rgba(23,169,154,.35);font-size:13px;font-weight:800}',
    '#budget-box .bz-total.neg{background:rgba(180,68,47,.07);border-color:rgba(180,68,47,.28);color:#b4442f}',
    '#budget-box .bz-tax{display:flex;align-items:center;gap:8px;margin-top:10px}',
    '#budget-box .bz-tax input[type=range]{flex:1 1 auto;accent-color:#17a99a;height:22px}',
    '#budget-box .bz-tax b{min-width:38px;text-align:right;font-size:13px;color:#7fe6d8}',
    '#budget-box .bz-note{font-size:10.5px;color:#6b7280;margin-top:8px;line-height:1.45}'
  ].join('\n');
  document.head.appendChild(css);

  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.id = 'modal-budget';
  modal.innerHTML =
    '<div class="modal-box" id="budget-box">' +
      '<div class="modal-head"><h3>City Budget</h3>' +
      '<button class="ui-btn" type="button" id="budget-close">Close</button></div>' +
      '<div class="modal-body">' +
        '<div class="bz-sec">TREASURY</div>' +
        '<div class="bz-line"><span>Available funds</span><span id="bz-cash">–</span></div>' +
        '<div class="bz-line"><span>Residents</span><span id="bz-pop">–</span></div>' +
        '<div class="bz-line"><span>Businesses</span><span id="bz-biz">–</span></div>' +
        '<div class="bz-sec">MONTHLY INCOME</div>' +
        '<div class="bz-line"><span>Property tax</span><span id="bz-prop">–</span></div>' +
        '<div class="bz-line"><span>Business tax</span><span id="bz-btax">–</span></div>' +
        '<div class="bz-sec">MONTHLY EXPENSES</div>' +
        '<div id="bz-exp"></div>' +
        '<div class="bz-total" id="bz-net"><span>Net balance</span><span id="bz-netv">–</span></div>' +
        '<div class="bz-sec">TAX RATE</div>' +
        '<div class="bz-tax"><input type="range" id="bz-slider" min="0" max="40" step="1" value="10" />' +
        '<b id="bz-pct">10%</b></div>' +
        '<div class="bz-note">Higher tax fills the treasury faster but pulls approval down. ' +
        'The slider moves the city\'s own tax rate, so the HUD and the rules menu stay in step.</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(modal);

  const openEl = modal;
  function open(on) { openEl.classList.toggle('show', !!on); if (on) refresh(); }
  const closeBtn = document.getElementById('budget-close');
  if (closeBtn) closeBtn.onclick = () => open(false);
  openEl.addEventListener('click', e => { if (e.target === openEl) open(false); });

  // slider drives the game's own tax input
  const slider = document.getElementById('bz-slider');
  if (slider) {
    slider.addEventListener('input', () => {
      const pct = document.getElementById('bz-pct');
      if (pct) pct.textContent = slider.value + '%';
      const inp = document.getElementById('tax-rate');
      if (inp) {
        inp.value = slider.value;
        const apply = document.getElementById('tax-apply');
        if (apply) apply.click();
      }
      refresh();
    });
  }

  function refresh() {
    try {
      const c = survey();
      const rate = taxRate();
      const propTax = c.pop * (rate / 100) * 26;
      const bizTax = c.biz * 165 * (0.6 + rate / 40);
      const income = propTax + bizTax;
      const net = income - c.upkeep;

      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
      set('bz-cash', money(OC.getCash ? OC.getCash() : 0));
      set('bz-pop', c.pop.toLocaleString('en-US'));
      set('bz-biz', String(c.biz));
      set('bz-prop', money(propTax));
      set('bz-btax', money(bizTax));
      set('bz-netv', money(net));
      const box = document.getElementById('bz-net');
      if (box) box.classList.toggle('neg', net < 0);

      const exp = document.getElementById('bz-exp');
      if (exp) {
        const keys = Object.keys(c.rows).sort((a, b) => c.rows[b] * UPKEEP[b] - c.rows[a] * UPKEEP[a]);
        let html = '';
        for (const k of keys) {
          const label = k.charAt(0).toUpperCase() + k.slice(1);
          html += '<div class="bz-line"><span>' + label + ' × ' + c.rows[k] + '</span><span>' +
            money(c.rows[k] * UPKEEP[k]) + '</span></div>';
        }
        if (!html) html = '<div class="bz-line"><span>No services running</span><span>¤0</span></div>';
        html += '<div class="bz-line"><span>Total upkeep</span><span>' + money(c.upkeep) + '</span></div>';
        exp.innerHTML = html;
      }
      if (slider && document.activeElement !== slider) {
        slider.value = rate;
        const pct = document.getElementById('bz-pct');
        if (pct) pct.textContent = rate + '%';
      }
    } catch (e) { console.warn('[budget]', e); }
  }

  // ---------- menu entry ----------
  const menu = document.getElementById('three-dots-menu');
  if (menu) {
    const btn = document.createElement('button');
    btn.className = 'dd-item';
    btn.id = 'menu-budget';
    btn.type = 'button';
    btn.innerHTML = '<span class="dd-item-left">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="#e0a92b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>' +
      '<span>City Budget</span></span><span class="dd-tag" id="budget-badge">—</span>';
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.classList.contains('open')) menu.classList.remove('open');
      open(true);
    });
    menu.appendChild(btn);
  }

  setInterval(function () {
    if (openEl.classList.contains('show')) refresh();
    else {
      try {
        const c = survey(), rate = taxRate();
        const net = c.pop * (rate / 100) * 26 + c.biz * 165 * (0.6 + rate / 40) - c.upkeep;
        const tag = document.getElementById('budget-badge');
        if (tag) tag.textContent = (net >= 0 ? '+' : '−') + '¤' + Math.abs(Math.round(net));
      } catch (e) {}
    }
  }, 6000);

  refresh();
  console.info('[budget] ledger ready');
})();
