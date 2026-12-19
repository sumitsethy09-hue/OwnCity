/* ============================================================
   buildings.js — detailed building set
   Replaces the plain box buildings with finished architecture:
   framed windows, sills, cornices, balconies, shop fronts,
   parapets, rooftop plant, chimneys and proper entrances.
   ============================================================ */
(function () {
  const OC = window.OC;
  if (!OC) return;
  const { B } = OC;
  const rp = OC.rp;

  // ---- palette helpers ---------------------------------------------
  const shade = (c, k) => {                    // darken/lighten a hex colour
    const r = Math.min(255, Math.round(((c >> 16) & 255) * k));
    const g = Math.min(255, Math.round(((c >> 8) & 255) * k));
    const b = Math.min(255, Math.round((c & 255) * k));
    return (r << 16) | (g << 8) | b;
  };

  // ---- window with frame, mullion and sill --------------------------
  // side: 0=+z 1=-z 2=+x 3=-x ; (x,yc,z) is the window centre
  function win(mb, x, yc, z, w, h, side, glass, frame, o) {
    o = o || {};
    const t = o.t || 0.05, dep = 0.035;
    mb.win(x, yc, z, w, h, side, glass);
    if (side < 2) {
      const s = side === 0 ? 1 : -1, zz = z + s * dep * 0.5;
      mb.add('box', x, yc - h / 2 - t, zz, w + t * 2, t, dep, frame, { noEdge: true });
      mb.add('box', x, yc + h / 2, zz, w + t * 2, t, dep, frame, { noEdge: true });
      mb.add('box', x - w / 2 - t, yc - h / 2, zz, t, h, dep, frame, { noEdge: true });
      mb.add('box', x + w / 2, yc - h / 2, zz, t, h, dep, frame, { noEdge: true });
      if (o.mullion) mb.add('box', x, yc - h / 2, zz + s * 0.004, t * 0.55, h, dep * 0.6, frame, { noEdge: true });
      // sill juts out under the opening
      mb.add('box', x, yc - h / 2 - t - 0.035, z + s * 0.055, w + t * 2.6, 0.05, 0.12, o.sill || shade(frame, 1.12), { noEdge: true });
    } else {
      const s = side === 2 ? 1 : -1, xx = x + s * dep * 0.5;
      mb.add('box', xx, yc - h / 2 - t, z, dep, t, w + t * 2, frame, { noEdge: true });
      mb.add('box', xx, yc + h / 2, z, dep, t, w + t * 2, frame, { noEdge: true });
      mb.add('box', xx, yc - h / 2, z - w / 2 - t, dep, h, t, frame, { noEdge: true });
      mb.add('box', xx, yc - h / 2, z + w / 2, dep, h, t, frame, { noEdge: true });
      if (o.mullion) mb.add('box', xx + s * 0.004, yc - h / 2, z, dep * 0.6, h, t * 0.55, frame, { noEdge: true });
      mb.add('box', x + s * 0.055, yc - h / 2 - t - 0.035, z, 0.12, 0.05, w + t * 2.6, o.sill || shade(frame, 1.12), { noEdge: true });
    }
  }

  // ---- shutter pair either side of a window -------------------------
  function shutters(mb, x, yc, z, w, h, side, col) {
    if (side > 1) return;
    const s = side === 0 ? 1 : -1;
    for (const k of [-1, 1]) {
      const sx = x + k * (w / 2 + 0.075);
      mb.add('box', sx, yc - h / 2, z + s * 0.03, 0.13, h, 0.03, col, { noEdge: true });
      for (let i = 1; i < 3; i++) mb.add('box', sx, yc - h / 2 + i * h / 3, z + s * 0.048, 0.10, 0.012, 0.012, shade(col, 0.8), { noEdge: true });
    }
  }

  // ---- door with frame, steps and a small canopy --------------------
  function door(mb, x, z, w, h, col, frame, o) {
    o = o || {};
    mb.add('box', x, 0, z + 0.02, w + 0.12, h + 0.09, 0.05, frame, { noEdge: true });
    mb.add('box', x, 0, z + 0.06, w, h, 0.05, col);
    mb.add('box', x + w * 0.32, h * 0.52, z + 0.09, 0.035, 0.035, 0.02, 0xd8c07a, { noEdge: true });
    mb.add('box', x, h * 0.55, z + 0.085, w * 0.7, 0.03, 0.02, shade(col, 0.75), { noEdge: true });
    mb.add('box', x, 0, z + 0.14, w + 0.42, 0.07, 0.30, 0xb9ab92, { noEdge: true });   // step
    mb.add('box', x, 0.07, z + 0.20, w + 0.30, 0.06, 0.22, 0xc9bba2, { noEdge: true });
    if (o.canopy) {
      mb.add('box', x, h + 0.12, z + 0.20, w + 0.5, 0.05, 0.42, o.canopy, { noEdge: true });
      for (const k of [-1, 1]) mb.add('box', x + k * (w / 2 + 0.18), h + 0.06, z + 0.16, 0.035, 0.10, 0.30, shade(o.canopy, 0.7), { noEdge: true });
    }
  }

  // ---- horizontal band (cornice / string course) --------------------
  function band(mb, w, d, y, h, col, over) {
    over = over || 0.09;
    mb.add('box', 0, y, 0, w + over, h, d + over, col, { noEdge: true });
  }

  // ---- parapet with coping around a flat roof -----------------------
  function parapet(mb, w, d, y, h, col, cap) {
    const t = 0.10;
    for (const s of [-1, 1]) {
      mb.add('box', 0, y, s * (d / 2 - t / 2), w, h, t, col, { noEdge: true });
      mb.add('box', s * (w / 2 - t / 2), y, 0, t, h, d, col, { noEdge: true });
      mb.add('box', 0, y + h, s * (d / 2 - t / 2), w + 0.05, 0.045, t + 0.05, cap, { noEdge: true });
      mb.add('box', s * (w / 2 - t / 2), y + h, 0, t + 0.05, 0.045, d + 0.05, cap, { noEdge: true });
    }
  }

  // ---- balcony: slab, railing posts, two rails ----------------------
  function balcony(mb, x, y, z, w, dep, side, col, rail) {
    const s = side === 0 ? 1 : -1;
    mb.add('box', x, y, z + s * dep / 2, w, 0.07, dep, col, { noEdge: true });
    const zz = z + s * dep, n = Math.max(3, Math.round(w / 0.16));
    mb.add('box', x, y + 0.42, zz, w, 0.045, 0.035, rail, { noEdge: true });
    mb.add('box', x, y + 0.22, zz, w, 0.03, 0.03, rail, { noEdge: true });
    for (let i = 0; i <= n; i++) mb.add('box', x - w / 2 + i * w / n, y + 0.07, zz, 0.022, 0.35, 0.022, rail, { noEdge: true });
    for (const k of [-1, 1]) mb.add('box', x + k * w / 2, y + 0.07, z + s * dep / 2, 0.03, 0.35, dep, rail, { noEdge: true });
  }

  // ---- rooftop clutter ---------------------------------------------
  function acUnit(mb, x, y, z, col) {
    mb.add('box', x, y, z, 0.34, 0.26, 0.28, col, { noEdge: true });
    mb.add('box', x, y + 0.26, z, 0.36, 0.03, 0.30, shade(col, 1.12), { noEdge: true });
    mb.add('cyl', x + 0.05, y + 0.05, z + 0.15, 0.09, 0.02, 0.09, shade(col, 0.7), { rx: Math.PI / 2, noEdge: true });
  }
  function tank(mb, x, y, z, col) {
    mb.add('box', x, y, z, 0.44, 0.06, 0.44, shade(col, 0.7), { noEdge: true });
    mb.add('cyl', x, y + 0.06, z, 0.20, 0.34, 0.20, col);
    mb.add('cyl', x, y + 0.40, z, 0.21, 0.04, 0.21, shade(col, 0.82), { noEdge: true });
  }
  function bulkhead(mb, x, y, z, col) {
    mb.add('box', x, y, z, 0.5, 0.55, 0.5, col);
    mb.add('box', x, y + 0.55, z, 0.56, 0.05, 0.56, shade(col, 1.1), { noEdge: true });
    mb.add('box', x + 0.26, y + 0.05, z, 0.04, 0.42, 0.30, shade(col, 0.72), { noEdge: true });
  }
  function drain(mb, x, z, h, col) {
    mb.add('cyl', x, 0, z, 0.035, h, 0.035, col, { noEdge: true });
    mb.add('box', x, h - 0.06, z, 0.09, 0.06, 0.09, shade(col, 0.85), { noEdge: true });
  }

  // ================= HOUSE =========================================
  B.house = (mb, r, th, o) => {
    // A narrow two-storey town house: stone plinth, tall shuttered windows,
    // a first-floor balcony, deep eaves and a low pitched roof. Proportions
    // are tall and thin so a row of them reads as a street, not as boxes.
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    const w = 1.50 + r() * 0.20, d = 1.34 + r() * 0.16;
    const h = 2.28 + r() * 0.26;
    o.wall = wc;
    const stone = 0xb0a48c, trim = shade(wc, 1.12), frame = 0xf6f2e6;
    const shutterCol = r() < 0.55 ? 0x2f5a45 : shade(rc, 0.82);
    const y0 = 0.18, FH = (h - y0) * 0.5;

    // stone plinth + main body
    mb.add('box', 0, 0, 0, w + 0.08, y0, d + 0.08, stone);
    mb.add('box', 0, y0, 0, w, h - y0, d, wc);
    // corner quoins
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * (w / 2 - 0.035), y0, sz * (d / 2 - 0.035), 0.09, h - y0, 0.09, trim, { noEdge: true });
    // floor string course + top cornice
    band(mb, w, d, y0 + FH - 0.03, 0.05, trim, 0.05);
    band(mb, w, d, h - 0.10, 0.12, trim, 0.13);

    // entrance door with steps and a small canopy
    door(mb, 0, d / 2, 0.34, 0.70, 0x5a3a2a, frame, { canopy: shade(rc, 0.92) });

    // ground floor: shop window with awning, or a pair of shuttered windows
    const ww = 0.30, wh = 0.46;
    const yG = y0 + FH * 0.54, yU = y0 + FH * 1.52;
    if (r() < 0.45) {
      const aw = r() < 0.5 ? 0xc4572f : 0x2f6b5a;
      mb.add('box', -w * 0.26, yG - 0.10, d / 2 + 0.03, w * 0.40, 0.46, 0.05, 0x2f4258, { noEdge: true });
      mb.add('box', -w * 0.26, yG - 0.10, d / 2 + 0.055, w * 0.34, 0.36, 0.02, 0x8fbfdc, { glass: true });
      mb.add('box', -w * 0.26, yG + 0.20, d / 2 + 0.14, w * 0.46, 0.05, 0.30, aw, { noEdge: true });
      for (let i = 0; i < 4; i++)
        mb.add('box', -w * 0.26 - w * 0.17 + i * w * 0.115, yG + 0.20, d / 2 + 0.14, w * 0.055, 0.052, 0.31, shade(aw, 0.7), { noEdge: true });
    } else {
      for (const s of [-1, 1]) {
        win(mb, s * w * 0.27, yG, d / 2 + 0.015, ww, wh, 0, 0x8fbfdc, frame, { mullion: true, sill: stone });
        shutters(mb, s * w * 0.27, yG, d / 2 + 0.015, ww, wh, 0, shutterCol);
      }
    }

    // first floor: two tall windows with shutters + a balcony
    for (const s of [-1, 1]) {
      win(mb, s * w * 0.27, yU, d / 2 + 0.015, ww, wh, 0, 0x8fbfdc, frame, { mullion: true, sill: stone });
      shutters(mb, s * w * 0.27, yU, d / 2 + 0.015, ww, wh, 0, shutterCol);
      if (r() < 0.4) mb.add('box', s * w * 0.27, yU - wh / 2 - 0.09, d / 2 + 0.10, ww * 0.9, 0.10, 0.16, 0x8a5a3a, { noEdge: true });  // flower box
    }
    balcony(mb, 0, yU - wh / 2 - 0.16, d / 2 + 0.02, w * 0.86, 0.26, 0, stone, 0x2f3438);

    // side and back windows
    for (const s of [-1, 1]) {
      win(mb, s * (w / 2 + 0.015), yG, 0, 0.26, 0.40, s > 0 ? 2 : 3, 0x8fbfdc, frame, { sill: stone });
      win(mb, s * (w / 2 + 0.015), yU, 0, 0.26, 0.40, s > 0 ? 2 : 3, 0x8fbfdc, frame, { sill: stone });
    }
    win(mb, -w * 0.24, yU, -d / 2 - 0.015, 0.28, 0.40, 1, 0x8fbfdc, frame, { sill: stone });
    win(mb, w * 0.24, yG, -d / 2 - 0.015, 0.28, 0.40, 1, 0x8fbfdc, frame, { sill: stone });

    // roof
    if (th.flat) {
      mb.add('box', 0, h, 0, w + 0.12, 0.09, d + 0.12, trim, { noEdge: true });
      parapet(mb, w + 0.12, d + 0.12, h + 0.09, 0.24, wc, trim);
      bulkhead(mb, -w * 0.22, h + 0.09, -d * 0.12, shade(wc, 1.05));
      tank(mb, w * 0.26, h + 0.09, d * 0.16, 0x3a8fb0);
      acUnit(mb, w * 0.18, h + 0.09, -d * 0.24, 0xd7d9da);
    } else {
      // low pitched roof, ridge running along the street, deep overhanging eaves
      mb.add('prism', 0, h, 0, d + 0.26, 0.46 + r() * 0.08, w + 0.26, rc, { ry: Math.PI / 2 });
      mb.add('box', 0, h - 0.03, 0, w + 0.30, 0.05, d + 0.30, shade(rc, 0.80), { noEdge: true });   // eave board
      for (const s of [-1, 1]) {
        mb.add('box', s * (w / 2 + 0.14), h - 0.05, 0, 0.05, 0.10, d + 0.28, shade(rc, 0.88), { noEdge: true });  // fascia
        mb.add('cyl', s * (w / 2 + 0.15), h - 0.02, d / 2 + 0.14, 0.035, h * 0.6, 0.035, 0x8a8f94, { noEdge: true }); // downpipe
      }
      mb.add('box', 0, h + 0.05, 0, w * 0.30, 0.06, d * 0.9, shade(rc, 1.10), { noEdge: true });     // ridge cap
      // small chimney
      const cx = w * 0.24, cz = -d * 0.14;
      mb.add('box', cx, h + 0.28, cz, 0.17, 0.54, 0.17, 0x8f5a46);
      mb.add('box', cx, h + 0.55, cz, 0.23, 0.05, 0.23, 0x6b4436, { noEdge: true });
      mb.add('box', cx, h + 0.59, cz, 0.11, 0.04, 0.11, 0x2f2a26, { noEdge: true });
      // attic vent in the gable
      win(mb, 0, h + 0.16, d / 2 + 0.14, 0.16, 0.16, 0, 0x8fbfdc, frame);
    }

    drain(mb, -w / 2 - 0.02, d / 2 - 0.10, h - 0.15, 0x8a8f94);
    // low garden wall with gate posts
    mb.add('box', 0, 0, d / 2 + 0.46, w * 0.92, 0.20, 0.16, 0x9a9382, { noEdge: true });
    for (const s of [-1, 1]) mb.add('box', s * w * 0.30, 0, d / 2 + 0.46, 0.12, 0.34, 0.18, 0xb3aa96, { noEdge: true });
  };

  // ================= VILLA =========================================
  B.villa = (mb, r, th, o) => {
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    o.wall = wc;
    const trim = shade(wc, 1.14), frame = 0xf6f2e6, stone = 0xb0a48c;
    const H = 2.30, y0 = 0.18;
    // two volumes: a tall main block and a lower wing
    mb.add('box', 0, 0, 0, 2.40, y0, 1.80, stone);
    mb.add('box', -0.20, y0, -0.14, 2.10, H - y0, 1.60, wc);
    mb.add('box', 0.92, y0, 0.56, 0.92, 1.55, 1.00, wc);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', -0.20 + sx * 1.02, y0, -0.14 + sz * 0.76, 0.10, H - y0, 0.10, trim, { noEdge: true });
    band(mb, 2.10, 1.60, y0 + (H - y0) * 0.5 - 0.03, 0.05, trim, 0.06);
    band(mb, 2.10, 1.60, H - 0.10, 0.12, trim, 0.14);
    band(mb, 0.92, 1.00, 1.55, 0.08, trim, 0.10);

    // porch with columns and a balcony over it
    for (const x of [0.50, 1.30]) mb.add('cyl', x, y0, 1.20, 0.05, 1.00, 0.05, 0xf4ecd8);
    mb.add('box', 0.90, 1.18, 1.20, 1.00, 0.07, 0.30, trim, { noEdge: true });
    door(mb, 0.90, 1.06, 0.34, 0.66, 0x5a3a2a, frame, {});
    balcony(mb, 0.90, 1.20, 1.10, 0.94, 0.32, 0, stone, 0x2f3438);

    // windows with shutters
    const sh = r() < 0.5 ? 0x2f5a45 : shade(rc, 0.82);
    for (const x of [-0.92, -0.10]) {
      win(mb, x, 0.72, 0.63, 0.32, 0.44, 0, 0x8fbfdc, frame, { mullion: true, sill: stone });
      shutters(mb, x, 0.72, 0.63, 0.32, 0.44, 0, sh);
      win(mb, x, 1.70, 0.63, 0.30, 0.42, 0, 0x8fbfdc, frame, { sill: stone });
      shutters(mb, x, 1.70, 0.63, 0.30, 0.42, 0, sh);
    }
    win(mb, -1.26, 1.10, 0.50, 0.30, 0.42, 3, 0x8fbfdc, frame, { sill: stone });
    win(mb, -0.20, 1.30, -0.96, 0.36, 0.42, 1, 0x8fbfdc, frame, { sill: stone });
    win(mb, 1.38, 0.90, 0.56, 0.26, 0.36, 2, 0x8fbfdc, frame, { sill: stone });

    // roofs
    if (th.flat) {
      mb.add('box', -0.20, H, -0.14, 2.18, 0.08, 1.66, trim, { noEdge: true });
      mb.add('box', 0.92, 1.60, 0.56, 1.00, 0.07, 1.08, trim, { noEdge: true });
      parapet(mb, 2.18, 1.66, H + 0.08, 0.22, wc, trim);
      tank(mb, 0.50, H + 0.08, -0.50, 0x3a8fb0);
    } else {
      mb.add('prism', -0.20, H, -0.14, 1.70, 0.52, 2.24, rc, { ry: Math.PI / 2 });
      mb.add('prism', 0.92, 1.60, 0.56, 1.10, 0.34, 1.02, rc, { ry: Math.PI / 2 });
      mb.add('box', -0.20, H - 0.03, -0.14, 2.22, 0.05, 1.72, shade(rc, 0.80), { noEdge: true });
      mb.add('box', -0.62, H + 0.28, -0.55, 0.17, 0.50, 0.17, 0x8f5a46);
      mb.add('box', -0.62, H + 0.54, -0.55, 0.23, 0.05, 0.23, 0x6b4436, { noEdge: true });
    }
    drain(mb, -1.30, -0.10, H - 0.12, 0x8a8f94);
    mb.add('box', 0, 0, 1.52, 2.0, 0.20, 0.16, 0x9a9382, { noEdge: true });
  };

  // ================= APARTMENT =====================================
  B.apartment = (mb, r, th, o) => {
    const fl = 4 + ((r() * 3) | 0), fh = 0.86, h = fl * fh;
    const w = 2.25, d = 2.25;
    const wc = rp(r, [0xe9dcc3, 0xdcc7a5, 0xc9a98c, 0xd8d2c4, 0xe7c6b0, 0xb9c3c8]);
    o.wall = wc;
    const trim = shade(wc, 1.13), frame = 0xf7f3e8, stone = 0xb9a98d;
    const glass = r() < 0.5 ? 0x8fbfdc : 0x7fb0cc;
    // plinth + body
    mb.add('box', 0, 0, 0, w + 0.08, 0.34, d + 0.08, stone);
    mb.add('box', 0, 0.34, 0, w, h - 0.34, d, wc);
    // string course per floor + cornice + parapet
    for (let f = 1; f < fl; f++) band(mb, w, d, 0.34 + f * fh - 0.05, 0.055, trim, 0.08);
    band(mb, w, d, h - 0.08, 0.10, trim, 0.16);
    mb.add('box', 0, h + 0.02, 0, w + 0.16, 0.06, d + 0.16, shade(trim, 0.95), { noEdge: true });
    parapet(mb, w + 0.16, d + 0.16, h + 0.08, 0.26, wc, trim);
    // roof plant
    bulkhead(mb, w * 0.22, h + 0.08, -d * 0.20, shade(wc, 1.04));
    tank(mb, -w * 0.28, h + 0.08, d * 0.20, 0x3a8fb0);
    acUnit(mb, -w * 0.26, h + 0.08, -d * 0.26, 0xd7d9da);
    if (r() < 0.6) {  // TV antenna
      mb.add('cyl', w * 0.30, h + 0.08, d * 0.28, 0.014, 0.9, 0.014, 0x8a8f94, { noEdge: true });
      for (let i = 0; i < 3; i++) mb.add('box', w * 0.30, h + 0.55 + i * 0.12, d * 0.28, 0.34 - i * 0.06, 0.012, 0.012, 0x8a8f94, { noEdge: true });
    }
    // ground floor: shop fronts with awning, entrance door
    for (const s of [-1, 1]) {
      mb.add('box', s * w * 0.24, 0.34, d / 2 + 0.02, w * 0.40, 0.52, 0.05, 0x2f4258, { noEdge: true });
      mb.add('box', s * w * 0.24, 0.34, d / 2 + 0.05, w * 0.40, 0.40, 0.02, 0x8fbfdc, { glass: true });
      mb.add('box', s * w * 0.24, 0.76, d / 2 + 0.16, w * 0.46, 0.05, 0.32, s < 0 ? 0xc4572f : 0x2f6b5a, { noEdge: true });
    }
    door(mb, 0, d / 2, 0.36, 0.62, 0x34475a, frame, {});
    // upper floors: windows + balcony on alternate floors
    for (let f = 1; f < fl; f++) {
      const y = 0.34 + f * fh + fh * 0.46;
      for (const s of [-1, 1]) {
        win(mb, s * w * 0.27, y, d / 2 + 0.015, 0.36, 0.42, 0, glass, frame, { mullion: true, sill: stone });
        win(mb, s * (w / 2 + 0.015), y, 0, 0.36, 0.42, s > 0 ? 2 : 3, glass, frame, { mullion: true, sill: stone });
        if (f < fl - 1 && (f % 2 === 1))
          balcony(mb, s * w * 0.27, y - 0.24, d / 2 + 0.02, 0.52, 0.24, 0, stone, 0xd8cbb0);
      }
      win(mb, 0, y, -d / 2 - 0.015, 0.34, 0.40, 1, glass, frame, { sill: stone });
    }
    drain(mb, -w / 2 - 0.03, -d / 2 + 0.12, h - 0.15, 0x8a8f94);
    drain(mb, w / 2 + 0.03, d / 2 - 0.12, h - 0.15, 0x8a8f94);
  };

  // ================= OFFICE ========================================
  B.office = (mb, r, th, o) => {
    const fl = 6 + ((r() * 4) | 0), fh = 0.64, h = fl * fh;
    const w = 2.15, d = 2.15;
    const st = rp(r, [0xd9d2bd, 0xe0d8c3, 0xcfc8b4, 0xd8cdb8]);
    o.wall = st;
    const trim = shade(st, 1.12), glass = 0x86b4d2, frame = 0x9aa0a6;
    // base + shaft
    mb.add('box', 0, 0, 0, w + 0.10, 0.30, d + 0.10, 0xb7ad96);
    mb.add('box', 0, 0.30, 0, w, h - 0.30, d, st);
    // corner pilasters
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * (w / 2 - 0.06), 0.30, sz * (d / 2 - 0.06), 0.14, h - 0.30, 0.14, trim, { noEdge: true });
    // curtain-wall grid: spandrel bands + mullions + glass
    for (let f = 0; f < fl; f++) {
      const y0 = 0.30 + f * fh;
      band(mb, w, d, y0 + fh - 0.10, 0.075, trim, 0.10);            // spandrel
      const gy = y0 + 0.10, gh = fh - 0.22;
      for (let c = 0; c < 3; c++) {
        const x = -w / 2 + (c + 0.5) * w / 3;
        mb.win(x, gy + gh / 2, d / 2 + 0.012, w / 3 - 0.16, gh, 0, glass);
        mb.win(x, gy + gh / 2, -d / 2 - 0.012, w / 3 - 0.16, gh, 1, glass);
        mb.win(w / 2 + 0.012, gy + gh / 2, x, d / 3 - 0.16, gh, 2, glass);
        mb.win(-w / 2 - 0.012, gy + gh / 2, x, d / 3 - 0.16, gh, 3, glass);
      }
      // mullions
      for (const s of [-1, 1]) {
        for (let c = 1; c < 3; c++) {
          const x = -w / 2 + c * w / 3;
          mb.add('box', x, gy, d / 2 + 0.02, 0.05, gh, 0.05, frame, { noEdge: true });
          mb.add('box', x, gy, -d / 2 - 0.02, 0.05, gh, 0.05, frame, { noEdge: true });
          mb.add('box', s * (w / 2 + 0.02), gy, x, 0.05, gh, 0.05, frame, { noEdge: true });
        }
      }
    }
    // entrance: recessed lobby, canopy, steps
    mb.add('box', 0, 0.30, d / 2 + 0.01, 1.0, 0.60, 0.06, 0x2f4258, { noEdge: true });
    mb.add('box', 0, 0.30, d / 2 + 0.04, 0.92, 0.54, 0.02, 0x9fc8e0, { glass: true });
    mb.add('box', 0, 0.90, d / 2 + 0.22, 1.15, 0.06, 0.46, 0x2f6b5a, { noEdge: true });
    mb.add('box', 0, 0, d / 2 + 0.22, 1.15, 0.09, 0.40, 0xc9bba2, { noEdge: true });
    // roof: parapet + plant room or pyramid crown
    mb.add('box', 0, h, 0, w + 0.16, 0.08, d + 0.16, shade(trim, 0.95), { noEdge: true });
    parapet(mb, w + 0.16, d + 0.16, h + 0.08, 0.24, st, trim);
    if (r() < 0.55) {
      mb.add('pyr', 0, h + 0.10, 0, w * 0.72, 0.85, d * 0.72, 0x4f8f78);
      mb.add('cyl', 0, h + 0.95, 0, 0.03, 0.5, 0.03, 0x8a8f94, { noEdge: true });
    } else {
      mb.add('box', 0, h + 0.10, 0, w * 0.58, 0.42, d * 0.58, 0xbab29c);
      mb.add('box', 0, h + 0.52, 0, w * 0.62, 0.05, d * 0.62, 0xa8a08c, { noEdge: true });
      acUnit(mb, w * 0.22, h + 0.10, -d * 0.22, 0xd7d9da);
      acUnit(mb, -w * 0.22, h + 0.10, d * 0.20, 0xd7d9da);
    }
  };

  // ================= TOWER (landmark) ==============================
  B.tower = (mb, r, th, o) => {
    o.wall = 0xb04e35;
    const brick = 0xb04e35, brick2 = 0xc4572f, stone = 0xd8cdb5, roofc = 0x3f8f74;
    // base block with arched windows
    mb.add('box', 0, 0, 0.30, 2.55, 0.18, 2.05, 0x9a8f7c);
    mb.add('box', 0, 0.18, 0.30, 2.50, 0.90, 2.00, brick);
    band(mb, 2.50, 2.00, 1.02, 0.09, stone, 0.14);
    mb.add('prism', 0, 1.11, 0.30, 2.66, 0.80, 2.16, brick2);
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.72, 0.18, 1.31, 0.30, 0.52, 0.06, 0x2f4258, { noEdge: true });
      mb.add('cyl', s * 0.72, 0.70, 1.30, 0.15, 0.10, 0.15, 0x2f4258, { rx: Math.PI / 2, noEdge: true });
      win(mb, s * (1.26), 0.62, 0.30, 0.24, 0.46, s > 0 ? 2 : 3, 0x8fbfdc, stone);
    }
    // shaft
    mb.add('box', 0, 1.11, -0.45, 1.25, 2.35, 1.25, brick);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * 0.58, 1.11, -0.45 + sz * 0.58, 0.10, 2.35, 0.10, stone, { noEdge: true });
    for (let i = 1; i < 4; i++) band(mb, 1.25, 1.25, 1.11 + i * 0.58, 0.05, stone, 0.06);
    win(mb, 0, 2.10, 0.18, 0.22, 0.50, 0, 0x8fbfdc, stone, { mullion: true });
    win(mb, 0, 2.10, -1.08, 0.22, 0.50, 1, 0x8fbfdc, stone);
    win(mb, 0.63, 2.10, -0.45, 0.22, 0.50, 2, 0x8fbfdc, stone);
    win(mb, -0.63, 2.10, -0.45, 0.22, 0.50, 3, 0x8fbfdc, stone);
    // clock stage
    mb.add('box', 0, 3.46, -0.45, 1.40, 0.14, 1.40, stone, { noEdge: true });
    mb.add('box', 0, 3.60, -0.45, 1.05, 0.66, 1.05, brick2);
    const cy = 3.93, cl = 0xf3efe3;
    mb.add('cyl', 0, cy, 0.08, 0.30, 0.05, 0.30, cl, { rx: Math.PI / 2 });
    mb.add('cyl', 0, cy, -0.98, 0.30, 0.05, 0.30, cl, { rx: -Math.PI / 2 });
    mb.add('cyl', 0.53, cy, -0.45, 0.30, 0.05, 0.30, cl, { rz: -Math.PI / 2 });
    mb.add('cyl', -0.53, cy, -0.45, 0.30, 0.05, 0.30, cl, { rz: Math.PI / 2 });
    mb.add('box', 0, cy, 0.11, 0.03, 0.17, 0.02, 0x222222, { noEdge: true });
    mb.add('box', 0, cy, 0.11, 0.13, 0.03, 0.02, 0x222222, { noEdge: true });
    // crown
    mb.add('box', 0, 4.26, -0.45, 1.10, 0.52, 1.10, brick);
    mb.add('box', 0, 4.78, -0.45, 1.24, 0.10, 1.24, stone, { noEdge: true });
    mb.add('pyr', 0, 4.88, -0.45, 1.30, 1.55, 1.30, roofc);
    mb.add('cyl', 0, 6.43, -0.45, 0.03, 0.40, 0.03, 0xd8b24a, { noEdge: true });
    // entrance porch
    mb.add('box', 0, 0, 1.42, 0.56, 0.74, 0.10, 0x5a3a2a);
    mb.add('box', 0, 0.74, 1.44, 0.72, 0.08, 0.22, stone, { noEdge: true });
    mb.add('box', 0, 0, 1.50, 0.90, 0.06, 0.28, 0xc9bba2, { noEdge: true });
    for (const s of [-1, 1]) win(mb, s * 0.85, 0.55, 1.31, 0.28, 0.36, 0, 0x8fbfdc, stone);
  };

  // ================= HOSPITAL ======================================
  B.hospital = (mb, r, th, o) => {
    o.wall = 0xf0eee8;
    const wallc = 0xf0eee8, blue = 0x4a86c4, stone = 0xb7b2a6, frame = 0xf7f7f2;
    mb.add('box', 0, 0, 0, 2.55, 0.22, 1.85, stone);
    mb.add('box', 0, 0.22, 0, 2.50, 1.80, 1.80, wallc);
    band(mb, 2.50, 1.80, 1.05, 0.10, blue, 0.12);
    band(mb, 2.50, 1.80, 1.92, 0.10, stone, 0.16);
    parapet(mb, 2.50, 1.80, 2.02, 0.20, wallc, stone);
    // helipad
    mb.add('cyl', 0.55, 2.02, 0, 0.58, 0.04, 0.58, 0x3a3f46, { noEdge: true });
    mb.add('box', 0.55, 2.06, 0, 0.07, 0.012, 0.40, 0xffffff, { noEdge: true });
    mb.add('box', 0.55, 2.06, 0, 0.40, 0.012, 0.07, 0xffffff, { noEdge: true });
    // red cross
    mb.add('box', 0, 1.22, 0.92, 0.13, 0.46, 0.04, 0xd43a34, { noEdge: true });
    mb.add('box', 0, 1.38, 0.92, 0.46, 0.13, 0.04, 0xd43a34, { noEdge: true });
    // windows with frames
    for (let f = 0; f < 2; f++) {
      const y = 0.52 + f * 0.86;
      for (const x of [-0.92, -0.36, 0.36, 0.92])
        win(mb, x, y, 0.915, 0.34, 0.40, 0, 0x86b4d2, frame, { mullion: true, sill: stone });
      win(mb, -1.265, y, 0, 0.34, 0.40, 3, 0x86b4d2, frame, { sill: stone });
      win(mb, 1.265, y, 0, 0.34, 0.40, 2, 0x86b4d2, frame, { sill: stone });
    }
    door(mb, 0, 0.90, 0.52, 0.68, 0x34475a, frame, { canopy: blue });
    mb.add('box', 0, 0, 1.22, 1.05, 0.05, 0.34, blue, { noEdge: true });
  };

  // ================= SCHOOL ========================================
  B.school = (mb, r, th, o) => {
    o.wall = 0xe9d49a;
    const wallc = 0xe9d49a, trim = 0xb85a3c, stone = 0xc9bba2, frame = 0xf7f3e8;
    mb.add('box', 0, 0, -0.10, 2.72, 0.16, 1.32, stone);
    mb.add('box', 0, 0.16, -0.10, 2.70, 1.10, 1.30, wallc);
    band(mb, 2.70, 1.30, 1.20, 0.10, trim, 0.14);
    // clock gable block
    mb.add('box', 0, 0.16, 0.45, 1.00, 1.40, 0.90, 0xe0c680);
    mb.add('prism', 0, 1.56, 0.45, 1.22, 0.62, 1.02, 0xc4572f);
    mb.add('cyl', 0, 1.20, 0.92, 0.17, 0.04, 0.17, 0xf3efe3, { rx: Math.PI / 2 });
    mb.add('box', 0, 1.20, 0.95, 0.02, 0.11, 0.01, 0x333333, { noEdge: true });
    mb.add('box', 0, 1.20, 0.95, 0.08, 0.02, 0.01, 0x333333, { noEdge: true });
    door(mb, 0, 0.90, 0.40, 0.70, 0x5a3a2a, frame, { canopy: trim });
    // classroom windows
    for (const x of [-1.08, -0.72, 0.72, 1.08])
      win(mb, x, 0.78, 0.56, 0.28, 0.38, 0, 0x8fbfdc, frame, { mullion: true, sill: stone });
    win(mb, -1.365, 0.78, -0.10, 0.34, 0.38, 3, 0x8fbfdc, frame, { sill: stone });
    win(mb, 1.365, 0.78, -0.10, 0.34, 0.38, 2, 0x8fbfdc, frame, { sill: stone });
    // flag pole + banner
    mb.add('cyl', 1.20, 0, 1.00, 0.028, 2.20, 0.028, 0xcfcfcf, { noEdge: true });
    mb.add('plane', 1.40, 2.00, 1.00, 0.40, 0.25, 1, 0xe0702a);
    drain(mb, -1.38, 0.50, 1.10, 0x8a8f94);
  };

  // ================= POLICE ========================================
  B.police = (mb, r, th, o) => {
    o.wall = 0xdfe4ea;
    const wallc = 0xdfe4ea, stone = 0x9aa3ac, navy = 0x1e3a8a, frame = 0xf7f8fa;
    mb.add('box', 0, 0, -0.15, 2.56, 0.22, 1.71, stone);
    mb.add('box', 0, 0.22, -0.15, 2.50, 1.20, 1.65, wallc);
    band(mb, 2.50, 1.65, 1.42, 0.10, 0x6c7681, 0.14);
    parapet(mb, 2.50, 1.65, 1.52, 0.20, wallc, stone);
    mb.add('box', 0, 1.52, -0.15, 1.15, 0.24, 0.06, navy);
    mb.add('box', 0, 1.58, -0.15, 0.16, 0.16, 0.02, 0xffffff, { noEdge: true });
    mb.add('box', 0, 1.58, -0.15, 0.06, 0.06, 0.02, navy, { noEdge: true });
    for (const x of [-0.92, -0.32, 0.32, 0.92])
      win(mb, x, 0.86, 0.69, 0.32, 0.38, 0, 0x8fbfdc, frame, { mullion: true, sill: stone });
    door(mb, 0, 0.68, 0.60, 0.62, 0x2f4258, frame, { canopy: navy });
    // flag + barrier
    mb.add('cyl', 1.02, 0, 0.55, 0.026, 2.05, 0.026, 0xcfd3d8, { noEdge: true });
    mb.add('plane', 1.24, 1.75, 0.55, 0.44, 0.27, 1, navy);
    mb.add('box', -0.95, 1.52, 0.55, 0.22, 0.30, 0.22, navy);
  };

  // ================= GODOWN / WAREHOUSE ============================
  B.godown = (mb, r, th, o) => {
    const wallc = rp(r, [0xb8b2a4, 0xc2bcae, 0xa9a396]);
    o.wall = wallc;
    mb.add('box', 0, 0, 0, 2.6, 0.14, 1.9, 0x8f8a7c);
    mb.add('box', 0, 0.14, 0, 2.56, 0.86, 1.86, wallc);
    band(mb, 2.56, 1.86, 0.98, 0.08, 0x8f8a7c, 0.10);
    for (const x of [-0.62, 0, 0.62]) mb.add('prism', x, 1.06, 0, 0.62, 0.34, 1.90, 0x5b6068);
    mb.add('box', 0, 0, 0.94, 1.10, 0.78, 0.06, 0x3a3f46);      // roller door
    for (let i = 0; i < 6; i++) mb.add('box', 0, 0.10 + i * 0.13, 0.98, 1.06, 0.02, 0.02, 0x6a6e75, { noEdge: true });
    win(mb, -0.95, 0.62, 0.94, 0.30, 0.28, 0, 0x86b4d2, 0x9aa0a6, { sill: 0x8f8a7c });
    win(mb, 0.95, 0.62, 0.94, 0.30, 0.28, 0, 0x86b4d2, 0x9aa0a6, { sill: 0x8f8a7c });
    acUnit(mb, 1.05, 1.06, -0.55, 0xd7d9da);
  };

  // ================= FACTORY =======================================
  B.factory = (mb, r, th, o) => {
    o.wall = 0x8c8378;
    const wallc = 0x8c8378;
    mb.add('box', 0, 0, 0, 2.42, 0.12, 1.72, 0x777066);
    mb.add('box', 0, 0.12, 0, 2.40, 1.20, 1.70, wallc);
    for (const x of [-0.80, 0, 0.80]) mb.add('prism', x, 1.32, 0, 0.80, 0.48, 1.72, 0x5b6068);
    band(mb, 2.40, 1.70, 1.14, 0.08, 0x6f6a60, 0.10);
    // saw-tooth glazing
    for (const x of [-0.80, 0, 0.80]) mb.win(x, 1.42, 0.86, 0.62, 0.22, 0, 0x86b4d2);
    for (const x of [-0.80, 0, 0.80]) mb.win(x, 1.42, -0.86, 0.62, 0.22, 1, 0x86b4d2);
    striped(mb, -1.02, -0.96, 5, 0.20); striped(mb, -0.52, -1.10, 4, 0.17);
    mb.add('cyl', 0.96, 0, 1.16, 0.44, 1.16, 0.44, 0xb8bcc2);
    mb.add('dome', 0.96, 1.16, 1.16, 0.44, 0.30, 0.44, 0x9aa0a8);
    door(mb, 0.30, 0.86, 0.86, 0.72, 0x3a3f46, 0x5b6068, {});
    win(mb, -0.80, 0.72, 0.862, 0.38, 0.28, 0, 0x86b4d2, 0x9aa0a6, { sill: 0x6f6a60 });
    win(mb, -0.80, 0.72, -0.862, 0.38, 0.28, 1, 0x86b4d2, 0x9aa0a6, { sill: 0x6f6a60 });
    drain(mb, 1.14, 0.70, 1.30, 0x8a8f94);
  };

  // ================= BARN ==========================================
  B.barn = (mb, r, th, o) => {
    const red = 0xa8402f;
    o.wall = red;
    mb.add('box', 0, 0, 0, 1.90, 0.10, 1.50, 0x8f8a7a);
    mb.add('box', 0, 0.10, 0, 1.86, 0.86, 1.46, red);
    mb.add('prism', 0, 0.96, 0, 2.02, 0.72, 1.58, 0x7d3226);
    mb.add('box', 0, 0.10, 0.74, 0.80, 0.72, 0.05, 0x6b2a20);
    mb.add('box', 0, 0.10, 0.77, 0.72, 0.64, 0.02, 0x8a3a2c, { noEdge: true });
    for (let i = 0; i < 3; i++) mb.add('box', 0, 0.16 + i * 0.20, 0.79, 0.72, 0.02, 0.02, 0x5a241c, { noEdge: true });
    mb.add('box', 0, 0.82, 0.78, 0.66, 0.03, 0.02, 0x5a241c, { noEdge: true });
    for (const x of [-0.70, 0.70]) mb.add('box', x, 0.10, 0.75, 0.30, 0.34, 0.02, 0xf1ece0, { noEdge: true });
    drain(mb, 0.95, 0.72, 0.96, 0x8a8f94);
  };


  // ================= AIRPORT / HELIPAD — extra finish ==============
  if (B.airport) {
    const base = B.airport;
    B.airport = (mb, r, th, o) => {
      base(mb, r, th, o);
      mb.add('cyl', -2.30, 2.62, 1.55, 0.02, 0.16, 0.02, 0xa8aeb6, { noEdge: true });
      mb.add('dome', -2.30, 2.80, 1.55, 0.22, 0.12, 0.22, 0xd8dde2, { noEdge: true });
      mb.add('box', -0.55, 0.55, 1.62, 1.55, 0.22, 0.26, 0xc4cad2, { noEdge: true });
      mb.add('box', -1.30, 0.55, 1.62, 0.18, 0.34, 0.34, 0xb0b7bf, { noEdge: true });
      for (const x of [-1.05, -0.55, -0.05]) mb.add('cyl', x, 0.05, 1.62, 0.05, 0.52, 0.05, 0x9aa1a8, { noEdge: true });
      mb.add('cyl24', 2.55, 0.05, 0.15, 0.26, 0.42, 0.26, 0xe8e2d4);
      mb.add('cyl24', 2.55, 0.47, 0.15, 0.27, 0.04, 0.27, 0xb9b2a4, { noEdge: true });
      mb.add('cyl24', 2.05, 0.05, 0.15, 0.20, 0.34, 0.20, 0xe8e2d4);
      mb.add('box', 1.65, 0.05, -0.30, 0.30, 0.24, 0.62, 0xd9a13a, { noEdge: true });
      mb.add('box', -0.5, 0.74, -1.55, 0.06, 0.62, 0.42, 0xd8463c, { noEdge: true });
      for (const s of [-1, 1]) mb.add('cyl24', -0.5 + s * 0.62, 0.34, -0.55, 0.13, 0.42, 0.13, 0xdfe4e9, { rx: Math.PI / 2, noEdge: true });
      for (let i = -2.6; i <= 2.6; i += 0.9) for (const s of [-1, 1])
        mb.add('box', i, 0.14, -1.50 + s * 0.86, 0.07, 0.02, 0.07, 0xffe9a8, { noEdge: true });
    };
  }




  // ================= ROOFTOP HELIPAD (no aircraft parked) ==========
  // A pad carried on a slim support structure, so it sits above the
  // street like a pad on a building roof instead of lying on the grass.
  B.helipad = (mb, r, th, o) => {
    o.wall = 0xb9b2a4;
    const pad = 0x3c4046, mark = 0xf2f2ec, conc = 0xa8aeb4, col = 0xc9c2b4, dark = 0x6f757c;
    const H = 1.34;                                  // deck height
    // support: four corner columns, cross beams and a lift core
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      mb.add('box', sx * 1.18, 0, sz * 1.18, 0.26, H, 0.26, col);
      mb.add('box', sx * 1.18, 0, sz * 1.18, 0.32, 0.10, 0.32, 0xb0a998, { noEdge: true });
    }
    mb.add('box', 0, H - 0.24, 1.18, 2.60, 0.18, 0.22, col, { noEdge: true });
    mb.add('box', 0, H - 0.24, -1.18, 2.60, 0.18, 0.22, col, { noEdge: true });
    mb.add('box', 1.18, H - 0.24, 0, 0.22, 0.18, 2.60, col, { noEdge: true });
    mb.add('box', -1.18, H - 0.24, 0, 0.22, 0.18, 2.60, col, { noEdge: true });
    // lift / stair core at the back corner
    mb.add('box', -0.96, 0, -0.96, 0.62, H + 0.46, 0.62, 0xd8d2c4);
    mb.add('box', -0.96, H + 0.46, -0.96, 0.68, 0.06, 0.68, 0xb0a998, { noEdge: true });
    mb.add('box', -0.96, 0.10, -0.64, 0.30, 0.72, 0.04, 0x2f4258, { noEdge: true });
    // deck slab + parapet rail
    mb.add('box', 0, H, 0, 2.86, 0.14, 2.86, conc);
    mb.add('box', 0, H + 0.14, 0, 2.86, 0.03, 2.86, 0xb8bcc0, { noEdge: true });
    for (const sz of [-1.40, 1.40]) mb.add('box', 0, H + 0.17, sz, 2.80, 0.06, 0.05, dark, { noEdge: true });
    for (const sx of [-1.40, 1.40]) mb.add('box', sx, H + 0.17, 0, 0.05, 0.06, 2.80, dark, { noEdge: true });
    // pad markings
    const y0 = H + 0.17;
    mb.add('cyl24', 0, y0, 0, 1.26, 0.02, 1.26, pad);
    mb.add('cyl24', 0, y0 + 0.022, 0, 1.16, 0.005, 1.16, mark, { noEdge: true });
    mb.add('cyl24', 0, y0 + 0.028, 0, 1.08, 0.005, 1.08, pad, { noEdge: true });
    mb.add('box', -0.27, y0 + 0.034, 0, 0.17, 0.005, 0.84, mark, { noEdge: true });
    mb.add('box', 0.27, y0 + 0.034, 0, 0.17, 0.005, 0.84, mark, { noEdge: true });
    mb.add('box', 0, y0 + 0.034, 0, 0.38, 0.005, 0.17, mark, { noEdge: true });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * 6.2832 + 0.39;
      mb.add('dome', Math.cos(a) * 1.22, y0 + 0.02, Math.sin(a) * 1.22, 0.05, 0.045, 0.05, 0xffd45a, { noEdge: true });
    }
    // corner lights + windsock on the deck
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      mb.add('box', Math.cos(a) * 1.36, y0 + 0.01, Math.sin(a) * 1.36, 0.09, 0.05, 0.09, 0x8fe0a0, { noEdge: true });
    }
    mb.add('cyl', 1.22, y0, -1.20, 0.025, 0.70, 0.025, 0xd8d4ca, { noEdge: true });
    mb.add('cone', 1.22, y0 + 0.70, -1.20, 0.11, 0.34, 0.11, 0xe2602f, { rx: Math.PI / 2, noEdge: true });
    // tie-down rings
    for (const x of [-0.72, 0.72]) for (const z of [-0.72, 0.72])
      mb.add('cyl24', x, y0 + 0.004, z, 0.032, 0.012, 0.032, 0x8a9096, { noEdge: true });
  };

  // ================= GRAND EVENT GROUND ============================
  // Stage with pandal, rows of chairs, bunting and a ministerial
  // convoy parked at the side.
  B.event = (mb, r, th, o) => {
    o.wall = 0xd8d2c4;
    const lawn = 0x6f9a4e, pave = 0xb9b2a4, chair = 0xe8e2d4,
          stage = 0xc4a35a, red = 0xb03a2e, white = 0xf4f2ea;
    // ground + paved apron
    mb.add('box', 0, 0, 0, 2.94, 0.05, 2.94, lawn, { noEdge: true });
    mb.add('box', 0, 0.05, 0, 2.60, 0.03, 2.60, pave, { noEdge: true });
    // stage platform + backdrop + podium
    mb.add('box', 0, 0.08, -1.02, 1.90, 0.26, 0.72, stage);
    mb.add('box', 0, 0.34, -1.30, 1.94, 0.62, 0.10, red, { noEdge: true });
    mb.add('box', 0, 0.50, -1.24, 0.70, 0.22, 0.03, white, { noEdge: true });
    mb.add('box', 0, 0.34, -0.86, 0.26, 0.34, 0.18, 0x8a5a2a, { noEdge: true });   // podium
    // pandal roof over the stage on four poles
    for (const sx of [-0.95, 0.95]) for (const sz of [-1.30, -0.72])
      mb.add('cyl', sx, 0.34, sz, 0.035, 0.86, 0.035, white, { noEdge: true });
    mb.add('box', 0, 1.20, -1.01, 2.02, 0.07, 0.92, red, { noEdge: true });
    mb.add('box', 0, 1.27, -1.01, 2.06, 0.05, 0.96, white, { noEdge: true });
    // bunting line
    for (let i = 0; i < 7; i++)
      mb.add('box', -0.90 + i * 0.30, 1.13, -1.01, 0.10, 0.10, 0.02,
        [0xf2c14e, 0x2f6b5a, 0xc0392b, 0xf4f2ea][i % 4], { noEdge: true, rz: 0.78 });
    // chairs: four rows of six
    for (let row = 0; row < 4; row++) for (let c = 0; c < 6; c++) {
      const x = -0.75 + c * 0.30, z = -0.34 + row * 0.26;
      mb.add('box', x, 0.08, z, 0.20, 0.05, 0.18, chair, { noEdge: true });
      mb.add('box', x, 0.13, z - 0.08, 0.20, 0.16, 0.03, chair, { noEdge: true });
    }
    // aisle carpet
    mb.add('box', 0, 0.081, 0.40, 0.34, 0.004, 1.30, red, { noEdge: true });
    // barrier posts along the front
    for (let i = 0; i < 7; i++) mb.add('cyl', -0.90 + i * 0.30, 0.08, 1.06, 0.02, 0.30, 0.02, 0x8f959c, { noEdge: true });
    mb.add('box', 0, 0.34, 1.06, 1.86, 0.02, 0.02, 0x8f959c, { noEdge: true });

    // extra event detail: LED screen, speakers, garlands
    mb.add('box', 0, 0.44, -1.34, 0.92, 0.44, 0.05, 0x1c2430, { noEdge: true });
    mb.add('box', 0, 0.50, -1.32, 0.80, 0.32, 0.02, 0x2f6b8a, { glass: true });
    for (const sx of [-1.02, 1.02]) {
      mb.add('box', sx, 0.08, -0.98, 0.16, 0.42, 0.16, 0x2a2f36, { noEdge: true });
      mb.add('cyl', sx, 0.20, -0.98, 0.06, 0.06, 0.06, 0x141a20, { rz: Math.PI / 2, noEdge: true });
      mb.add('cyl', sx, 0.34, -0.98, 0.05, 0.05, 0.05, 0x141a20, { rz: Math.PI / 2, noEdge: true });
    }
    for (let i = 0; i < 9; i++)
      mb.add('dome', -1.00 + i * 0.25, 1.10, -1.44, 0.05, 0.05, 0.03, 0xe8a33a, { noEdge: true });

    // ministerial convoy: black cars with a police escort
    const car = (x, z, col, police) => {
      mb.add('box', x, 0.08, z, 0.30, 0.16, 0.62, col);
      mb.add('box', x, 0.24, z - 0.04, 0.26, 0.14, 0.34, col, { noEdge: true });
      mb.add('box', x, 0.25, z - 0.04, 0.24, 0.09, 0.30, 0x9fc8e0, { glass: true });
      if (police) mb.add('box', x, 0.38, z - 0.04, 0.16, 0.05, 0.10, 0x2a5aff, { noEdge: true });
      for (const sx of [-1, 1]) for (const sz of [-0.18, 0.18])
        mb.add('cyl', x + sx * 0.15, 0.06, z + sz, 0.06, 0.04, 0.06, 0x22262b, { rz: Math.PI / 2, noEdge: true });
    };
    car(-1.05, 0.75, 0x1b1f26, false);
    car(-0.62, 0.78, 0x1b1f26, false);
    car(-0.20, 0.75, 0xf2f2ec, true);
    // flag poles at the entrance
    for (const sx of [-1.20, 1.20]) {
      mb.add('cyl', sx, 0.08, 1.20, 0.02, 0.90, 0.02, 0xcfcfcf, { noEdge: true });
      mb.add('plane', sx + 0.14, 0.92, 1.20, 0.26, 0.16, 1, 0xe0702a);
    }
  };

  // ---- rooftop helipad markings on tall buildings -----------------
  const rooftopPad = (mb, w, d, y, col) => {
    mb.add('cyl24', 0, y, 0, Math.min(w, d) * 0.34, 0.02, Math.min(w, d) * 0.34, 0x3c4046, { noEdge: true });
    mb.add('cyl24', 0, y + 0.021, 0, Math.min(w, d) * 0.30, 0.004, Math.min(w, d) * 0.30, 0xf2f2ec, { noEdge: true });
    mb.add('cyl24', 0, y + 0.026, 0, Math.min(w, d) * 0.27, 0.004, Math.min(w, d) * 0.27, 0x3c4046, { noEdge: true });
    mb.add('box', -0.12, y + 0.03, 0, 0.08, 0.004, 0.34, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0.12, y + 0.03, 0, 0.08, 0.004, 0.34, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0, y + 0.03, 0, 0.16, 0.004, 0.08, 0xf2f2ec, { noEdge: true });
  };

  // ================= STYLE PASS: banks, hospitals, city palette ====
  // A modern banking hall: stone base, glazed curtain front, canopy,
  // ATM kiosk and a lit sign band.
  B.bank = (mb, r, th, o) => {
    o.wall = 0xe8e4da;
    const stone = 0xcfc8b8, wallc = 0xe8e4da, glass = 0x8fbcd6,
          frame = 0xb8bcc2, green = 0x1f6f4a, gold = 0xd8b24a;
    mb.add('box', 0, 0, 0, 2.45, 0.24, 2.05, stone);
    mb.add('box', 0, 0.24, -0.06, 2.25, 1.28, 1.62, wallc);
    // glazed front bays with mullions
    for (let i = -1; i <= 1; i++) {
      mb.add('box', i * 0.62, 0.34, 0.75, 0.54, 0.92, 0.05, glass, { glass: true });
      mb.add('box', i * 0.62 + 0.29, 0.34, 0.78, 0.05, 0.98, 0.05, frame, { noEdge: true });
    }
    mb.add('box', 0, 0.34, 0.78, 1.98, 0.05, 0.05, frame, { noEdge: true });
    mb.add('box', 0, 1.24, 0.78, 1.98, 0.05, 0.05, frame, { noEdge: true });
    // entrance canopy on slim columns
    mb.add('box', 0, 1.30, 1.00, 1.70, 0.07, 0.62, green, { noEdge: true });
    for (const x of [-0.72, 0.72]) mb.add('cyl', x, 0.24, 1.22, 0.035, 1.02, 0.035, frame, { noEdge: true });
    mb.add('box', 0, 0.24, 0.86, 0.62, 0.82, 0.05, 0x2f4258, { noEdge: true });
    mb.add('box', 0, 0.24, 1.02, 0.90, 0.08, 0.34, 0xc9bba2, { noEdge: true });
    // sign band + gold crest
    mb.add('box', 0, 1.34, 0.82, 1.55, 0.24, 0.06, green, { noEdge: true });
    mb.add('box', 0, 1.40, 0.86, 0.34, 0.12, 0.02, gold, { noEdge: true });
    mb.add('cyl', 0, 1.72, -0.06, 0.10, 0.42, 0.10, gold, { noEdge: true });
    // cornice + parapet + rooftop plant
    band(mb, 2.25, 1.62, 1.50, 0.12, stone, 0.16);
    parapet(mb, 2.30, 1.68, 1.62, 0.20, wallc, stone);
    acUnit(mb, -0.62, 1.62, -0.35, 0xd7d9da);
    // ATM kiosk at the corner
    mb.add('box', 0.86, 0.24, 1.05, 0.44, 0.62, 0.36, 0x2f4258, { noEdge: true });
    mb.add('box', 0.86, 0.24, 1.24, 0.30, 0.42, 0.02, glass, { glass: true });
    mb.add('box', 0.86, 0.86, 1.05, 0.50, 0.05, 0.42, green, { noEdge: true });
    // steps
    for (let i = 0; i < 2; i++) mb.add('box', 0, 0.06 + i * 0.09, 1.30 - i * 0.10, 1.30 - i * 0.12, 0.09, 0.22, 0xc9bba2, { noEdge: true });
  };

  // A contemporary hospital: white body, teal band, glazed atrium,
  // ambulance canopy and a rooftop helipad with an H.
  B.hospital = (mb, r, th, o) => {
    o.wall = 0xf2f3f0;
    const wallc = 0xf2f3f0, teal = 0x2f8f8a, stone = 0xb7b2a6,
          frame = 0xe9ebec, glass = 0x9fd0e8;
    mb.add('box', 0, 0, 0, 2.55, 0.22, 1.85, stone);
    mb.add('box', 0, 0.22, 0, 2.50, 1.78, 1.80, wallc);
    // horizontal floor bands
    for (let f = 1; f <= 2; f++) band(mb, 2.50, 1.80, 0.22 + f * 0.58, 0.07, teal, 0.10);
    band(mb, 2.50, 1.80, 1.92, 0.10, stone, 0.14);
    parapet(mb, 2.50, 1.80, 2.02, 0.18, wallc, stone);
    // rooftop helipad with H
    mb.add('cyl24', 0.62, 2.02, 0, 0.56, 0.04, 0.56, 0x3a3f46, { noEdge: true });
    mb.add('cyl24', 0.62, 2.06, 0, 0.44, 0.012, 0.44, 0xf2f2ec, { noEdge: true });
    mb.add('cyl24', 0.62, 2.072, 0, 0.40, 0.008, 0.40, 0x3a3f46, { noEdge: true });
    mb.add('box', 0.52, 2.08, 0, 0.06, 0.008, 0.30, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0.72, 2.08, 0, 0.06, 0.008, 0.30, 0xf2f2ec, { noEdge: true });
    mb.add('box', 0.62, 2.08, 0, 0.20, 0.008, 0.06, 0xf2f2ec, { noEdge: true });
    // red cross sign
    mb.add('box', 0, 1.28, 0.915, 0.13, 0.44, 0.04, 0xd43a34, { noEdge: true });
    mb.add('box', 0, 1.43, 0.915, 0.44, 0.13, 0.04, 0xd43a34, { noEdge: true });
    // window bands
    for (let f = 0; f < 2; f++) {
      const y = 0.46 + f * 0.58;
      for (const x of [-0.95, -0.48, 0.48, 0.95])
        win(mb, x, y, 0.915, 0.32, 0.36, 0, glass, frame, { mullion: true, sill: stone });
      win(mb, -1.265, y, 0, 0.32, 0.36, 3, glass, frame, { sill: stone });
      win(mb, 1.265, y, 0, 0.32, 0.36, 2, glass, frame, { sill: stone });
    }
    // glazed atrium entrance + ambulance canopy
    mb.add('box', 0, 0.22, 0.92, 0.92, 0.72, 0.05, glass, { glass: true });
    mb.add('box', 0, 0.94, 0.92, 0.96, 0.06, 0.08, teal, { noEdge: true });
    mb.add('box', 0, 1.00, 1.16, 1.30, 0.07, 0.50, teal, { noEdge: true });
    for (const x of [-0.58, 0.58]) mb.add('cyl', x, 0.22, 1.34, 0.03, 0.78, 0.03, frame, { noEdge: true });
    mb.add('box', 0, 0, 1.24, 1.34, 0.08, 0.34, 0xc9bba2, { noEdge: true });
    // ambulance bay marking
    mb.add('box', 1.02, 0.23, 1.20, 0.42, 0.005, 0.28, 0xd43a34, { noEdge: true });
    drain(mb, -1.28, -0.30, 1.85, 0x8a8f94);
  };

  // ---- softer, more modern city palette ----------------------------
  if (OC.THEMES) {
    const P = OC.THEMES;
    if (P.temperate) { P.temperate.wall = [0xf3efe4, 0xe9e2d2, 0xdfd7c4, 0xf6f2e8, 0xe4dccb, 0xd6dde0, 0xcfd8dc, 0xefe4d0];
      P.temperate.roof = [0xb85a3c, 0xa8503a, 0x9c4a38, 0xc06a44, 0x8f4a3c]; }
    if (P.lush) { P.lush.wall = [0xf6f3e8, 0xf0e6cf, 0xe8d9c4, 0xdfe8dc, 0xf2ece0, 0xe6dcc4];
      P.lush.roof = [0xa8503a, 0x94473a, 0xb85a3c, 0x5f7f5a]; }
    if (P.arid) { P.arid.wall = [0xefe3c8, 0xe6d6b4, 0xf4ecd8, 0xdcc9a4, 0xf0e6cc];
      P.arid.roof = [0xbc5f3f]; }
    if (P.cold) { P.cold.wall = [0xe0dbd0, 0xd2ccc0, 0xe8e3d8, 0xc4ccd0, 0xe4d8c0];
      P.cold.roof = [0x5a626c, 0x6a5a52, 0x7a4a40]; }
  }

  // ================= BAKED-IN detail for public buildings ==========
  if (B.court) {
    const base = B.court;
    B.court = (mb, r, th, o) => {
      base(mb, r, th, o);
      // colonnade shadow line + steps in front
      for (const s of [-1, 1]) {
        mb.add('box', s * 0.95, 0, 1.05, 0.14, 0.90, 0.14, 0xe8e2d2, { noEdge: true });
        mb.add('box', s * 0.95, 0.90, 1.02, 0.20, 0.07, 0.20, 0xd8d0bd, { noEdge: true });
      }
      mb.add('box', 0, 0, 1.12, 1.9, 0.06, 0.28, 0xc9bba2, { noEdge: true });
    };
  }

  // tall buildings get a rooftop pad so a helicopter can set down on them
  if (B.office) {
    const bo = B.office;
    B.office = (mb, r, th, o) => {
      bo(mb, r, th, o);
      const fl = 6, fh = 0.64;
      if (r() < 0.55) rooftopPad(mb, 2.0, 2.0, fl * fh + 0.12, 0x3c4046);
    };
  }
  if (B.tower) {
    const bt = B.tower;
    B.tower = (mb, r, th, o) => {
      bt(mb, r, th, o);
      rooftopPad(mb, 1.2, 1.2, 4.98, 0x3c4046);
    };
  }

  // ================= TRAFFIC POST (real mast-arm signal) ===========
  // Slim kerbside pole with a mast arm over the carriageway and a
  // compact three-lens head, so the road stays clear for traffic.
  B.trafficpost = (mb, r, th, o) => {
    o.wall = 0x2f3438;
    const pole = 0x8a9096, dark = 0x22272c, head = 0x1b2024,
          red = 0xd2352a, amb = 0xe8a53a, grn = 0x2fae5a;
    const X = 1.30;                       // kerb line
    // foundation + pole
    mb.add('box', X, 0, 0, 0.26, 0.07, 0.26, 0x9aa0a6, { noEdge: true });
    mb.add('cyl', X, 0.07, 0, 0.058, 2.30, 0.058, pole);
    mb.add('cyl24', X, 2.34, 0, 0.065, 0.05, 0.065, dark, { noEdge: true });
    // mast arm reaching over the road
    mb.add('cyl24', X - 0.62, 2.22, 0, 0.048, 1.24, 0.048, pole, { rz: Math.PI / 2, noEdge: true });
    mb.add('box', X - 0.02, 2.12, 0, 0.10, 0.16, 0.10, dark, { noEdge: true });
    // signal head hanging from the arm
    const hx = X - 1.16, hy = 1.62;
    mb.add('box', hx, hy, 0, 0.30, 0.80, 0.24, head);
    mb.add('box', hx, hy + 0.80, 0, 0.34, 0.05, 0.28, dark, { noEdge: true });
    mb.add('box', hx, hy - 0.04, 0, 0.26, 0.03, 0.20, dark, { noEdge: true });
    mb.add('cyl24', hx, hy + 0.62, 0.10, 0.085, 0.03, 0.085, red, { rx: Math.PI / 2, glass: true });
    mb.add('cyl24', hx, hy + 0.38, 0.10, 0.085, 0.03, 0.085, amb, { rx: Math.PI / 2, glass: true });
    mb.add('cyl24', hx, hy + 0.14, 0.10, 0.085, 0.03, 0.085, grn, { rx: Math.PI / 2, glass: true });
    // hoods over each lens
    for (const dy of [0.62, 0.38, 0.14])
      mb.add('box', hx, hy + dy + 0.10, 0.13, 0.20, 0.03, 0.10, head, { noEdge: true });
    // pedestrian signal + push button on the pole
    mb.add('box', X - 0.16, 1.44, 0, 0.22, 0.30, 0.18, head);
    mb.add('box', X - 0.16, 1.56, 0.09, 0.13, 0.10, 0.02, 0xd2352a, { glass: true });
    mb.add('box', X - 0.16, 1.46, 0.09, 0.13, 0.07, 0.02, 0x2fae5a, { glass: true });
    mb.add('box', X - 0.09, 1.02, 0, 0.10, 0.14, 0.10, 0xd8b24a, { noEdge: true });
    // control cabinet at the kerb
    mb.add('box', X + 0.34, 0, -0.30, 0.28, 0.52, 0.22, 0xb9bec4);
    mb.add('box', X + 0.34, 0.52, -0.30, 0.32, 0.04, 0.26, 0x9aa0a6, { noEdge: true });
    // reflective band + kerb bollard
    mb.add('cyl24', X, 0.95, 0, 0.062, 0.12, 0.062, 0xe8c65a, { noEdge: true });
  };
})();
