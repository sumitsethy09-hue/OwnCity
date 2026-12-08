/* ============================================================
   signals.js — one clean, realistic signal per junction
   A single mast-arm assembly per traffic post: slim pole, arm over
   the carriageway, three-lens head with visors and a yellow
   backplate, pedestrian box on the pole. Lamps are emissive and
   follow the game's own junction phase.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC || !OC.getChunks || !OC.sigPhaseAt) return;
  const LOW = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  if (LOW) { console.info('[signals] skipped on mobile'); return; }
  const T = OC.THREE, scene = OC.scene, TILE = OC.T;

  const RED = 0xd2352a, AMB = 0xe8a53a, GRN = 0x2fae5a;
  const matDark = new T.MeshStandardMaterial({ color: 0x23282d, roughness: 0.88, metalness: 0.15 });
  const matBack = new T.MeshStandardMaterial({ color: 0xd8b23a, roughness: 0.8 });
  const geoPole = new T.CylinderGeometry(0.055, 0.065, 2.7, 8);
  const geoArm = new T.CylinderGeometry(0.04, 0.045, 1.25, 8);
  const geoHead = new T.BoxGeometry(0.28, 0.80, 0.20);
  const geoLens = new T.SphereGeometry(0.075, 10, 8);
  const geoVisor = new T.BoxGeometry(0.19, 0.03, 0.11);
  const geoPlate = new T.BoxGeometry(0.40, 0.94, 0.03);
  const geoPed = new T.BoxGeometry(0.20, 0.34, 0.16);

  const heads = new Map(), live = new Set();

  function makeSignal(gx, gz, yaw) {
    const g = new T.Group();
    // pole on the kerb
    const pole = new T.Mesh(geoPole, matDark);
    pole.position.y = 1.35; pole.castShadow = true; g.add(pole);
    // arm reaching over the lane
    const arm = new T.Mesh(geoArm, matDark);
    arm.rotation.z = Math.PI / 2; arm.position.set(-0.62, 2.58, 0); g.add(arm);
    // head hanging at the arm end
    const head = new T.Group();
    head.position.set(-1.18, 2.10, 0);
    const plate = new T.Mesh(geoPlate, matBack);
    plate.position.z = -0.02; head.add(plate);
    const box = new T.Mesh(geoHead, matDark); box.castShadow = true; head.add(box);
    const lamps = [];
    [0.26, 0, -0.26].forEach((dy, i) => {
      const m = new T.Mesh(geoLens, new T.MeshStandardMaterial({
        color: 0x1a1a1a, emissive: 0x000000, emissiveIntensity: 0, roughness: 0.3
      }));
      m.position.set(0, dy, 0.11); head.add(m); lamps.push(m);
      const v = new T.Mesh(geoVisor, matDark);
      v.position.set(0, dy + 0.085, 0.155); head.add(v);
    });
    g.add(head);
    // pedestrian box lower on the pole
    const ped = new T.Mesh(geoPed, matDark);
    ped.position.set(0.16, 1.30, 0); g.add(ped);
    const pl = new T.Mesh(geoLens, new T.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0x000000, emissiveIntensity: 0 }));
    pl.position.set(0.16, 1.40, 0.09); pl.scale.setScalar(0.7); g.add(pl);

    g.position.set((gx + 0.5) * TILE, 0, (gz + 0.5) * TILE);
    g.rotation.y = yaw;
    scene.add(g);
    return { group: g, lamps, ped: pl, head };
  }

  function scan() {
    const chunks = OC.getChunks() || [];
    const posts = [];
    for (const ch of chunks) {
      const cells = ch && ch.cells; if (!cells) continue;
      for (const c of cells) if (c && c.b && c.b.kind === 'trafficpost') posts.push(c);
    }
    // keep a single signal per junction: drop posts sitting next to another
    live.clear();
    for (let i = 0; i < posts.length; i++) {
      const a = posts[i];
      let keep = true;
      for (let j = 0; j < posts.length; j++) {
        if (i === j) continue;
        const b = posts[j];
        const d = Math.abs(a.gx - b.gx) + Math.abs(a.gz - b.gz);
        if (d === 0) { if (j < i) keep = false; }
        else if (d <= 2) { if (j < i) keep = false; }
      }
      if (keep) live.add(a.gx + ',' + a.gz);
    }
    for (const key of live) {
      if (heads.has(key)) continue;
      const [gx, gz] = key.split(',').map(Number);
      // face the arm across the road
      const yaw = (Math.abs(gx * 7 + gz * 13) % 2) ? Math.PI / 2 : 0;
      heads.set(key, makeSignal(gx, gz, yaw));
    }
    for (const [key, h] of heads) {
      if (live.has(key)) continue;
      scene.remove(h.group);
      h.group.traverse(o => { if (o.material && o.material !== matDark && o.material !== matBack && o.material.dispose) o.material.dispose(); });
      heads.delete(key);
    }
  }

  function paint(lamps, st) {
    const order = ['r', 'y', 'g'];
    lamps.forEach((m, i) => {
      const on = order[i] === st;
      const col = i === 0 ? RED : i === 1 ? AMB : GRN;
      m.material.emissive.setHex(on ? col : 0x000000);
      m.material.emissiveIntensity = on ? 1.8 : 0;
      m.material.color.setHex(on ? col : 0x181818);
    });
  }

  let lastScan = 0;
  OC.tick = (function (prev) {
    return function (dt, now) {
      if (prev) prev(dt, now);
      const ts = now || performance.now();
      if (ts - lastScan > 1500) { lastScan = ts; scan(); }
      for (const [key, h] of heads) {
        const [gx, gz] = key.split(',').map(Number);
        const ph = OC.sigPhaseAt(gx, gz);
        const facingNS = Math.abs(h.group.rotation.y) < 0.1;
        paint(h.lamps, facingNS ? ph.ns : ph.ew);
        const walk = (facingNS ? ph.ns : ph.ew) === 'r';
        h.ped.material.emissive.setHex(walk ? GRN : RED);
        h.ped.material.emissiveIntensity = 1.2;
        h.ped.material.color.setHex(walk ? GRN : RED);
      }
    };
  })(OC.tick);

  console.info('[signals] one mast-arm signal per junction');
})();
