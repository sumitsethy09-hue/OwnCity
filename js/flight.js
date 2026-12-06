/* ============================================================
   flight.js — detailed helicopter + flight mode
   Adds a proper rotary-wing aircraft (tapered fuselage, glazed
   cockpit, tail boom, four-blade rotor, skids, nav lights) and a
   flight controller wired into the game's per-frame tick.
   Tap the 🚁 button to board, fly with the arrows / on-screen pad,
   land and tap again to step out.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const T = OC.THREE, scene = OC.scene, cam = OC.cam, input = OC.input, MB = OC.MB;

  // ---------------- model -------------------------------------------
  function buildHeli() {
    const mb = new MB();
    const body = 0x2f6fb0, dark = 0x22303f, glass = 0x9fd0e8,
          metal = 0x8f959c, white = 0xf2f2ec, red = 0xc0342c;
    // fuselage: cabin box, tapered nose, tapered tail
    mb.add('box', 0, 0.55, 0, 1.05, 0.95, 2.15, body);
    mb.add('taper', 0, 0.55, 1.05, 0.52, 0.55, 0.52, body, { rx: Math.PI / 2, noEdge: true });
    mb.add('dome', 0, 0.72, 1.42, 0.30, 0.24, 0.34, body, { noEdge: true });
    // cockpit glazing
    mb.add('box', 0, 0.85, 1.16, 0.80, 0.52, 0.05, glass, { glass: true, rx: -0.22 });
    mb.add('box', 0.42, 0.92, 0.55, 0.04, 0.42, 0.95, glass, { glass: true });
    mb.add('box', -0.42, 0.92, 0.55, 0.04, 0.42, 0.95, glass, { glass: true });
    // door seams + handles
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.53, 0.62, -0.15, 0.02, 0.72, 0.03, dark, { noEdge: true });
      mb.add('box', s * 0.54, 0.86, -0.05, 0.03, 0.05, 0.13, metal, { noEdge: true });
    }
    // engine deck, exhaust, transmission fairing
    mb.add('box', 0, 1.50, -0.05, 0.62, 0.28, 1.15, body, { noEdge: true });
    mb.add('box', 0, 1.78, -0.10, 0.40, 0.10, 0.70, dark, { noEdge: true });
    mb.add('cyl', 0.22, 1.42, -0.62, 0.09, 0.34, 0.09, metal, { rx: Math.PI / 2, noEdge: true });
    // tail boom + fin + stabiliser
    mb.add('taper', 0, 0.86, -1.05, 0.22, 1.55, 0.22, body, { rx: Math.PI / 2, noEdge: true });
    mb.add('box', 0, 0.78, -2.62, 0.10, 0.72, 0.42, body, { noEdge: true });
    mb.add('box', 0, 0.52, -2.55, 0.62, 0.06, 0.24, body, { noEdge: true });
    // tail rotor
    const tr = new T.Group();
    tr.position.set(0.10, 0.95, -2.62);
    const tmb = new MB();
    tmb.add('cyl', 0, -0.04, 0, 0.05, 0.08, 0.05, dark, { rz: Math.PI / 2, noEdge: true });
    for (let i = 0; i < 2; i++) tmb.add('box', 0, -0.02, -0.02, 0.03, 0.62, 0.07, dark, { rx: i * Math.PI / 2, noEdge: true });
    tr.add(tmb.build());
    // skids
    for (const s of [-1, 1]) {
      mb.add('cyl', s * 0.62, 0.06, 0.35, 0.055, 2.05, 0.055, metal, { rx: Math.PI / 2, noEdge: true });
      for (const z of [0.85, -0.35]) mb.add('box', s * 0.44, 0.10, z, 0.30, 0.42, 0.07, metal, { noEdge: true, rz: s * 0.18 });
    }
    // nav lights + landing lamp
    mb.add('box', -0.54, 1.05, 0.15, 0.05, 0.09, 0.14, red, { noEdge: true });
    mb.add('box', 0.54, 1.05, 0.15, 0.05, 0.09, 0.14, 0x2fbf6a, { noEdge: true });
    mb.add('box', 0, 0.52, 1.52, 0.16, 0.10, 0.05, white, { noEdge: true });
    mb.add('box', 0, 1.86, -2.35, 0.05, 0.16, 0.10, red, { noEdge: true });
    const g = mb.build();

    // main rotor
    const rotor = new T.Group();
    rotor.position.set(0, 1.92, -0.05);
    const rmb = new MB();
    rmb.add('cyl24', 0, 0, 0, 0.13, 0.16, 0.13, dark, { noEdge: true });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      rmb.add('box', Math.cos(a) * 0.10, 0.10, Math.sin(a) * 0.10, 1.05, 0.035, 0.13, 0x2a2f36, { ry: a, noEdge: true });
    }
    rotor.add(rmb.build());
    g.add(rotor, tr);
    g.userData.rotor = rotor;
    g.userData.tail = tr;
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    g.scale.setScalar(0.62);
    return g;
  }

  const heli = buildHeli();
  heli.visible = false;
  scene.add(heli);

  // ---------------- flight state ------------------------------------
  const F = { on: false, x: 0, y: 0, z: 0, yaw: 0, speed: 0, lift: 0, land: 0 };

  // ---------------- UI ----------------------------------------------
  const btn = document.createElement('button');
  btn.id = 'fly-btn';
  btn.type = 'button';
  btn.textContent = '🚁 Fly';
  btn.style.cssText = 'position:fixed;left:14px;bottom:96px;z-index:30;padding:11px 16px;border-radius:12px;' +
    'border:1.5px solid rgba(30,36,43,.22);background:rgba(255,255,255,.94);font:700 13px system-ui;' +
    'color:#1e242b;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;touch-action:manipulation';
  document.body.appendChild(btn);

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
    return b;
  };
  mk('▲', 2, 1, 'up'); mk('◀', 1, 2, 'left'); mk('▼', 2, 2, 'down'); mk('▶', 3, 2, 'right');
  document.body.appendChild(pad);

  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:30;display:none;' +
    'background:rgba(30,36,43,.82);color:#fff;font:600 12px ui-monospace,monospace;padding:7px 14px;border-radius:999px';
  document.body.appendChild(hud);

  // ---------------- enter / exit ------------------------------------
  function board() {
    if (F.on) { land(); return; }
    const f = OC.where ? OC.where() : { tx: 0, tz: 0 };
    F.on = true; F.x = f.tx; F.z = f.tz; F.y = 0.6; F.yaw = 0; F.speed = 0; F.lift = 0;
    heli.visible = true;
    btn.textContent = '⤓ Land';
    pad.style.display = 'grid';
    hud.style.display = 'block';
  }
  function land() {
    F.on = false;
    btn.textContent = '🚁 Fly';
    pad.style.display = 'none';
    hud.style.display = 'none';
    heli.visible = false;
  }
  btn.addEventListener('click', board);

  // ---------------- per-frame ---------------------------------------
  let rotorA = 0, tailA = 0;
  OC.tick = function (dt) {
    if (!F.on) return;
    dt = Math.min(dt || 0.016, 0.05);
    const up = F.up || input.up || input.lookUp;
    const down = F.down || input.down || input.lookDown;
    const left = F.left || input.left;
    const right = F.right || input.right;

    // throttle + gravity
    F.lift += ((up ? 1 : 0) - (down ? 1 : 0)) * 9 * dt;
    F.lift -= F.lift * 1.6 * dt;
    F.lift = Math.max(-6, Math.min(9, F.lift));
    F.y += F.lift * dt;
    if (F.y < 0.55) { F.y = 0.55; F.lift = Math.max(0, F.lift); }

    // yaw
    F.yaw += ((left ? 1 : 0) - (right ? 1 : 0)) * 1.5 * dt;

    // forward speed builds with altitude, bleeds off near the ground
    const target = F.y > 1.2 ? 9 : 0;
    F.speed += (target - F.speed) * 1.4 * dt;
    F.x += Math.sin(F.yaw) * F.speed * dt;
    F.z += Math.cos(F.yaw) * F.speed * dt;

    // place the model
    const bob = Math.sin(performance.now() / 700) * 0.03;
    heli.position.set(F.x, F.y + bob, F.z);
    heli.rotation.set(-0.06 * (F.speed / 9), F.yaw, -0.10 * ((left ? 1 : 0) - (right ? 1 : 0)));
    rotorA += dt * (6 + F.lift * 1.2); tailA += dt * 26;
    heli.userData.rotor.rotation.y = rotorA;
    heli.userData.tail.rotation.x = tailA;

    // chase camera
    const back = 7.5 + F.speed * 0.35, up2 = 2.9;
    cam.position.set(F.x - Math.sin(F.yaw) * back, F.y + up2, F.z - Math.cos(F.yaw) * back);
    cam.lookAt(F.x + Math.sin(F.yaw) * 2.2, F.y + 0.9, F.z + Math.cos(F.yaw) * 2.2);

    hud.textContent = 'ALT ' + F.y.toFixed(0) + ' m   SPD ' + (F.speed * 6).toFixed(0) + ' km/h';
  };

  console.info('[flight] helicopter ready');
})();
