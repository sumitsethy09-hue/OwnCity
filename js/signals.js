/* ============================================================
   signals.js — working four-way traffic lights
   Reads the game's own signal phase for each junction and drives
   real emissive lamps on every traffic post, so traffic and the
   player both see red / amber / green from any direction.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.getChunks || !OC.sigPhaseAt) return;
  const T = OC.THREE, scene = OC.scene, TILE = OC.T;

  const housingGeo = new T.BoxGeometry(0.26, 0.78, 0.22);
  const lampGeo = new T.SphereGeometry(0.085, 10, 8);
  const hoodGeo = new T.BoxGeometry(0.20, 0.04, 0.10);
  const matHousing = new T.MeshStandardMaterial({ color: 0x191d21, roughness: 0.92, metalness: 0.1 });

  const RED = 0xd2352a, AMB = 0xe8a53a, GRN = 0x2fae5a;

  const heads = new Map();          // key -> {group, lamps:{ns:[],ew:[]}}
  const live = new Set();

  function makeHead(gx, gz, angle) {
    const g = new T.Group();
    const h = new T.Mesh(housingGeo, matHousing);
    h.position.y = 2.05; h.castShadow = true;
    g.add(h);
    const lamps = { ns: [], ew: [] };
    [0.26, 0, -0.26].forEach((dy, i) => {
      const m = new T.Mesh(lampGeo, new T.MeshStandardMaterial({
        color: 0x1a1a1a, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.35
      }));
      m.position.set(0, 2.05 + dy, 0.115);
      g.add(m);
      const hd = new T.Mesh(hoodGeo, matHousing);
      hd.position.set(0, 2.05 + dy + 0.10, 0.16);
      g.add(hd);
      lamps.ns.push(m); lamps.ew.push(m);
    });
    // pole + arm so it reads as a real mast from any side
    const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 2.9, 8), matHousing);
    pole.position.y = 1.45; g.add(pole);
    const arm = new T.Mesh(new T.CylinderGeometry(0.042, 0.042, 0.62, 8), matHousing);
    arm.rotation.z = Math.PI / 2; arm.position.set(-0.30, 2.62, 0); g.add(arm);

    const x = (gx + 0.5) * TILE, z = (gz + 0.5) * TILE;
    const r = TILE * 0.44;
    g.position.set(x + Math.sin(angle) * r, 0, z + Math.cos(angle) * r);
    g.rotation.y = angle;
    scene.add(g);
    return { group: g, lamps };
  }

  function scan() {
    const chunks = OC.getChunks() || [];
    live.clear();
    for (const ch of chunks) {
      const cells = ch && ch.cells; if (!cells) continue;
      for (const c of cells) {
        if (!c || !c.b || c.b.kind !== 'trafficpost') continue;
        live.add(c.gx + ',' + c.gz);
      }
    }
    // create missing heads: one facing each of the four approaches
    for (const key of live) {
      if (heads.has(key)) continue;
      const [gx, gz] = key.split(',').map(Number);
      const set = [];
      for (let i = 0; i < 4; i++) set.push(makeHead(gx, gz, i * Math.PI / 2));
      heads.set(key, set);
    }
    // drop heads whose post is gone
    for (const [key, set] of heads) {
      if (live.has(key)) continue;
      set.forEach(h => { scene.remove(h.group); h.group.traverse(o => { if (o.material && o.material.dispose && o !== matHousing) o.material.dispose(); }); });
      heads.delete(key);
    }
  }

  function paint(lamps, state) {
    const order = ['r', 'y', 'g'];
    lamps.forEach((m, i) => {
      const on = order[i] === state;
      const col = i === 0 ? RED : i === 1 ? AMB : GRN;
      m.material.emissive.setHex(on ? col : 0x000000);
      m.material.emissiveIntensity = on ? 1.6 : 0;
      m.material.color.setHex(on ? col : 0x1a1a1a);
    });
  }

  let t0 = performance.now(), lastScan = 0;
  OC.tick = (function (prev) {
    return function (dt, now) {
      if (prev) prev(dt, now);
      const ts = now || performance.now();
      if (ts - lastScan > 1200) { lastScan = ts; scan(); }
      for (const [key, set] of heads) {
        const [gx, gz] = key.split(',').map(Number);
        const ph = OC.sigPhaseAt(gx, gz);
        set.forEach((h, i) => {
          // heads facing N/S follow the north-south phase, E/W the other
          const st = (i % 2 === 0) ? ph.ns : ph.ew;
          paint(h.lamps.ns, st);
        });
      }
    };
  })(OC.tick);

  console.info('[signals] four-way lights active');
})();
