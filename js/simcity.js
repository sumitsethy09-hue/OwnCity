/* ============================================================
   simcity.js — SimCity-style architecture pass
   Loaded after buildings.js and replaces the low, plain blocks with
   proper city fabric: glass towers with setbacks, shop fronts with
   awnings and signboards, balconied apartment slabs, rooftop plant,
   civic buildings with porticos and domes. Heights and colours come
   from the building seed, so no two neighbours look the same.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const { B } = OC;
  const rp = OC.rp;
  const PI = Math.PI;

  // ---------- palette ----------
  const sh = (c, k) => {
    const r = Math.min(255, Math.round(((c >> 16) & 255) * k));
    const g = Math.min(255, Math.round(((c >> 8) & 255) * k));
    const b = Math.min(255, Math.round((c & 255) * k));
    return (r << 16) | (g << 8) | b;
  };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  const GLASS = [0x8fb6cc, 0x9dc3d6, 0x7fa8c4, 0xa8c8d8, 0x6f9ec0, 0xbfd6e2];
  const TRIM = [0xf2efe6, 0xe8e2d2, 0xffffff, 0xd8d2c2];
  const SIGN = [0xd94f3d, 0x2f6fb0, 0xe0a92b, 0x2f8f6a, 0xb04a8a, 0xe07a3f];
  const CONC = 0xb8b2a6, STEEL = 0x8f979e, DARK = 0x3a4048;

  // ---------- shared parts ----------
  // horizontal glass band with spandrel above and below (curtain wall)
  function curtain(mb, w, d, y, floors, fh, glass, frame, inset) {
    inset = inset || 0;
    const gw = w - inset, gd = d - inset;
    for (let f = 0; f < floors; f++) {
      const yb = y + f * fh;
      mb.add('box', 0, yb, 0, gw, fh * 0.62, gd, glass, { noEdge: true });
      mb.add('box', 0, yb + fh * 0.62, 0, gw + 0.03, fh * 0.38, gd + 0.03, frame, { noEdge: true });
      // vertical mullions on the two visible faces
      const n = Math.max(2, Math.round(gw / 0.42));
      for (let i = 1; i < n; i++) {
        const x = -gw / 2 + (i * gw) / n;
        mb.add('box', x, yb, gd / 2 + 0.008, 0.035, fh * 0.62, 0.02, frame, { noEdge: true });
        mb.add('box', x, yb, -gd / 2 - 0.008, 0.035, fh * 0.62, 0.02, frame, { noEdge: true });
      }
      const m = Math.max(2, Math.round(gd / 0.42));
      for (let i = 1; i < m; i++) {
        const z = -gd / 2 + (i * gd) / m;
        mb.add('box', gw / 2 + 0.008, yb, z, 0.02, fh * 0.62, 0.035, frame, { noEdge: true });
        mb.add('box', -gw / 2 - 0.008, yb, z, 0.02, fh * 0.62, 0.035, frame, { noEdge: true });
      }
    }
  }

  // punched windows in rows — brick / plaster buildings
  function punched(mb, w, d, y, floors, fh, glass, frame, cols) {
    cols = cols || Math.max(2, Math.round(w / 0.62));
    for (let f = 0; f < floors; f++) {
      const yc = y + f * fh + fh * 0.52;
      for (let c = 0; c < cols; c++) {
        const x = -w / 2 + ((c + 0.5) * w) / cols;
        mb.win(x, yc, d / 2 + 0.012, w / cols * 0.52, fh * 0.46, 0, glass);
        mb.win(x, yc, -d / 2 - 0.012, w / cols * 0.52, fh * 0.46, 1, glass);
      }
      for (let c = 0; c < Math.max(2, Math.round(d / 0.62)); c++) {
        const z = -d / 2 + ((c + 0.5) * d) / Math.max(2, Math.round(d / 0.62));
        mb.win(w / 2 + 0.012, yc, z, d / Math.max(2, Math.round(d / 0.62)) * 0.52, fh * 0.46, 2, glass);
        mb.win(-w / 2 - 0.012, yc, z, d / Math.max(2, Math.round(d / 0.62)) * 0.52, fh * 0.46, 3, glass);
      }
      if (f < floors - 1) mb.add('box', 0, y + (f + 1) * fh - 0.05, 0, w + 0.05, 0.06, d + 0.05, frame, { noEdge: true });
    }
  }

  // balconies all round a slab block
  function balconies(mb, w, d, y, floors, fh, col, rail) {
    for (let f = 1; f < floors; f++) {
      const yb = y + f * fh;
      for (const s of [-1, 1]) {
        mb.add('box', 0, yb, s * (d / 2 + 0.16), w - 0.1, 0.06, 0.30, col, { noEdge: true });
        mb.add('box', 0, yb + 0.36, s * (d / 2 + 0.30), w - 0.1, 0.04, 0.03, rail, { noEdge: true });
        mb.add('box', 0, yb + 0.18, s * (d / 2 + 0.30), w - 0.1, 0.03, 0.025, rail, { noEdge: true });
        for (let i = 0; i <= 6; i++) mb.add('box', -(w - 0.1) / 2 + (i * (w - 0.1)) / 6, yb + 0.06, s * (d / 2 + 0.30), 0.02, 0.3, 0.02, rail, { noEdge: true });
      }
    }
  }

  // parapet + rooftop plant: tanks, AC, antenna, stair bulkhead
  function rooftop(mb, w, d, y, r, pal) {
    const t = 0.09;
    for (const s of [-1, 1]) {
      mb.add('box', 0, y, s * (d / 2 - t / 2), w, 0.28, t, pal, { noEdge: true });
      mb.add('box', s * (w / 2 - t / 2), y, 0, t, 0.28, d, pal, { noEdge: true });
    }
    mb.add('box', 0, y + 0.28, d / 2 - t / 2, w + 0.04, 0.05, t + 0.04, sh(pal, 1.15), { noEdge: true });
    mb.add('box', 0, y + 0.28, -d / 2 + t / 2, w + 0.04, 0.05, t + 0.04, sh(pal, 1.15), { noEdge: true });
    mb.add('box', 0, y, 0, w - 0.12, 0.03, d - 0.12, sh(pal, 0.92), { noEdge: true });
    // stair bulkhead
    const bx = (r() - 0.5) * (w * 0.3), bz = (r() - 0.5) * (d * 0.3);
    mb.add('box', bx, y, bz, 0.52, 0.5, 0.46, sh(pal, 1.04));
    mb.add('box', bx, y + 0.5, bz, 0.58, 0.05, 0.52, sh(pal, 1.16), { noEdge: true });
    // water tanks
    const tk = 1 + ((r() * 2) | 0);
    for (let i = 0; i < tk; i++) {
      const x = -w / 2 + 0.35 + r() * (w - 0.7), z = -d / 2 + 0.35 + r() * (d - 0.7);
      mb.add('cyl', x, y + 0.03, z, 0.16, 0.32, 0.16, 0x4a4f55);
      mb.add('cyl', x, y + 0.35, z, 0.17, 0.03, 0.17, 0x6a7078, { noEdge: true });
    }
    // AC boxes
    for (let i = 0; i < 2; i++) {
      const x = -w / 2 + 0.3 + r() * (w - 0.6), z = -d / 2 + 0.3 + r() * (d - 0.6);
      mb.add('box', x, y + 0.03, z, 0.3, 0.2, 0.24, 0x9aa0a6, { noEdge: true });
    }
    // antenna on the taller ones
    if (r() > 0.55) {
      mb.add('cyl', bx + 0.2, y + 0.55, bz, 0.02, 0.9 + r() * 0.7, 0.02, STEEL, { noEdge: true });
      mb.add('box', bx + 0.2, y + 1.3, bz, 0.18, 0.03, 0.03, 0xd94f3d, { noEdge: true });
    }
  }

  // shop front: glazed ground floor, awning, signboard
  function shopFront(mb, w, d, h, glass, awning, sign) {
    mb.add('box', 0, 0, 0, w + 0.02, h, d + 0.02, glass, { noEdge: true });
    const n = Math.max(2, Math.round(w / 0.55));
    for (let i = 1; i < n; i++) mb.add('box', -w / 2 + (i * w) / n, 0, d / 2 + 0.012, 0.04, h, 0.03, 0xf0f0ea, { noEdge: true });
    mb.add('box', 0, h, 0, w + 0.06, 0.07, d + 0.06, 0xf0ece0, { noEdge: true });
    // awning over the pavement side
    mb.add('box', 0, h - 0.02, d / 2 + 0.22, w - 0.1, 0.05, 0.46, awning, { noEdge: true });
    mb.add('box', 0, h - 0.14, d / 2 + 0.44, w - 0.1, 0.12, 0.03, sh(awning, 0.86), { noEdge: true });
    // signboard
    if (sign) {
      mb.add('box', 0, h + 0.09, d / 2 + 0.03, w * 0.72, 0.26, 0.06, sign);
      mb.add('box', 0, h + 0.13, d / 2 + 0.07, w * 0.5, 0.1, 0.02, 0xfff3c4, { noEdge: true });
    }
  }

  // rooftop billboard: frame, bright face and a spot of neon
  function billboard(mb, w, d, y, r) {
    const col = pick(r, SIGN), bw = 1.2 + r() * 0.6, bh = 0.5 + r() * 0.3;
    for (const s of [-1, 1]) mb.add('box', s * bw * 0.32, y, -d * 0.1, 0.06, bh + 0.55, 0.06, STEEL, { noEdge: true });
    mb.add('box', 0, y + 0.5, -d * 0.1, bw, bh, 0.07, col);
    mb.add('box', 0, y + 0.58, -d * 0.1 + 0.045, bw * 0.82, bh * 0.34, 0.02, 0xfff4c8, { noEdge: true });
    mb.add('box', 0, y + 0.5 + bh, -d * 0.1, bw + 0.06, 0.05, 0.1, sh(col, 0.7), { noEdge: true });
  }

  // stepped tower: three tiers with terraces between
  function tiered(mb, r, w0, d0, tiers, glass, frame) {
    let w = w0, d = d0, y = 0;
    for (let t = 0; t < tiers; t++) {
      const h = 1.6 + r() * 1.4 + (t === tiers - 1 ? 1.1 : 0);
      mb.add('box', 0, y, 0, w, h, d, frame);
      const fl = Math.max(2, Math.round(h / 0.95));
      curtain(mb, w - 0.14, d - 0.14, y + 0.25, fl - 1, (h - 0.25) / Math.max(1, fl - 1), glass, sh(frame, 0.94), 0);
      // terrace slab
      mb.add('box', 0, y + h, 0, w + 0.12, 0.07, d + 0.12, sh(frame, 1.1), { noEdge: true });
      y += h + 0.07;
      w -= 0.34 + r() * 0.1; d -= 0.3 + r() * 0.1;
      if (w < 1.1 || d < 1.0) break;
    }
    return { y: y, w: w + 0.34, d: d + 0.3 };
  }

  // ============ RESIDENTIAL ============
  B.house = (mb, r, th, o) => {
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    const w = 1.9 + r() * 0.32, d = 1.6 + r() * 0.28;
    const floors = 1 + (r() > 0.55 ? 1 : 0);
    const fh = 0.98 + r() * 0.14, h = 0.3 + floors * fh;
    o.wall = wc;
    const trim = sh(wc, 1.16), frame = 0xf6f2e6;
    mb.add('box', 0, 0, 0, w + 0.1, 0.18, d + 0.1, 0xb9ab92);
    mb.add('box', 0, 0.18, 0, w, h, d, wc);
    punched(mb, w, d, 0.3, floors, fh, 0x9fc0d2, frame);
    mb.add('box', 0, h + 0.18, 0, w + 0.08, 0.08, d + 0.08, trim, { noEdge: true });
    // pitched roof
    mb.add('prism', 0, h + 0.26, 0, w + 0.3, 0.7 + r() * 0.25, d + 0.26, rc);
    mb.add('box', w * 0.24, h + 0.7, -d * 0.16, 0.16, 0.55, 0.16, 0x8f5a46);
    // door + step + porch light
    mb.add('box', 0, 0.18, d / 2 + 0.02, 0.4, 0.66, 0.06, 0x5a3a2a, { noEdge: true });
    mb.add('box', 0, 0.18, d / 2 + 0.13, 0.6, 0.06, 0.24, 0xc9bba2, { noEdge: true });
    mb.add('box', 0.42, 0.7, d / 2 + 0.06, 0.08, 0.08, 0.06, 0xffe9a8, { noEdge: true });
    // garden wall + gate
    if (r() > 0.35) {
      mb.add('box', 0, 0.18, d / 2 + 0.5, w + 0.2, 0.3, 0.06, sh(wc, 0.9), { noEdge: true });
      mb.add('box', -w * 0.18, 0.18, d / 2 + 0.5, 0.4, 0.34, 0.08, 0x6b7f5a, { noEdge: true });
    }
  };

  B.villa = (mb, r, th, o) => {
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    const w = 2.15 + r() * 0.3, d = 1.85 + r() * 0.25;
    const floors = 2 + (r() > 0.6 ? 1 : 0);
    const fh = 1.0 + r() * 0.1, h = floors * fh;
    o.wall = wc;
    const trim = sh(wc, 1.14), frame = 0xfbf7ec;
    mb.add('box', 0, 0, 0, w + 0.12, 0.2, d + 0.12, 0xb9ab92);
    mb.add('box', 0, 0.2, 0, w, h, d, wc);
    punched(mb, w, d, 0.2, floors, fh, 0x9fc0d2, frame, 3);
    balconies(mb, w - 0.15, d, 0.2, floors, fh, trim, 0xe9e4d6);
    // double-height entrance portico
    mb.add('box', 0, 0.2, d / 2 + 0.02, 0.7, 1.1, 0.08, 0x4a3326, { noEdge: true });
    mb.add('box', 0, 1.3, d / 2 + 0.24, 1.1, 0.1, 0.5, trim, { noEdge: true });
    for (const s of [-1, 1]) mb.add('box', s * 0.5, 0.2, d / 2 + 0.42, 0.09, 1.1, 0.09, trim, { noEdge: true });
    // flat roof + planter
    mb.add('box', 0, h + 0.2, 0, w + 0.1, 0.1, d + 0.1, trim, { noEdge: true });
    mb.add('box', w * 0.2, h + 0.3, -d * 0.15, 0.5, 0.2, 0.4, 0x4f7a3f, { noEdge: true });
    mb.add('box', -w * 0.24, h + 0.3, -d * 0.1, 0.34, 0.18, 0.34, 0x9aa0a6, { noEdge: true });
    // driveway
    mb.add('box', 0, 0, d / 2 + 0.62, w * 0.7, 0.03, 0.7, 0x9c968a, { noEdge: true });
  };

  B.apartment = (mb, r, th, o) => {
    const wc = rp(r, th.wall);
    const w = 2.1 + r() * 0.25, d = 1.85 + r() * 0.2;
    const floors = 4 + ((r() * 7) | 0);
    const fh = 0.92 + r() * 0.08, h = floors * fh + 0.25;
    o.wall = wc;
    const trim = sh(wc, 1.15), glass = pick(r, GLASS);
    mb.add('box', 0, 0, 0, w + 0.14, 0.22, d + 0.14, CONC);
    mb.add('box', 0, 0.22, 0, w, h, d, wc);
    punched(mb, w, d, 0.22, floors, fh, glass, trim, 3);
    balconies(mb, w - 0.2, d, 0.22, floors, fh, trim, 0xdad4c6);
    // ground floor lobby
    mb.add('box', 0, 0.22, d / 2 + 0.02, 0.66, 0.72, 0.07, glass, { noEdge: true });
    mb.add('box', 0, 0.94, d / 2 + 0.22, 1.0, 0.08, 0.42, trim, { noEdge: true });
    rooftop(mb, w, d, 0.22 + h, r, sh(wc, 1.08));
  };

  // ============ COMMERCIAL ============
  B.office = (mb, r, th, o) => {
    const frame = rp(r, TRIM), glass = pick(r, GLASS);
    o.wall = frame;
    const w = 2.0 + r() * 0.25, d = 1.85 + r() * 0.2;
    const tiers = 3 + ((r() * 2) | 0);
    // podium with a shop arcade
    mb.add('box', 0, 0, 0, w + 0.16, 0.24, d + 0.16, CONC);
    shopFront(mb, w - 0.1, d - 0.1, 0.95, glass, pick(r, SIGN), r() > 0.5 ? pick(r, SIGN) : 0);
    const top = tiered(mb, r, w, d, tiers, glass, frame);
    rooftop(mb, Math.max(1.0, top.w - 0.3), Math.max(0.95, top.d - 0.3), top.y, r, sh(frame, 1.05));
    if (r() > 0.35) billboard(mb, w, d, top.y + 0.05, r);
  };

  B.business = (mb, r, th, o) => {
    const wc = rp(r, [0xe9e3d6, 0xf0e6d2, 0xdfe4e8, 0xe8dcc4]), glass = pick(r, GLASS);
    const w = 2.15 + r() * 0.2, d = 1.9 + r() * 0.2, floors = 3 + ((r() * 5) | 0);
    const fh = 0.95, h = floors * fh + 0.3;
    o.wall = wc;
    mb.add('box', 0, 0, 0, w + 0.1, 0.2, d + 0.1, CONC);
    mb.add('box', 0, 0.2, 0, w, h, d, wc);
    punched(mb, w, d, 0.2, floors, fh, glass, 0xf6f2e6, 3);
    mb.add('box', 0, 0.2 + h, 0, w + 0.14, 0.12, d + 0.14, 0x8a5a46, { noEdge: true });
    shopFront(mb, w - 0.3, d - 0.05, 0.85, glass, pick(r, SIGN), pick(r, SIGN));
    rooftop(mb, w, d, 0.2 + h + 0.12, r, sh(wc, 1.06));
    if (r() > 0.45) billboard(mb, w, d, 0.2 + h + 0.2, r);
  };

  B.mall = (mb, r, th, o) => {
    o.wall = 0xe6e9ee;
    const w = 2.62, d = 2.2, glass = 0x9dc3d6, sign = pick(r, SIGN);
    mb.add('box', 0, 0, 0, w + 0.1, 0.22, d + 0.1, CONC);
    // two storeys of glazing behind a frame
    mb.add('box', 0, 0.22, 0, w, 1.75, d, 0xe6e9ee);
    curtain(mb, w - 0.1, d - 0.1, 0.34, 2, 0.82, glass, 0xf2f4f6, 0);
    mb.add('box', 0, 1.97, 0, w + 0.16, 0.14, d + 0.16, 0xcdd4dc, { noEdge: true });
    // entrance canopy + big sign
    mb.add('box', 0, 1.0, d / 2 + 0.3, 1.5, 0.09, 0.62, sign, { noEdge: true });
    mb.add('box', 0, 2.11, d / 2 - 0.02, w * 0.66, 0.34, 0.07, sign);
    mb.add('box', 0, 2.17, d / 2 + 0.03, w * 0.44, 0.14, 0.03, 0xfff6cf, { noEdge: true });
    // roof plant + skylight
    rooftop(mb, w, d, 2.11, r, 0xd6dae0);
    billboard(mb, w, d, 2.2, r);
    mb.add('box', 0, 2.11, 0, w * 0.5, 0.06, d * 0.42, 0x8fb6cc, { noEdge: true });
  };

  B.bank = (mb, r, th, o) => {
    o.wall = 0xece6d6;
    const w = 2.3, d = 2.0, h = 1.9;
    mb.add('box', 0, 0, 0, w + 0.2, 0.24, d + 0.2, 0xd8cfba);
    mb.add('box', 0, 0.24, 0, w, h, d, 0xece6d6);
    // colonnade
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + 0.28 + i * ((w - 0.56) / 3);
      mb.add('cyl24', x, 0.24, d / 2 + 0.16, 0.1, h - 0.1, 0.1, 0xf6f2e6);
      mb.add('box', x, 0.24 + h - 0.12, d / 2 + 0.16, 0.26, 0.08, 0.26, 0xe4dbc6, { noEdge: true });
    }
    mb.add('box', 0, 0.24 + h, 0, w + 0.3, 0.1, d + 0.3, 0xf6f2e6, { noEdge: true });
    mb.add('box', 0, 0.24 + h + 0.1, 0, w * 0.7, 0.36, d * 0.7, 0xece6d6);
    mb.add('prism', 0, 0.24 + h + 0.46, 0, w * 0.7, 0.3, d * 0.7, 0xd8cfba);
    // vault door + sign
    mb.add('box', 0, 0.24, d / 2 + 0.02, 0.8, 0.9, 0.06, 0x6b7078, { noEdge: true });
    mb.add('box', 0, 1.5, d / 2 + 0.06, w * 0.5, 0.22, 0.05, 0x2f6fb0);
    punched(mb, w, d, 0.24, 2, 0.8, 0x9dc3d6, 0xf6f2e6, 4);
  };

  B.cinema = (mb, r, th, o) => {
    o.wall = 0x2f3440;
    const w = 2.4, d = 2.05, sign = pick(r, [0xd94f3d, 0xe0a92b, 0xb04a8a]);
    mb.add('box', 0, 0, 0, w + 0.1, 0.2, d + 0.1, 0x8f959b);
    mb.add('box', 0, 0.2, 0, w, 1.5, d, 0x2f3440);
    mb.add('box', 0, 1.7, 0, w + 0.12, 0.12, d + 0.12, 0x1f242e, { noEdge: true });
    // glowing marquee over the entrance
    mb.add('box', 0, 1.15, d / 2 + 0.24, w * 0.8, 0.5, 0.42, sign);
    mb.add('box', 0, 1.24, d / 2 + 0.46, w * 0.62, 0.32, 0.03, 0xfff0b0, { noEdge: true });
    for (let i = 0; i < 6; i++) mb.add('box', -w * 0.36 + i * (w * 0.72 / 5), 1.15, d / 2 + 0.46, 0.05, 0.06, 0.04, 0xfffbe0, { noEdge: true });
    // posters + doors
    for (const s of [-1, 1]) mb.add('box', s * w * 0.36, 0.5, d / 2 + 0.03, 0.4, 0.6, 0.05, 0xf1e6c8, { noEdge: true });
    mb.add('box', 0, 0.2, d / 2 + 0.03, 0.9, 0.85, 0.06, 0x1b2028, { noEdge: true });
    mb.add('box', 0, 0.2, d / 2 + 0.16, 1.1, 0.05, 0.3, 0x1b2028, { noEdge: true });
    rooftop(mb, w, d, 1.82, r, 0x3a4048);
  };

  B.hotel = (mb, r, th, o) => {
    const frame = rp(r, TRIM), glass = pick(r, GLASS);
    o.wall = frame;
    const w = 2.15, d = 1.9, floors = 4 + ((r() * 5) | 0), fh = 0.9, h = floors * fh + 0.3;
    mb.add('box', 0, 0, 0, w + 0.16, 0.24, d + 0.16, CONC);
    mb.add('box', 0, 0.24, 0, w, h, d, frame);
    punched(mb, w, d, 0.24, floors, fh, glass, sh(frame, 0.95), 3);
    balconies(mb, w - 0.24, d, 0.24, floors, fh, sh(frame, 1.1), 0xe4ded0);
    shopFront(mb, w - 0.4, d - 0.06, 0.9, glass, pick(r, SIGN), pick(r, SIGN));
    mb.add('box', 0, 0.24 + h, 0, w + 0.16, 0.1, d + 0.16, sh(frame, 0.9), { noEdge: true });
    rooftop(mb, w, d, 0.34 + h, r, sh(frame, 1.04));
  };

  // ============ CIVIC ============
  B.hospital = (mb, r, th, o) => {
    o.wall = 0xeef1f2;
    const w = 2.4, d = 2.05, floors = 2 + ((r() * 2) | 0), fh = 0.95, h = floors * fh + 0.3;
    mb.add('box', 0, 0, 0, w + 0.14, 0.22, d + 0.14, CONC);
    mb.add('box', 0, 0.22, 0, w, h, d, 0xeef1f2);
    punched(mb, w, d, 0.22, floors, fh, 0xa8c8d8, 0xd8dde2, 4);
    // red cross on the roof
    mb.add('box', 0, 0.22 + h, 0, w + 0.1, 0.09, d + 0.1, 0xd8dde2, { noEdge: true });
    mb.add('box', 0, 0.22 + h + 0.09, 0, 0.16, 0.62, 0.16, 0xd23c3c, { noEdge: true });
    mb.add('box', 0, 0.22 + h + 0.09, 0, 0.5, 0.18, 0.16, 0xd23c3c, { noEdge: true });
    // ambulance canopy
    mb.add('box', 0, 1.15, d / 2 + 0.3, 1.2, 0.08, 0.55, 0xf2f4f6, { noEdge: true });
    for (const s of [-1, 1]) mb.add('box', s * 0.55, 0.22, d / 2 + 0.5, 0.07, 0.95, 0.07, 0xc8ced4, { noEdge: true });
    mb.add('box', 0, 0.22, d / 2 + 0.02, 0.9, 0.85, 0.05, 0x9dc3d6, { noEdge: true });
    rooftop(mb, w, d, 0.31 + h, r, 0xdfe4e8);
  };

  B.school = (mb, r, th, o) => {
    o.wall = 0xe8dcc0;
    const w = 2.3, d = 1.95, h = 1.5;
    mb.add('box', 0, 0, 0, w + 0.12, 0.2, d + 0.12, 0xc9bba2);
    mb.add('box', 0, 0.2, 0, w, h, d, 0xe8dcc0);
    punched(mb, w, d, 0.2, 2, 0.72, 0x9dc3d6, 0xf6f2e6, 5);
    mb.add('box', 0, 0.2 + h, 0, w + 0.16, 0.1, d + 0.16, 0xb0553f, { noEdge: true });
    // bell tower
    mb.add('box', w * 0.3, 0.2 + h + 0.1, -d * 0.2, 0.42, 0.62, 0.42, 0xe8dcc0);
    mb.add('prism', w * 0.3, 0.92 + h, -d * 0.2, 0.52, 0.4, 0.52, 0xb0553f);
    mb.add('box', 0, 0.2, d / 2 + 0.02, 0.7, 0.8, 0.06, 0x6b4a34, { noEdge: true });
    mb.add('box', 0, 0.2, d / 2 + 0.16, 1.0, 0.05, 0.3, 0xd8cfba, { noEdge: true });
    rooftop(mb, w, d, 0.3 + h, r, 0xdcd0b4);
  };

  B.police = (mb, r, th, o) => {
    o.wall = 0xdfe4ea;
    const w = 2.2, d = 1.9, h = 1.7;
    mb.add('box', 0, 0, 0, w + 0.12, 0.2, d + 0.12, CONC);
    mb.add('box', 0, 0.2, 0, w, h, d, 0xdfe4ea);
    punched(mb, w, d, 0.2, 2, 0.8, 0x8fb6cc, 0xf2f4f6, 3);
    mb.add('box', 0, 0.2 + h, 0, w + 0.14, 0.1, d + 0.14, 0xc8ced4, { noEdge: true });
    // blue beacon
    mb.add('cyl', 0, 0.3 + h, 0, 0.07, 0.1, 0.07, 0x2a5aff, { noEdge: true });
    mb.add('box', 0, 0.2 + h + 0.1, 0, 0.5, 0.26, 0.06, 0x2f6fb0, { noEdge: true });
    mb.add('box', 0, 0.2, d / 2 + 0.02, 0.8, 0.8, 0.06, 0x9dc3d6, { noEdge: true });
    rooftop(mb, w, d, 0.3 + h, r, 0xdfe4ea);
  };

  B.court = (mb, r, th, o) => {
    o.wall = 0xf2ece0;
    const w = 2.5, d = 2.1, h = 2.0;
    mb.add('box', 0, 0, 0, w + 0.2, 0.3, d + 0.2, 0xd8cfba);
    mb.add('box', 0, 0.3, 0, w, h, d, 0xf2ece0);
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + 0.3 + i * ((w - 0.6) / 4);
      mb.add('cyl24', x, 0.3, d / 2 + 0.18, 0.11, h - 0.2, 0.11, 0xfffbf0);
    }
    mb.add('box', 0, 0.3 + h, 0, w + 0.34, 0.12, d + 0.34, 0xfffbf0, { noEdge: true });
    mb.add('box', 0, 0.42 + h, 0, w * 0.72, 0.44, d * 0.72, 0xf2ece0);
    mb.add('prism', 0, 0.86 + h, 0, w * 0.72, 0.4, d * 0.72, 0xc9bba2);
    mb.add('box', 0, 1.05 + h, 0, 0.1, 0.5, 0.1, 0x8f959b, { noEdge: true });
    punched(mb, w, d, 0.3, 2, 0.85, 0x9dc3d6, 0xfffbf0, 4);
  };

  B.museum = (mb, r, th, o) => {
    o.wall = 0xece6d6;
    const w = 2.55, d = 2.15, h = 1.8;
    mb.add('box', 0, 0, 0, w + 0.18, 0.28, d + 0.18, 0xd8cfba);
    mb.add('box', 0, 0.28, 0, w, h, d, 0xece6d6);
    punched(mb, w, d, 0.28, 2, 0.8, 0x9dc3d6, 0xfffbf0, 4);
    mb.add('box', 0, 0.28 + h, 0, w + 0.2, 0.12, d + 0.2, 0xf6f2e6, { noEdge: true });
    // central dome
    mb.add('cyl24', 0, 0.4 + h, 0, 0.7, 0.5, 0.7, 0xece6d6);
    mb.add('cyl24', 0, 0.9 + h, 0, 0.74, 0.06, 0.74, 0xd8cfba, { noEdge: true });
    mb.add('cyl24', 0, 0.96 + h, 0, 0.55, 0.3, 0.55, 0x8fa8b8);
    mb.add('box', 0, 1.26 + h, 0, 0.06, 0.3, 0.06, 0x8f959b, { noEdge: true });
    // steps + portico
    mb.add('box', 0, 0, d / 2 + 0.4, 1.4, 0.16, 0.6, 0xe4dbc6, { noEdge: true });
    for (const s of [-1, 1]) mb.add('cyl24', s * 0.55, 0.16, d / 2 + 0.34, 0.1, 1.1, 0.1, 0xfffbf0);
  };

  B.library = (mb, r, th, o) => {
    o.wall = 0xe9e2cf;
    const w = 2.45, d = 2.05, h = 1.7;
    mb.add('box', 0, 0, 0, w + 0.14, 0.26, d + 0.14, 0xd8cfba);
    mb.add('box', 0, 0.26, 0, w, h, d, 0xe9e2cf);
    punched(mb, w, d, 0.26, 2, 0.78, 0x9dc3d6, 0xfffbf0, 4);
    mb.add('box', 0, 0.26 + h, 0, w + 0.18, 0.12, d + 0.18, 0xf6f2e6, { noEdge: true });
    mb.add('box', 0, 0.38 + h, 0, w * 0.6, 0.34, d * 0.6, 0xe9e2cf);
    mb.add('prism', 0, 0.72 + h, 0, w * 0.6, 0.3, d * 0.6, 0xc9bba2);
    for (const s of [-1, 1]) mb.add('cyl24', s * 0.62, 0.26, d / 2 + 0.24, 0.1, 1.0, 0.1, 0xfffbf0);
    mb.add('box', 0, 0.26, d / 2 + 0.02, 0.62, 0.8, 0.06, 0x6b4a34, { noEdge: true });
  };

  B.parliament = (mb, r, th, o) => {
    o.wall = 0xece5d4;
    const w = 2.7, d = 2.3, h = 1.9;
    mb.add('box', 0, 0, 0, w + 0.2, 0.32, d + 0.2, 0xd8cfba);
    mb.add('box', 0, 0.32, 0, w, h, d, 0xece5d4);
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 + 0.3 + i * ((w - 0.6) / 5);
      mb.add('cyl24', x, 0.32, d / 2 + 0.2, 0.11, h - 0.2, 0.11, 0xfffbf0);
    }
    mb.add('box', 0, 0.32 + h, 0, w + 0.34, 0.14, d + 0.34, 0xfffbf0, { noEdge: true });
    mb.add('cyl24', 0, 0.46 + h, 0, 0.78, 0.42, 0.78, 0xece5d4);
    mb.add('cyl24', 0, 0.88 + h, 0, 0.6, 0.42, 0.6, 0x8fa8b8);
    mb.add('box', 0, 1.3 + h, 0, 0.07, 0.55, 0.07, 0x8f959b, { noEdge: true });
    mb.add('box', 0, 1.85 + h, 0, 0.3, 0.05, 0.05, 0xd94f3d, { noEdge: true });
    punched(mb, w, d, 0.32, 2, 0.82, 0x9dc3d6, 0xfffbf0, 5);
  };

  B.temple = (mb, r, th, o) => {
    o.wall = 0xf1e6d0;
    const w = 2.2, d = 2.0, h = 1.0;
    mb.add('box', 0, 0, 0, w + 0.1, 0.3, d + 0.1, 0xd8cfba);
    mb.add('box', 0, 0.3, 0, w - 0.2, h, d - 0.2, 0xf1e6d0);
    // shikhara
    mb.add('cyl24', 0, 0.3 + h, 0, 0.62, 0.5, 0.62, 0xf1e6d0);
    mb.add('cyl24', 0, 0.8 + h, 0, 0.48, 0.5, 0.48, 0xe8d9bc);
    mb.add('cyl24', 0, 1.3 + h, 0, 0.3, 0.4, 0.3, 0xe0cfa8);
    mb.add('cyl24', 0, 1.7 + h, 0, 0.12, 0.3, 0.12, 0xd9a92b);
    for (const s of [-1, 1]) mb.add('cyl24', s * 0.72, 0.3, d / 2 - 0.1, 0.12, 0.9, 0.12, 0xfffbf0);
    mb.add('box', 0, 0.3, d / 2 + 0.1, 0.7, 0.85, 0.08, 0x6b4a34, { noEdge: true });
    mb.add('box', 0, 0.3, d / 2 + 0.3, 1.2, 0.05, 0.4, 0xe4dbc6, { noEdge: true });
  };

  B.mosque = (mb, r, th, o) => {
    o.wall = 0xf2efe6;
    const w = 2.25, d = 2.0, h = 1.2;
    mb.add('box', 0, 0, 0, w + 0.1, 0.24, d + 0.1, 0xdcd6c6);
    mb.add('box', 0, 0.24, 0, w, h, d, 0xf2efe6);
    mb.add('cyl24', 0, 0.24 + h, 0, 0.72, 0.5, 0.72, 0xf2efe6);
    mb.add('cyl24', 0, 0.74 + h, 0, 0.5, 0.34, 0.5, 0xe8e2d2);
    mb.add('box', 0, 1.08 + h, 0, 0.05, 0.3, 0.05, 0xd9a92b, { noEdge: true });
    for (const s of [-1, 1]) {
      mb.add('cyl24', s * 0.92, 0.24, d / 2 - 0.15, 0.11, 1.5, 0.11, 0xfffbf0);
      mb.add('cyl24', s * 0.92, 1.74, d / 2 - 0.15, 0.15, 0.2, 0.15, 0xe8e2d2);
    }
    mb.add('box', 0, 0.24, d / 2 + 0.02, 0.8, 0.9, 0.06, 0x2f5f6f, { noEdge: true });
    mb.add('box', 0, 0.24, d / 2 + 0.14, 1.4, 0.05, 0.32, 0xe4dbc6, { noEdge: true });
  };

  B.church = (mb, r, th, o) => {
    o.wall = 0xefe8d8;
    const w = 2.05, d = 2.0, h = 1.5;
    mb.add('box', 0, 0, 0, w + 0.1, 0.24, d + 0.1, 0xd8cfba);
    mb.add('box', 0, 0.24, 0, w, h, d, 0xefe8d8);
    mb.add('prism', 0, 0.24 + h, 0, w + 0.16, 0.7, d + 0.16, 0x8a6a4a);
    // bell tower + spire
    mb.add('box', -w * 0.34, 0.24, -d * 0.3, 0.55, 2.5, 0.55, 0xefe8d8);
    mb.add('prism', -w * 0.34, 2.74, -d * 0.3, 0.62, 0.9, 0.62, 0x6b4a34);
    mb.add('box', -w * 0.34, 3.6, -d * 0.3, 0.05, 0.35, 0.05, 0xd9a92b, { noEdge: true });
    mb.add('box', -w * 0.34, 3.78, -d * 0.3, 0.2, 0.04, 0.04, 0xd9a92b, { noEdge: true });
    mb.add('box', 0, 0.24, d / 2 + 0.02, 0.7, 1.0, 0.06, 0x6b4a34, { noEdge: true });
    punched(mb, w, d, 0.24, 2, 0.72, 0xa8c8d8, 0xfffbf0, 3);
  };

  // ============ INDUSTRIAL / TRANSPORT ============
  B.factory = (mb, r, th, o) => {
    o.wall = 0x9aa0a6;
    const w = 2.55, d = 2.2, h = 1.4;
    mb.add('box', 0, 0, 0, w + 0.1, 0.18, d + 0.1, 0x8f959b);
    mb.add('box', 0, 0.18, 0, w, h, d, 0xa8aeb4);
    // saw-tooth roof
    for (let i = 0; i < 4; i++) mb.add('prism', -w / 2 + 0.32 + i * (w / 4), 0.18 + h, 0, w / 4 + 0.02, 0.4, d, 0xb8bec4);
    for (let i = 0; i < 3; i++) mb.add('cyl', -w / 2 + 0.45 + i * (w / 3), 0.18 + h + 0.2, -d * 0.28, 0.16, 1.5 + r() * 0.8, 0.16, 0x8f6a5a);
    mb.add('box', 0, 0.18, d / 2 + 0.02, 1.4, 0.9, 0.05, 0x5f6b74, { noEdge: true });
    mb.add('box', 0, 1.0, d / 2 + 0.1, 1.6, 0.08, 0.3, 0x8f959b, { noEdge: true });
  };

  B.busstand = (mb, r, th, o) => {
    o.wall = 0xd8d2c4;
    const w = 2.5, d = 2.1;
    mb.add('box', 0, 0, 0, w + 0.1, 0.12, d + 0.1, 0x9c968a, { noEdge: true });
    // canopy on columns
    for (const s of [-1, 1]) for (const t of [-1, 1]) mb.add('box', s * (w / 2 - 0.2), 0.12, t * (d / 2 - 0.2), 0.12, 1.5, 0.12, 0xd8d2c4);
    mb.add('box', 0, 1.62, 0, w, 0.12, d, 0xe4ded0, { noEdge: true });
    mb.add('box', 0, 1.74, 0, w * 0.8, 0.22, d * 0.8, 0xc9c2b2);
    // little office box
    mb.add('box', -w * 0.22, 0.12, -d * 0.24, 0.8, 1.0, 0.7, 0xe0dacb);
    mb.add('box', -w * 0.22, 0.12, -d * 0.24 + 0.36, 0.5, 0.6, 0.04, 0x8fb6cc, { noEdge: true });
    // sign
    mb.add('box', 0, 1.74, d / 2 - 0.1, w * 0.5, 0.2, 0.05, 0x2f6fb0);
  };

  B.post = (mb, r, th, o) => {
    o.wall = 0xe6dfc8;
    const w = 2.15, d = 1.85, h = 1.4;
    mb.add('box', 0, 0, 0, w + 0.1, 0.2, d + 0.1, 0xc9bba2);
    mb.add('box', 0, 0.2, 0, w, h, d, 0xe6dfc8);
    punched(mb, w, d, 0.2, 2, 0.7, 0x9dc3d6, 0xf6f2e6, 3);
    mb.add('box', 0, 0.2 + h, 0, w + 0.14, 0.1, d + 0.14, 0xb0553f, { noEdge: true });
    mb.add('box', 0, 0.3 + h, 0, w * 0.5, 0.3, d * 0.5, 0xe6dfc8);
    mb.add('box', 0, 0.2, d / 2 + 0.02, 0.7, 0.8, 0.06, 0x2f5f6f, { noEdge: true });
    mb.add('box', 0, 0.2, d / 2 + 0.14, 0.9, 0.06, 0.3, 0xd8cfba, { noEdge: true });
  };

  B.godown = (mb, r, th, o) => {
    o.wall = 0xb0a898;
    const w = 2.45, d = 2.1, h = 1.5;
    mb.add('box', 0, 0, 0, w + 0.1, 0.16, d + 0.1, 0x9c968a);
    mb.add('box', 0, 0.16, 0, w, h, d, 0xb0a898);
    for (let i = 0; i < 4; i++) mb.add('box', 0, 0.16 + 0.3 + i * 0.3, d / 2 + 0.01, w + 0.02, 0.05, 0.02, 0x8f8578, { noEdge: true });
    mb.add('box', 0, 0.16, d / 2 + 0.02, 1.2, 1.0, 0.06, 0x6b6055, { noEdge: true });
    mb.add('box', 0, 0.16 + h, 0, w + 0.12, 0.12, d + 0.12, 0x9c968a, { noEdge: true });
    for (let i = 0; i < 3; i++) mb.add('box', -w / 2 + 0.4 + i * 0.7, 0.16 + h + 0.12, -d * 0.2, 0.4, 0.28, 0.34, 0x8a7a5a, { noEdge: true });
  };

  console.info('[simcity] architecture pass ready');
})();
