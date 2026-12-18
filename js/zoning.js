/* ============================================================
   zoning.js — paint residential / commercial / industrial zones
   and let the city develop them itself.

   • Four brushes sit in a small strip under the Inspect button:
     R (residential), C (commercial), I (industrial) and ✕ (erase).
   • With a brush active, tapping the map paints that tile. The tap is
     taken before the game's own tool handler, so painting never also
     places a building by accident.
   • Painted tiles show as a coloured tile on the ground and are stored
     in localStorage, so they survive a reload.
   • Every few seconds the zones develop: an empty zoned plot beside a
     road gets a real building from the game's own catalogue (through
     OC.apply, so it costs money and animates like a normal build).
     The mix follows demand, which is worked out from what the city
     already has — nothing is drawn on the screen for it.

   Additive only: uses window.OC, never touches the simulation.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.scene || !OC.cam) return;
  const T = OC.T || 3;
  const THREE = OC.THREE;
  const KEY = 'owncity_zones_v1';
  const MAXZ = 900;

  const KIND = {
    R: { col: 0x3fbf72, name: 'Residential', pick: ['house', 'house', 'villa', 'apartment'] },
    C: { col: 0x4a90d9, name: 'Commercial', pick: ['business', 'office', 'office', 'mall'] },
    I: { col: 0xe0a92b, name: 'Industrial', pick: ['factory', 'godown'] }
  };

  // ---------- stored zones ----------
  let zones = new Map();          // key -> 'R' | 'C' | 'I'
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) JSON.parse(raw).forEach(function (e) { zones.set(e[0], e[1]); });
  } catch (e) {}
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify([...zones])); } catch (e) {}
  }
  const ek = (gx, gz) => (gx + 65536) * 131072 + (gz + 65536);
  const unk = (k) => [Math.floor(k / 131072) - 65536, (k % 131072) - 65536];

  // ---------- ground overlay ----------
  const geo = new THREE.PlaneGeometry(T * 0.92, T * 0.92).rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false });
  const overlay = new THREE.InstancedMesh(geo, mat, MAXZ);
  overlay.count = 0;
  overlay.frustumCulled = false;
  overlay.renderOrder = 2;
  overlay.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  OC.scene.add(overlay);
  const M = new THREE.Matrix4(), COL = new THREE.Color();

  function redraw() {
    let i = 0;
    for (const [k, kind] of zones) {
      if (i >= MAXZ) break;
      const p = unk(k);
      M.makeTranslation((p[0] + 0.5) * T, 0.055, (p[1] + 0.5) * T);
      overlay.setMatrixAt(i, M);
      COL.setHex(KIND[kind] ? KIND[kind].col : 0x888888);
      overlay.setColorAt(i, COL);
      i++;
    }
    overlay.count = i;
    overlay.instanceMatrix.needsUpdate = true;
    if (overlay.instanceColor) overlay.instanceColor.needsUpdate = true;
  }

  // ---------- brushes ----------
  let brush = null;
  const css = document.createElement('style');
  css.textContent = [
    '#zone-tools{position:fixed;left:10px;top:104px;z-index:31;display:flex;flex-direction:column;gap:5px;',
    'padding:6px;border-radius:12px;background:rgba(10,24,30,.95);border:1.5px solid rgba(255,255,255,.14);',
    'box-shadow:0 6px 18px rgba(0,0,0,.4);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
    '#zone-tools button{width:30px;height:30px;border-radius:9px;border:1.5px solid rgba(255,255,255,.16);',
    'background:rgba(255,255,255,.08);color:#e6f1f4;font:800 12px/1 system-ui,sans-serif;cursor:pointer;',
    'display:flex;align-items:center;justify-content:center;-webkit-tap-highlight-color:transparent}',
    '#zone-tools button.on{background:rgba(23,169,154,.28);border-color:#17a99a;color:#bff5ec}',
    '#zone-tools .z-dot{width:11px;height:11px;border-radius:3px;display:block}',
    '#zone-tools .z-sep{height:1px;background:rgba(255,255,255,.14);margin:1px 2px}'
  ].join('\n');
  document.head.appendChild(css);

  const bar = document.createElement('div');
  bar.id = 'zone-tools';
  bar.innerHTML =
    '<button type="button" data-zone="R" title="Residential zone"><span class="z-dot" style="background:#3fbf72"></span></button>' +
    '<button type="button" data-zone="C" title="Commercial zone"><span class="z-dot" style="background:#4a90d9"></span></button>' +
    '<button type="button" data-zone="I" title="Industrial zone"><span class="z-dot" style="background:#e0a92b"></span></button>' +
    '<div class="z-sep"></div>' +
    '<button type="button" data-zone="X" title="Erase zone">&#10005;</button>';
  document.body.appendChild(bar);

  function mark() {
    [].forEach.call(bar.querySelectorAll('button'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-zone') === brush);
    });
  }
  bar.addEventListener('click', function (e) {
    const b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    const z = b.getAttribute('data-zone');
    brush = brush === z ? null : z;
    mark();
    if (OC.toast) OC.toast(brush ? (brush === 'X' ? 'Zone eraser — tap a zoned tile' : KIND[brush].name + ' zone brush — tap the map') : 'Zone brush off');
  });

  // ---------- painting ----------
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitP = new THREE.Vector3();
  const canvas = OC.renderer && OC.renderer.domElement;
  let lastToast = 0;
  function say(m) {
    const now = performance.now();
    if (now - lastToast < 1200) return;
    lastToast = now;
    if (OC.toast) OC.toast(m);
  }

  function paintAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, OC.cam);
    if (!ray.ray.intersectPlane(plane, hitP)) return;
    const gx = Math.floor(hitP.x / T), gz = Math.floor(hitP.z / T);
    const cell = OC.cell(gx, gz);
    if (!cell) return;
    const k = ek(gx, gz);

    if (brush === 'X') {
      if (!zones.has(k)) { say('No zone here'); return; }
      zones.delete(k); save(); redraw(); say('Zone cleared');
      return;
    }
    if (cell.b || (cell.t !== 0 && cell.t !== 4 && cell.t !== 6)) {
      say('Zone goes on empty grass'); return;
    }
    if (!zones.has(k) && zones.size >= MAXZ) { say('Zone limit reached'); return; }
    zones.set(k, brush); save(); redraw();
  }

  if (canvas) {
    canvas.addEventListener('pointerdown', function (e) {
      if (!brush) return;
      e.preventDefault();
      e.stopPropagation();          // the game's own tool must not fire
      paintAt(e.clientX, e.clientY);
    }, true);
    canvas.addEventListener('pointerup', function (e) {
      if (brush) { e.stopPropagation(); }
    }, true);
  }

  // ---------- development ----------
  const HOMES = ['house', 'villa', 'apartment', 'hblock'];
  const BIZ = ['office', 'business', 'mall', 'bank', 'cinema', 'carshowroom', 'bikeshowroom'];
  const IND = ['factory', 'godown', 'cement', 'silo'];

  function cityMix() {
    const c = { R: 0, C: 0, I: 0 };
    const w = OC.where();
    const cx = Math.floor(w.tx / T), cz = Math.floor(w.tz / T);
    for (let i = -14; i <= 14; i++) {
      for (let j = -14; j <= 14; j++) {
        const cell = OC.cell(cx + i, cz + j);
        if (!cell || !cell.b) continue;
        const k = cell.b.kind;
        if (HOMES.indexOf(k) >= 0) c.R++;
        else if (BIZ.indexOf(k) >= 0) c.C++;
        else if (IND.indexOf(k) >= 0) c.I++;
      }
    }
    return c;
  }

  // the game itself grows a building when a road is within two tiles
  function hasRoad(gx, gz) {
    for (let a = -2; a <= 2; a++) {
      for (let b = -2; b <= 2; b++) {
        if (!a && !b) continue;
        const n = OC.cell(gx + a, gz + b);
        if (n && (n.t === 1 || n.t === 5)) return true;
      }
    }
    return false;
  }

  let growAt = 0;
  function develop(now) {
    if (now - growAt < 3600) return;
    growAt = now;
    if (!zones.size) return;

    const mix = cityMix();
    const total = Math.max(1, mix.R + mix.C + mix.I);
    const demand = { R: 0.60 - mix.R / total, C: 0.25 - mix.C / total, I: 0.15 - mix.I / total };

    // a few tries: pick a random zone, check it is still empty and near a road
    const keys = [...zones.keys()];
    for (let n = 0; n < 14; n++) {
      const k = keys[(Math.random() * keys.length) | 0];
      const kind = zones.get(k);
      if (!KIND[kind]) continue;
      const p = unk(k);
      const cell = OC.cell(p[0], p[1]);
      if (!cell || cell.b || cell.t !== 0) continue;
      if (!hasRoad(p[0], p[1])) continue;
      // only build the zone type the city actually wants right now
      const best = demand.R >= demand.C && demand.R >= demand.I ? 'R' : (demand.C >= demand.I ? 'C' : 'I');
      if (kind !== best && Math.random() > 0.25) continue;
      const pick = KIND[kind].pick[(Math.random() * KIND[kind].pick.length) | 0];
      if (OC.getCash && OC.getCash() < 1200) return;
      OC.apply(pick, p[0], p[1]);
      return;
    }
  }

  function loop(now) {
    try { develop(now || performance.now()); } catch (e) { if (!OC._zoneErr) { OC._zoneErr = 1; console.warn('[zoning]', e); } }
    requestAnimationFrame(loop);
  }

  redraw();
  requestAnimationFrame(loop);
  console.info('[zoning] brushes ready, ' + zones.size + ' zoned tiles');
})();
