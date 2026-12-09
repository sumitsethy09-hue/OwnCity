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
    const body = 0x2f6fb0, body2 = 0x275f9a, dark = 0x22303f, glass = 0x9fd0e8,
          metal = 0x8f959c, white = 0xf2f2ec, red = 0xc0342c, gold = 0xd8b24a;
    // ---- fuselage: cabin, tapered nose, belly fairing
    mb.add('box', 0, 0.52, -0.05, 1.06, 0.92, 2.05, body);
    mb.add('taper', 0, 0.52, 1.00, 0.53, 0.58, 0.53, body, { rx: Math.PI / 2, noEdge: true });
    mb.add('dome', 0, 0.74, 1.50, 0.28, 0.26, 0.30, body, { noEdge: true });
    mb.add('box', 0, 0.40, 0.30, 0.92, 0.20, 1.60, body2, { noEdge: true });   // belly
    mb.add('box', 0, 1.44, -0.05, 1.02, 0.06, 1.95, body2, { noEdge: true });  // roof cap
    // ---- glazing: chin bubble, windscreen, door windows
    mb.add('box', 0, 0.86, 1.16, 0.80, 0.50, 0.05, glass, { glass: true, rx: -0.24 });
    mb.add('box', 0, 0.56, 1.52, 0.52, 0.22, 0.04, glass, { glass: true, rx: 0.55 });
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.43, 0.92, 0.52, 0.04, 0.40, 0.92, glass, { glass: true });
      mb.add('box', s * 0.43, 0.92, -0.42, 0.04, 0.36, 0.62, glass, { glass: true });
      mb.add('box', s * 0.545, 0.60, -0.15, 0.02, 0.70, 0.03, dark, { noEdge: true });
      mb.add('box', s * 0.555, 0.86, -0.05, 0.03, 0.05, 0.13, metal, { noEdge: true });
      mb.add('box', s * 0.545, 0.44, 0.42, 0.02, 0.03, 0.30, gold, { noEdge: true }); // stripe
      // skid legs + skids
      mb.add('cyl', s * 0.62, 0.06, 0.40, 0.052, 2.10, 0.052, metal, { rx: Math.PI / 2, noEdge: true });
      mb.add('cyl', s * 0.62, 0.06, -0.62, 0.05, 0.30, 0.05, metal, { rx: Math.PI / 2, noEdge: true });
      for (const z of [0.90, -0.40]) mb.add('box', s * 0.44, 0.10, z, 0.28, 0.42, 0.07, metal, { noEdge: true, rz: s * 0.16 });
      mb.add('box', s * 0.62, 0.06, 0.10, 0.09, 0.04, 0.26, 0x2a2f36, { noEdge: true }); // skid step
      // nav lights
      mb.add('box', s * 0.54, 1.06, 0.18, 0.05, 0.08, 0.12, s < 0 ? red : 0x2fbf6a, { noEdge: true });
    }
    // ---- engine deck, intakes, exhausts, transmission
    mb.add('box', 0, 1.50, -0.10, 0.64, 0.26, 1.10, body, { noEdge: true });
    mb.add('box', 0, 1.76, -0.15, 0.42, 0.10, 0.66, dark, { noEdge: true });
    mb.add('box', 0.24, 1.56, -0.30, 0.12, 0.16, 0.30, 0x1a222c, { noEdge: true });   // intake
    mb.add('box', -0.24, 1.56, -0.30, 0.12, 0.16, 0.30, 0x1a222c, { noEdge: true });
    mb.add('cyl', 0.20, 1.44, -0.66, 0.085, 0.30, 0.085, metal, { rx: Math.PI / 2, noEdge: true });
    mb.add('cyl', -0.20, 1.44, -0.66, 0.085, 0.30, 0.085, metal, { rx: Math.PI / 2, noEdge: true });
    mb.add('cyl', 0, 1.74, -0.02, 0.10, 0.16, 0.10, metal, { noEdge: true });          // mast base
    // ---- tail boom, fin, stabiliser, tail rotor guard
    mb.add('taper', 0, 0.84, -1.02, 0.21, 1.55, 0.21, body, { rx: Math.PI / 2, noEdge: true });
    mb.add('box', 0, 0.76, -2.62, 0.10, 0.74, 0.44, body, { noEdge: true });
    mb.add('box', 0, 0.50, -2.55, 0.64, 0.06, 0.24, body, { noEdge: true });
    mb.add('box', 0, 1.34, -2.56, 0.06, 0.30, 0.30, body2, { noEdge: true });
    mb.add('box', 0, 0.16, -2.30, 0.05, 0.30, 0.60, metal, { noEdge: true });          // tail skid
    mb.add('cyl', 0, 0.86, -1.70, 0.02, 0.24, 0.02, metal, { noEdge: true });          // antenna
    mb.add('cyl', 0.28, 1.10, 1.10, 0.012, 0.26, 0.012, 0x2a2f36, { noEdge: true });   // pitot
    // ---- searchlight + landing lamp + beacon
    mb.add('box', 0, 0.36, 1.28, 0.16, 0.12, 0.10, white, { noEdge: true });
    mb.add('dome', 0, 0.36, 1.36, 0.075, 0.06, 0.05, 0xfff4d0, { rx: Math.PI / 2, glass: true });
    mb.add('box', 0, 1.86, -2.36, 0.05, 0.14, 0.09, red, { noEdge: true });

    const g = mb.build();

    // ---- tail rotor
    const tr = new T.Group();
    tr.position.set(0.11, 0.98, -2.62);
    const tmb = new MB();
    tmb.add('cyl', 0, -0.05, 0, 0.05, 0.10, 0.05, dark, { rz: Math.PI / 2, noEdge: true });
    for (let i = 0; i < 2; i++) tmb.add('box', 0, -0.02, -0.02, 0.03, 0.64, 0.07, dark, { rx: i * Math.PI / 2, noEdge: true });
    tr.add(tmb.build());

    // ---- main rotor: hub, grips, four tapered blades
    const rotor = new T.Group();
    rotor.position.set(0, 1.90, -0.02);
    const rmb = new MB();
    rmb.add('cyl24', 0, 0, 0, 0.12, 0.14, 0.12, dark, { noEdge: true });
    rmb.add('cyl24', 0, 0.14, 0, 0.06, 0.06, 0.06, metal, { noEdge: true });
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2;
      const cx = Math.cos(a), cz = Math.sin(a);
      rmb.add('box', cx * 0.16, 0.09, cz * 0.16, 0.22, 0.05, 0.09, metal, { ry: a, noEdge: true });      // grip
      rmb.add('box', cx * 0.78, 0.10, cz * 0.78, 1.10, 0.028, 0.14, 0x2a2f36, { ry: a, noEdge: true }); // blade
      rmb.add('box', cx * 1.30, 0.10, cz * 1.30, 0.16, 0.028, 0.10, 0x2a2f36, { ry: a, noEdge: true }); // tip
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

  const F = { on: false, x: 0, y: 0, z: 0, yaw: 0, speed: 0, lift: 0 };

  // ---------------- UI: menu entry + panel ---------------------------
  const panel = document.createElement('div');
  panel.className = 'modal-backdrop';
  panel.id = 'modal-heli';
  panel.innerHTML =
    '<div class="modal-box">' +
    '<div class="modal-head"><h3>Air Charter</h3>' +
    '<button class="ui-btn" onclick="document.getElementById(\'modal-heli\').classList.remove(\'open\')">Close</button></div>' +
    '<div class="modal-body">' +
    '<div style="font-size:12px;color:#57606a;line-height:1.5;margin-bottom:10px;">' +
    'A four-blade light helicopter is kept fuelled on the apron. Take off, fly over the city and set down anywhere flat.' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;margin-bottom:12px;">' +
    '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>▲ / W</b><br>Climb</div>' +
    '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>▼ / S</b><br>Descend</div>' +
    '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>◀ ▶</b><br>Turn</div>' +
    '<div style="background:#f6f4ee;border-radius:10px;padding:9px 11px;"><b>⤓ Land</b><br>Step out</div>' +
    '</div>' +
    '<button class="ui-btn primary" id="heli-go" style="width:100%;padding:12px;font-size:13px;">Board helicopter</button>' +
    '</div></div>';
  document.body.appendChild(panel);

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
    if (F.on) return;
    const f = OC.where ? OC.where() : { tx: 0, tz: 0 };
    F.on = true; F.x = f.tx; F.z = f.tz; F.y = 0.6; F.yaw = 0; F.speed = 0; F.lift = 0;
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
    heli.visible = false;
  }
  landBtn.addEventListener('click', land);
  panel.querySelector('#heli-go').addEventListener('click', board);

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
  OC.tick = function (dt) {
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

  console.info('[flight] helicopter + air charter ready');
})();
