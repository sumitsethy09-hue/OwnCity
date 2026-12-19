/* ============================================================
   flight.js — helicopter: menu entry, detailed model, flight mode
   Adds an "Air Charter" entry to the ⋮ menu with its own panel,
   a much more detailed rotary-wing model and a flight controller
   wired into the game's per-frame tick.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const T = OC.THREE, scene = OC.scene, cam = OC.cam, input = OC.input, MB = OC.MB;

  // ---------------- detailed model ----------------------------------
  function buildHeli() {
    const mb = new MB();
    const body = 0x2f6fb0, body2 = 0x24588c, dark = 0x1e2731, glass = 0x9fd0e8,
          metal = 0x9aa0a7, white = 0xf4f4ee, red = 0xc0342c, gold = 0xd8b24a, grn = 0x2fbf6a;
    // back(): tube placed at zFront that grows toward the TAIL (-z)
    const back = (n, x, y, z0, len, sx, sy, sz, col, o) =>
      mb.add(n, x, y, z0, sx, sy, sz, col, Object.assign({ rx: -Math.PI / 2, noEdge: true }, o || {}));
    // fwd(): grows toward the NOSE (+z)
    const fwd = (n, x, y, z0, len, sx, sy, sz, col, o) =>
      mb.add(n, x, y, z0, sx, sy, sz, col, Object.assign({ rx: Math.PI / 2, noEdge: true }, o || {}));

    // ---- cabin shell -------------------------------------------------
    mb.add('box', 0, 0.50, -0.05, 1.06, 0.94, 2.05, body);
    mb.add('box', 0, 0.36, 0.10, 0.94, 0.18, 1.75, body2, { noEdge: true });   // belly
    mb.add('box', 0, 1.44, -0.10, 1.00, 0.06, 1.90, body2, { noEdge: true });  // roof cap
    // nose + chin
    fwd('taper', 0, 0.50, 0.97, 0.56, 0.53, 0.53, 0.53, body);
    mb.add('dome', 0, 0.72, 1.44, 0.28, 0.24, 0.28, body, { noEdge: true });
    mb.add('box', 0, 0.40, 1.34, 0.62, 0.18, 0.24, body2, { noEdge: true });
    // glazing
    mb.add('box', 0, 0.86, 1.14, 0.80, 0.50, 0.05, glass, { glass: true, rx: -0.26 });
    mb.add('box', 0, 0.54, 1.50, 0.50, 0.20, 0.04, glass, { glass: true, rx: 0.6 });
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.44, 0.92, 0.50, 0.04, 0.40, 0.90, glass, { glass: true });
      mb.add('box', s * 0.44, 0.92, -0.45, 0.04, 0.34, 0.60, glass, { glass: true });
      mb.add('box', s * 0.545, 0.58, -0.10, 0.02, 0.74, 0.03, dark, { noEdge: true });   // door seam
      mb.add('box', s * 0.555, 0.86, 0.02, 0.03, 0.05, 0.12, metal, { noEdge: true });   // handle
      mb.add('box', s * 0.545, 0.42, 0.55, 0.02, 0.03, 0.34, gold, { noEdge: true });    // stripe
      mb.add('box', s * 0.50, 0.30, 0.30, 0.10, 0.06, 0.30, metal, { noEdge: true });    // step
      // nav lights
      mb.add('box', s * 0.54, 1.06, 0.22, 0.05, 0.08, 0.12, s < 0 ? red : grn, { noEdge: true });
    }
    // ---- engine deck, intakes, exhausts, gearbox ---------------------
    mb.add('box', 0, 1.50, -0.10, 0.66, 0.26, 1.15, body, { noEdge: true });
    mb.add('box', 0, 1.76, -0.18, 0.44, 0.10, 0.70, dark, { noEdge: true });
    mb.add('box', 0, 1.50, -0.78, 0.50, 0.20, 0.16, body2, { noEdge: true });          // aft fairing
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.25, 1.54, -0.34, 0.12, 0.16, 0.32, 0x161d26, { noEdge: true }); // intake
      mb.add('cyl', s * 0.20, 1.42, -0.86, 0.085, 0.34, 0.085, metal, { rx: Math.PI / 2, noEdge: true }); // exhaust
      mb.add('cyl', s * 0.20, 1.42, -0.90, 0.10, 0.05, 0.10, 0x2a2f36, { rx: Math.PI / 2, noEdge: true });
    }
    mb.add('cyl', 0, 1.74, -0.02, 0.10, 0.18, 0.10, metal, { noEdge: true });          // mast
    mb.add('box', 0, 1.44, 0.42, 0.30, 0.10, 0.26, metal, { noEdge: true });           // oil cooler
    // ---- tail boom, fin, stabiliser ----------------------------------
    back('taper', 0, 0.80, -1.02, 1.58, 0.22, 0.22, 0.22, body);                        // boom
    mb.add('box', 0, 0.80, -2.02, 0.16, 0.10, 0.30, body2, { noEdge: true });           // boom joint
    mb.add('box', 0, 0.62, -2.58, 0.10, 0.80, 0.42, body, { noEdge: true });            // fin
    mb.add('box', 0, 1.36, -2.50, 0.06, 0.26, 0.26, body2, { noEdge: true });           // fin cap
    mb.add('box', 0, 0.60, -2.28, 0.72, 0.05, 0.20, body, { noEdge: true });            // stabiliser
    mb.add('box', 0, 0.20, -2.20, 0.05, 0.26, 0.50, metal, { noEdge: true });           // tail skid
    mb.add('box', 0, 0.60, -2.60, 0.04, 0.10, 0.20, red, { noEdge: true });             // strobe
    mb.add('cyl', 0, 0.86, -1.70, 0.018, 0.26, 0.018, metal, { noEdge: true });         // antenna
    mb.add('cyl', 0.28, 1.06, 1.02, 0.012, 0.24, 0.012, dark, { noEdge: true });        // pitot
    // ---- skids: tubes run from the nose back to the tail -------------
    for (const s of [-1, 1]) {
      back('cyl', s * 0.64, 0.05, 1.02, 2.20, 0.05, 0.05, 0.05, metal);
      mb.add('cyl', s * 0.64, 0.05, -1.18, 0.05, 0.16, 0.05, metal, { rx: Math.PI / 2, noEdge: true });
      for (const z of [0.80, -0.55]) {
        mb.add('box', s * 0.44, 0.09, z, 0.30, 0.44, 0.07, metal, { noEdge: true, rz: s * 0.16 });
        mb.add('box', s * 0.50, 0.09, z, 0.16, 0.05, 0.07, 0x6f757c, { noEdge: true });
      }
      mb.add('box', s * 0.64, 0.05, 0.10, 0.10, 0.04, 0.28, 0x2a2f36, { noEdge: true });
    }
    // ---- lamps, hook, fuel cap ---------------------------------------
    mb.add('box', 0, 0.34, 1.20, 0.18, 0.12, 0.12, white, { noEdge: true });
    mb.add('dome', 0, 0.34, 1.30, 0.08, 0.06, 0.05, 0xfff4d0, { rx: Math.PI / 2, glass: true });
    mb.add('box', 0, 1.84, -2.32, 0.05, 0.14, 0.09, red, { noEdge: true });
    mb.add('box', 0, 0.24, 0.10, 0.10, 0.12, 0.16, metal, { noEdge: true });            // cargo hook
    mb.add('cyl', 0.34, 0.86, -0.70, 0.05, 0.03, 0.05, gold, { noEdge: true });         // fuel cap
    // centre-of-gravity mark + registration stripe on the belly
    mb.add('box', 0, 0.335, 0.10, 0.16, 0.004, 0.03, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0, 0.335, 0.10, 0.03, 0.004, 0.16, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0, 0.335, -0.62, 0.34, 0.004, 0.05, gold, { noEdge: true });
    for (const s2 of [-1, 1]) {
      mb.add('box', s2 * 0.545, 0.60, -0.62, 0.015, 0.09, 0.34, 0xf2f2ec, { noEdge: true });
      mb.add('box', s2 * 0.545, 0.60, -0.62, 0.017, 0.02, 0.30, 0x1e2731, { noEdge: true });
    }

    const g = mb.build();

    // ---- tail rotor ---------------------------------------------------
    const tr = new T.Group();
    tr.position.set(0.11, 0.92, -2.58);
    const tmb = new MB();
    tmb.add('cyl', 0, -0.05, 0, 0.05, 0.10, 0.05, dark, { rz: Math.PI / 2, noEdge: true });
    for (let i = 0; i < 2; i++) tmb.add('box', 0, -0.02, -0.02, 0.03, 0.66, 0.07, dark, { rx: i * Math.PI / 2, noEdge: true });
    tr.add(tmb.build());

    // ---- main rotor: hub, swashplate, grips, four tapered blades ------
    const rotor = new T.Group();
    rotor.position.set(0, 1.92, -0.02);
    const rmb = new MB();
    rmb.add('cyl24', 0, 0, 0, 0.13, 0.13, 0.13, dark, { noEdge: true });
    rmb.add('cyl24', 0, 0.13, 0, 0.07, 0.06, 0.07, metal, { noEdge: true });
    rmb.add('cyl24', 0, 0.02, 0, 0.17, 0.03, 0.17, 0x3a3f45, { noEdge: true });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2, cx = Math.cos(a), cz = Math.sin(a);
      rmb.add('box', cx * 0.18, 0.08, cz * 0.18, 0.26, 0.06, 0.10, metal, { ry: a, noEdge: true });
      rmb.add('box', cx * 0.85, 0.09, cz * 0.85, 1.12, 0.03, 0.15, 0x2a2f36, { ry: a, noEdge: true });
      rmb.add('box', cx * 1.42, 0.09, cz * 1.42, 0.18, 0.028, 0.10, 0x2a2f36, { ry: a, noEdge: true });
    }
    rotor.add(rmb.build());
    g.add(rotor, tr);
    g.userData.rotor = rotor;
    g.userData.tail = tr;
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.scale.setScalar(0.66);
    return g;
  }

  const heli = buildHeli();
  heli.visible = false;
  scene.add(heli);

  const F = { on: false, x: 0, y: 0, z: 0, yaw: 0, speed: 0, lift: 0 };

  // ---- ownership: bought separately from the driver fleet ----------
  const HELI_COST = 45000;
  const PILOTS = ['Arjun Das', 'Meera Nayak', 'Rakesh Patel', 'Sunita Rao', 'Vikram Sen'];
  const own = { bought: false, pilot: '' };
  try {
    const saved = JSON.parse(localStorage.getItem('owncity_heli') || 'null');
    if (saved && saved.bought) { own.bought = true; own.pilot = saved.pilot || PILOTS[0]; }
  } catch (e) {}
  const saveOwn = () => { try { localStorage.setItem('owncity_heli', JSON.stringify(own)); } catch (e) {} };

  // ---------------- UI: menu entry + panel ---------------------------
  const panel = document.createElement('div');
  panel.className = 'modal-backdrop';
  panel.id = 'modal-heli';
  panel.innerHTML =
    '<div class="modal-box">' +
    '<div class="modal-head"><h3>Air Charter</h3>' +
    '<button class="ui-btn" onclick="document.getElementById(\'modal-heli\').classList.remove(\'open\')">Close</button></div>' +
    '<div class="modal-body" id="heli-body"></div></div>';
  document.body.appendChild(panel);

  const body = panel.querySelector('#heli-body');
  function render() {
    if (!own.bought) {
      body.innerHTML =
        '<div style="font-size:12px;color:#57606a;line-height:1.55;margin-bottom:12px;">' +
        'The helicopter is not part of the vehicle &amp; driver fleet — it is bought separately. ' +
        'Once bought, a pilot is assigned and you can fly it yourself, and it can set down on any ' +
        'helipad or rooftop pad in the city.</div>' +
        '<div style="background:#f6f4ee;border-radius:10px;padding:11px;font-size:12px;margin-bottom:12px;">' +
        '<b>Light helicopter</b><br>Four-blade rotor, twin engine deck, night lighting, skid gear.<br>' +
        'Price <b>¤' + HELI_COST.toLocaleString('en-US') + '</b></div>' +
        '<button class="ui-btn primary" id="heli-buy" style="width:100%;padding:12px;font-size:13px;">' +
        'Buy helicopter (¤' + HELI_COST.toLocaleString('en-US') + ')</button>';
      const buy = body.querySelector('#heli-buy');
      if (buy) buy.onclick = () => {
        if (!OC.spend || !OC.spend(HELI_COST)) { OC.toast && OC.toast('Not enough cash'); return; }
        own.bought = true;
        own.pilot = PILOTS[Math.floor(Math.random() * PILOTS.length)];
        saveOwn(); render();
        OC.toast && OC.toast('Helicopter bought — pilot ' + own.pilot + ' assigned');
      };
    } else {
      body.innerHTML =
        '<div style="font-size:12px;color:#57606a;line-height:1.55;margin-bottom:12px;">' +
        'Your helicopter is fuelled and waiting. Pilot <b>' + own.pilot + '</b> will fly you.' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;margin-bottom:12px;">' +
        '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>▲ / W</b><br>Climb</div>' +
        '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>▼ / S</b><br>Descend</div>' +
        '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>◀ ▶</b><br>Turn</div>' +
        '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>⤓ Land</b><br>Set down</div>' +
        '</div>' +
        '<button class="ui-btn primary" id="heli-go" style="width:100%;padding:12px;font-size:13px;">Board helicopter</button>';
      const go = body.querySelector('#heli-go');
      if (go) go.onclick = board;
    }
  }
  render();

  const pad = document.createElement('div');
  pad.style.cssText = 'position:fixed;right:14px;bottom:110px;z-index:30;display:none;grid-template-columns:repeat(3,54px);' +
    'grid-template-rows:repeat(2,54px);gap:8px;touch-action:none';
  const mk = (label, col, row, action) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.style.cssText = `grid-column:${col};grid-row:${row};border-radius:14px;border:1.5px solid rgba(30,36,43,.2);` +
      'background:rgba(255,255,255,.9);font:700 18px system-ui;color:#1e242b;touch-action:none';
    const set = v => { F[action] = v; };
    b.addEventListener('pointerdown', e => { e.preventDefault(); set(true); });
    b.addEventListener('pointerup', e => { e.preventDefault(); set(false); });
    b.addEventListener('pointerleave', () => set(false));
    pad.appendChild(b);
  };
  mk('▲', 2, 1, 'up'); mk('◀', 1, 2, 'left'); mk('▼', 2, 2, 'down'); mk('▶', 3, 2, 'right');
  document.body.appendChild(pad);

  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:30;display:none;' +
    'background:rgba(30,36,43,.82);color:#fff;font:600 12px ui-monospace,monospace;padding:7px 14px;border-radius:999px';
  document.body.appendChild(hud);

  const landBtn = document.createElement('button');
  landBtn.textContent = '⤓ Land';
  landBtn.style.cssText = 'position:fixed;left:50%;bottom:34px;transform:translateX(-50%);z-index:30;display:none;' +
    'padding:11px 22px;border-radius:12px;border:1.5px solid rgba(30,36,43,.22);background:rgba(255,255,255,.95);' +
    'font:700 13px system-ui;color:#b91c1c;box-shadow:0 6px 18px rgba(0,0,0,.18);touch-action:manipulation';
  document.body.appendChild(landBtn);

  function board() {
    if (F.on || !own.bought) return;
    const f = OC.where ? OC.where() : { tx: 0, tz: 0 };
    // board from wherever it is parked, otherwise appear at the camera
    if (!heli.visible) { F.x = f.tx; F.z = f.tz; F.yaw = 0; }
    F.on = true; F.y = Math.max(F.y, 0.62); F.speed = 0; F.lift = 0;
    heli.visible = true;
    panel.classList.remove('open');
    pad.style.display = 'grid';
    hud.style.display = 'block';
    landBtn.style.display = 'block';
  }
  function land() {
    F.on = false;
    pad.style.display = 'none';
    hud.style.display = 'none';
    landBtn.style.display = 'none';
    // stay parked on the ground where it touched down, still visible
    F.y = 0.62; F.speed = 0; F.lift = 0;
    heli.position.set(F.x, F.y, F.z);
    heli.rotation.set(0, F.yaw, 0);
    heli.visible = true;
  }
  landBtn.addEventListener('click', land);

  // menu entry
  (function addMenu() {
    const menuEl = document.getElementById('three-dots-menu');
    if (!menuEl) return;
    const btn = document.createElement('button');
    btn.className = 'dd-item'; btn.id = 'menu-heli'; btn.type = 'button';
    btn.innerHTML = '<span class="dd-item-left"><svg viewBox="0 0 24 24" fill="none" stroke="#0284c7" stroke-width="2.2" ' +
      'stroke-linecap="round" stroke-linejoin="round"><path d="M3 13h9V8H5l-2 2z"/><path d="M12 10h6l2 2v2h-8z"/>' +
      '<path d="M12 13v4M6 17h10"/><path d="M4 7l7-3 1 3"/><path d="M17 7h4"/></svg><span>Air Charter</span></span>' +
      '<span class="dd-tag" id="heli-badge">Helicopter</span>';
    btn.onclick = function () {
      try { if (window.closeMenu) window.closeMenu(); } catch (e) {}
      const m = document.getElementById('three-dots-menu');
      if (m) m.classList.remove('open');
      panel.classList.add('open');
    };
    const anchor = document.getElementById('menu-fleet') || document.getElementById('menu-biz');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(btn, anchor.nextSibling);
    else menuEl.appendChild(btn);
  })();

  // ---------------- per-frame ---------------------------------------
  let rotorA = 0, tailA = 0;
  // Chain, do not replace: atmosphere.js loads after this file and also
  // wants a tick. Overwriting each other is what kept the helicopter on the
  // ground — its per-frame code never ran.
  const __prevHeliTick = OC.tick;
  OC.tick = function (dt, now) {
    if (typeof __prevHeliTick === 'function') { try { __prevHeliTick(dt, now); } catch (e) {} }
    if (!F.on) return;
    dt = Math.min(dt || 0.016, 0.05);
    const up = F.up || input.up || input.lookUp;
    const down = F.down || input.down || input.lookDown;
    const left = F.left || input.left;
    const right = F.right || input.right;

    F.lift += ((up ? 1 : 0) - (down ? 1 : 0)) * 9 * dt;
    F.lift -= F.lift * 1.6 * dt;
    F.lift = Math.max(-6, Math.min(9, F.lift));
    F.y += F.lift * dt;
    if (F.y < 0.55) { F.y = 0.55; F.lift = Math.max(0, F.lift); }

    F.yaw += ((left ? 1 : 0) - (right ? 1 : 0)) * 1.5 * dt;
    const target = F.y > 1.2 ? 9 : 0;
    F.speed += (target - F.speed) * 1.4 * dt;
    F.x += Math.sin(F.yaw) * F.speed * dt;
    F.z += Math.cos(F.yaw) * F.speed * dt;

    const bob = Math.sin(performance.now() / 700) * 0.03;
    heli.position.set(F.x, F.y + bob, F.z);
    heli.rotation.set(-0.06 * (F.speed / 9), F.yaw, -0.10 * ((left ? 1 : 0) - (right ? 1 : 0)));
    rotorA += dt * (6 + F.lift * 1.2); tailA += dt * 26;
    heli.userData.rotor.rotation.y = rotorA;
    heli.userData.tail.rotation.x = tailA;

    const back = 7.5 + F.speed * 0.35, up2 = 2.9;
    cam.position.set(F.x - Math.sin(F.yaw) * back, F.y + up2, F.z - Math.cos(F.yaw) * back);
    cam.lookAt(F.x + Math.sin(F.yaw) * 2.2, F.y + 0.9, F.z + Math.cos(F.yaw) * 2.2);

    hud.textContent = 'ALT ' + F.y.toFixed(0) + ' m   SPD ' + (F.speed * 6).toFixed(0) + ' km/h';
  };

  window.__heli = {
    board: board, land: land,
    force: function () { own.bought = true; if (!own.pilot) own.pilot = 'Test Pilot'; board(); },
    state: function () { return { on: F.on, x: F.x, y: F.y, z: F.z, speed: F.speed, yaw: F.yaw }; },
    key: function (k, v) { F[k] = v; }
  };

  console.info('[flight] helicopter + air charter ready');
})();
