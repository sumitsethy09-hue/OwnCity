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

  B.house = (mb, r, th, o) => {
    // Two-storey town house with a painted facade: accent plinth and door
    // surround, a bold band under the cornice, flower boxes, and either a
    // tiled roof with a dormer or a flat roof turned into a pergola terrace.
    // Tall and narrow so a row of them reads as a street, not as boxes.
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    const accent = th.accent || 0xc8452a, glass = th.glass || 0x8fbfdc;
    const frame = 0xf6f2e6, stone = 0xb0a48c, trim = shade(wc, 1.14);
    const w = 1.54 + r() * 0.20, d = 1.36 + r() * 0.16, h = 2.38 + r() * 0.28;
    o.wall = wc;
    const y0 = 0.20, FH = (h - y0) * 0.5, fz = d / 2;

    // accent plinth, painted body, corner pilasters
    mb.add('box', 0, 0, 0, w + 0.10, y0, d + 0.10, shade(accent, 0.70));
    mb.add('box', 0, y0, 0, w, h - y0, d, wc);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * (w / 2 - 0.04), y0, sz * (d / 2 - 0.04), 0.10, h - y0, 0.10, trim, { noEdge: true });
    // painted string course, accent band, deep cornice
    band(mb, w, d, y0 + FH - 0.04, 0.055, shade(accent, 0.92), 0.06);
    band(mb, w, d, h - 0.30, 0.09, accent, 0.12);
    band(mb, w, d, h - 0.13, 0.14, trim, 0.17);

    // entrance: painted surround, two steps, canopy
    mb.add('box', 0, 0, fz + 0.035, 0.48, 0.82, 0.05, accent, { noEdge: true });
    door(mb, 0, fz, 0.34, 0.68, th.door || 0x5a3a2a, frame, { canopy: shade(accent, 0.88) });

    const ww = 0.29, wh = 0.44, yG = y0 + FH * 0.56, yU = y0 + FH * 1.52;
    const shutter = shade(accent, 0.78);

    // ground floor: a striped shop awning on one side, shuttered windows on the other
    if (r() < 0.5) {
      const aw = r() < 0.5 ? accent : shade(rc, 0.9);
      mb.add('box', -w * 0.27, yG - 0.12, fz + 0.03, w * 0.40, 0.46, 0.05, 0x2f4258, { noEdge: true });
      mb.add('box', -w * 0.27, yG - 0.09, fz + 0.055, w * 0.34, 0.36, 0.02, glass, { glass: true });
      mb.add('box', -w * 0.27, yG + 0.18, fz + 0.02, w * 0.50, 0.05, 0.34, aw, { noEdge: true });
      for (let i = 0; i < 4; i++)
        mb.add('box', -w * 0.27 - w * 0.19 + i * w * 0.125, yG + 0.18, fz + 0.02, w * 0.06, 0.055, 0.35, shade(aw, 0.66), { noEdge: true });
      win(mb, w * 0.26, yG, fz + 0.015, ww, wh, 0, glass, frame, { mullion: true, sill: stone });
      shutters(mb, w * 0.26, yG, fz + 0.015, ww, wh, 0, shutter);
    } else {
      for (const s of [-1, 1]) {
        win(mb, s * w * 0.26, yG, fz + 0.015, ww, wh, 0, glass, frame, { mullion: true, sill: stone });
        shutters(mb, s * w * 0.26, yG, fz + 0.015, ww, wh, 0, shutter);
      }
    }

    // first floor: tall windows, flower boxes, juliet balcony
    for (const s of [-1, 1]) {
      win(mb, s * w * 0.26, yU, fz + 0.015, ww, wh, 0, glass, frame, { mullion: true, sill: stone });
      shutters(mb, s * w * 0.26, yU, fz + 0.015, ww, wh, 0, shutter);
      if (r() < 0.55) {
        mb.add('box', s * w * 0.26, yU - wh / 2 - 0.11, fz + 0.10, ww * 0.94, 0.10, 0.16, 0x8a5a3a, { noEdge: true });
        for (let i = 0; i < 3; i++)
          mb.add('box', s * w * 0.26 - ww * 0.28 + i * ww * 0.28, yU - wh / 2 - 0.05, fz + 0.10, 0.05, 0.07, 0.10, r() < 0.5 ? 0xe8506a : 0xf2b134, { noEdge: true });
      }
    }
    balcony(mb, 0, yU - wh / 2 - 0.19, fz + 0.02, w * 0.88, 0.28, 0, stone, shade(accent, 0.5));

    // side and back windows
    for (const s of [-1, 1]) {
      win(mb, s * (w / 2 + 0.015), yG, 0, 0.26, 0.38, s > 0 ? 2 : 3, glass, frame, { sill: stone });
      win(mb, s * (w / 2 + 0.015), yU, 0, 0.26, 0.38, s > 0 ? 2 : 3, glass, frame, { sill: stone });
    }
    win(mb, -w * 0.24, yU, -fz - 0.015, 0.28, 0.38, 1, glass, frame, { sill: stone });
    win(mb, w * 0.24, yG, -fz - 0.015, 0.28, 0.38, 1, glass, frame, { sill: stone });

    if (th.flat) {
      mb.add('box', 0, h, 0, w + 0.14, 0.09, d + 0.14, trim, { noEdge: true });
      parapet(mb, w + 0.14, d + 0.14, h + 0.09, 0.26, wc, accent);
      // pergola over the front half of the terrace
      pergola(mb, 0, h + 0.09, fz * 0.30, w * 0.78, d * 0.46, shade(accent, 0.78));
      bulkhead(mb, -w * 0.24, h + 0.09, -d * 0.14, shade(wc, 1.06));
      tank(mb, w * 0.26, h + 0.09, -d * 0.20, 0x2f8fb0);
      acUnit(mb, w * 0.06, h + 0.09, -d * 0.28, 0xd7d9da);
    } else {
      mb.add('prism', 0, h, 0, d + 0.28, 0.50 + r() * 0.10, w + 0.28, rc, { ry: Math.PI / 2 });
      mb.add('box', 0, h - 0.03, 0, w + 0.32, 0.05, d + 0.32, shade(rc, 0.78), { noEdge: true });
      for (const s of [-1, 1]) {
        mb.add('box', s * (w / 2 + 0.15), h - 0.05, 0, 0.05, 0.10, d + 0.30, shade(rc, 0.86), { noEdge: true });
        mb.add('cyl', s * (w / 2 + 0.16), h - 0.02, fz + 0.14, 0.035, h * 0.62, 0.035, 0x8a8f94, { noEdge: true });
      }
      mb.add('box', 0, h + 0.06, 0, w * 0.32, 0.06, d * 0.92, shade(rc, 1.12), { noEdge: true });
      // dormer over the street
      mb.add('box', 0, h + 0.08, fz * 0.40, 0.34, 0.26, 0.30, wc);
      mb.add('prism', 0, h + 0.34, fz * 0.40, 0.38, 0.16, 0.34, shade(rc, 0.9));
      win(mb, 0, h + 0.19, fz * 0.40 + 0.16, 0.16, 0.14, 0, glass, frame);
      // chimney
      mb.add('box', w * 0.26, h + 0.28, -d * 0.16, 0.17, 0.52, 0.17, shade(accent, 0.58));
      mb.add('box', w * 0.26, h + 0.55, -d * 0.16, 0.23, 0.05, 0.23, shade(accent, 0.42), { noEdge: true });
    }

    drain(mb, -w / 2 - 0.02, fz - 0.10, h - 0.16, 0x8a8f94);
    // low garden wall with accent gate posts
    mb.add('box', 0, 0, fz + 0.48, w * 0.94, 0.20, 0.16, 0x9a9382, { noEdge: true });
    for (const s of [-1, 1]) mb.add('box', s * w * 0.31, 0, fz + 0.48, 0.13, 0.36, 0.19, accent, { noEdge: true });
  };

  B.villa = (mb, r, th, o) => {
    // Modern villa: a tall main block, a low front wing whose roof becomes a
    // pergola terrace, corner glazing, a bold accent fin on the outer corner
    // and a small pool on the street side.
    const wc = rp(r, th.wall), rc = rp(r, th.roof);
    const accent = th.accent || 0x0f7a6c, glass = th.glass || 0x8fbfdc;
    const frame = 0xf6f2e6, stone = 0xbcb09a, trim = shade(wc, 1.16);
    o.wall = wc;
    const y0 = 0.20, H = 1.82;
    const bx = -0.26, bz = -0.22, bw = 2.02, bd = 1.54;
    const wx = 0.92, wz = 0.72, ww = 0.96, wd = 1.06;

    mb.add('box', 0, 0, 0.04, 2.74, y0, 2.12, stone);
    mb.add('box', bx, y0, bz, bw, H - y0, bd, wc);
    mb.add('box', wx, y0, wz, ww, 1.02, wd, wc);
    mb.add('box', bx + bw / 2 + 0.04, y0, bz, 0.10, H - y0 + 0.14, bd + 0.10, accent, { noEdge: true });
    band(mb, bw, bd, y0 + (H - y0) * 0.54, 0.06, accent, 0.07);
    band(mb, bw, bd, H - 0.12, 0.14, trim, 0.16);
    band(mb, ww, wd, 1.14, 0.09, shade(accent, 0.85), 0.11);

    // corner glazing on the street corner of the main block
    mb.add('box', bx - bw / 2 + 0.38, y0, bz + bd / 2 + 0.02, 0.70, 0.86, 0.06, glass, { glass: true });
    mb.add('box', bx - bw / 2 - 0.03, y0, bz + bd / 2 - 0.42, 0.06, 0.86, 0.76, glass, { glass: true });

    // door, canopy and steps on the wing
    door(mb, wx, wz + wd / 2, 0.36, 0.66, th.door || 0x5a3a2a, frame, { canopy: accent });

    // windows
    for (const x of [-1.02, -0.48])
      win(mb, x, 1.52, bz + bd / 2 + 0.015, 0.34, 0.40, 0, glass, frame, { mullion: true, sill: stone });
    win(mb, bx - bw / 2 - 0.015, 1.52, bz - 0.30, 0.30, 0.38, 3, glass, frame, { sill: stone });
    win(mb, bx - bw / 2 - 0.015, 0.80, bz + 0.34, 0.30, 0.38, 3, glass, frame, { sill: stone });
    win(mb, bx + 0.40, 0.88, bz - bd / 2 - 0.015, 0.44, 0.40, 1, glass, frame, { sill: stone });

    // terrace over the wing: slab, railing, pergola
    mb.add('box', wx, 1.23, wz, ww + 0.12, 0.07, wd + 0.12, shade(wc, 1.10), { noEdge: true });
    railing(mb, wx, 1.30, wz + wd / 2 + 0.04, ww + 0.08, shade(accent, 0.5));
    pergola(mb, wx, 1.30, wz - 0.12, ww * 0.84, wd * 0.66, shade(accent, 0.75));
    planter(mb, wx - ww * 0.32, 1.30, wz + wd * 0.30, 0.30, 0x3f7a45);

    if (th.flat) {
      mb.add('box', bx, H, bz, bw + 0.14, 0.09, bd + 0.14, trim, { noEdge: true });
      parapet(mb, bw + 0.14, bd + 0.14, H + 0.09, 0.24, wc, accent);
      tank(mb, bx - bw * 0.30, H + 0.09, bz - bd * 0.20, 0x2f8fb0);
      acUnit(mb, bx + bw * 0.24, H + 0.09, bz - bd * 0.24, 0xd7d9da);
    } else {
      mb.add('prism', bx, H, bz, bd + 0.26, 0.46, bw + 0.26, rc, { ry: Math.PI / 2 });
      mb.add('box', bx, H - 0.03, bz, bw + 0.30, 0.05, bd + 0.30, shade(rc, 0.78), { noEdge: true });
      mb.add('box', bx - bw * 0.22, H + 0.26, bz - bd * 0.16, 0.17, 0.50, 0.17, shade(accent, 0.6));
      mb.add('box', bx - bw * 0.22, H + 0.53, bz - bd * 0.16, 0.23, 0.05, 0.23, shade(accent, 0.45), { noEdge: true });
    }
    drain(mb, bx + bw / 2 + 0.10, bz + bd / 2 - 0.12, H - 0.16, 0x8a8f94);

    // pool with a stone coping on the street side
    mb.add('box', -0.96, 0, 1.14, 1.02, 0.10, 0.44, 0xd9d2c2, { noEdge: true });
    mb.add('box', -0.96, 0.02, 1.14, 0.90, 0.08, 0.32, 0x2fa8d0, { noEdge: true });
  };

  B.apartment = (mb, r, th, o) => {
    // Bold apartment block: painted stripes between the bays, planted
    // balconies, arcaded shops at street level and a rooftop terrace.
    const fl = 4 + ((r() * 3) | 0), fh = 0.88, h = fl * fh;
    const w = 2.26, d = 2.26;
    const wc = rp(r, th.wall);
    const accent = th.accent || 0xc8452a, glass = th.glass || 0x8fbfdc;
    const frame = 0xf6f2e6, stone = 0xb9a98d, trim = shade(wc, 1.14);
    o.wall = wc;

    mb.add('box', 0, 0, 0, w + 0.10, 0.34, d + 0.10, shade(accent, 0.52));
    mb.add('box', 0, 0.34, 0, w, h - 0.34, d, wc);

    // vertical stripes on all four faces
    for (const s of [-1, 1]) {
      for (const x of [-w * 0.44, w * 0.44])
        mb.add('box', x, 0.34, s * (d / 2 + 0.025), 0.18, h - 0.34, 0.05, accent, { noEdge: true });
      for (const z of [-d * 0.44, d * 0.44])
        mb.add('box', s * (w / 2 + 0.025), 0.34, z, 0.05, h - 0.34, 0.18, accent, { noEdge: true });
    }
    for (let f = 1; f < fl; f++) band(mb, w, d, 0.34 + f * fh - 0.06, 0.06, trim, 0.09);
    band(mb, w, d, h - 0.10, 0.12, trim, 0.18);

    // roof terrace
    mb.add('box', 0, h + 0.02, 0, w + 0.14, 0.07, d + 0.14, shade(trim, 0.96), { noEdge: true });
    parapet(mb, w + 0.14, d + 0.14, h + 0.09, 0.26, wc, accent);
    pergola(mb, 0, h + 0.09, d * 0.14, w * 0.64, d * 0.40, shade(accent, 0.78));
    bulkhead(mb, w * 0.28, h + 0.09, -d * 0.26, shade(wc, 1.04));
    tank(mb, -w * 0.30, h + 0.09, -d * 0.24, 0x2f8fb0);
    acUnit(mb, -w * 0.22, h + 0.09, d * 0.32, 0xd7d9da);

    // street level: two shops with awnings and a central entrance
    for (const s of [-1, 1]) {
      mb.add('box', s * w * 0.26, 0.34, d / 2 + 0.02, w * 0.38, 0.54, 0.05, 0x2f4258, { noEdge: true });
      mb.add('box', s * w * 0.26, 0.38, d / 2 + 0.05, w * 0.34, 0.42, 0.02, glass, { glass: true });
      awningStripe(mb, s * w * 0.26, 0.90, d / 2 + 0.03, w * 0.44, 0.32, s < 0 ? accent : shade(accent, 0.68));
    }
    door(mb, 0, d / 2, 0.38, 0.64, th.door || 0x34475a, frame, { canopy: shade(accent, 0.9) });

    // upper floors
    for (let f = 1; f < fl; f++) {
      const y = 0.34 + f * fh + fh * 0.48;
      for (const s of [-1, 1]) {
        win(mb, s * w * 0.27, y, d / 2 + 0.015, 0.36, 0.42, 0, glass, frame, { mullion: true, sill: stone });
        win(mb, s * (w / 2 + 0.015), y, 0, 0.36, 0.42, s > 0 ? 2 : 3, glass, frame, { mullion: true, sill: stone });
        if (f < fl - 1 && (f % 2 === 1)) {
          balcony(mb, s * w * 0.27, y - 0.26, d / 2 + 0.02, 0.56, 0.26, 0, stone, shade(accent, 0.55));
          planter(mb, s * w * 0.27, y - 0.26, d / 2 + 0.29, 0.42, 0x3f7a45);
        }
      }
      win(mb, 0, y, -d / 2 - 0.015, 0.34, 0.40, 1, glass, frame, { sill: stone });
    }
    drain(mb, -w / 2 - 0.06, -d / 2 + 0.14, h - 0.16, 0x8a8f94);
    drain(mb, w / 2 + 0.06, d / 2 - 0.14, h - 0.16, 0x8a8f94);
  };

  B.office = (mb, r, th, o) => {
    // Glass office: bold corner fins, a spandrel band per floor, a lit lobby
    // and a setback crown — either a glass box with a terrace or a pyramid.
    const fl = 6 + ((r() * 4) | 0), fh = 0.66, h = fl * fh;
    const w = 2.16, d = 2.16;
    const st = rp(r, th.wall);
    const accent = th.accent || 0xff6b35, glass = th.glass || 0x86b4d2;
    const frame = shade(accent, 0.85), trim = shade(st, 1.12);
    o.wall = st;

    mb.add('box', 0, 0, 0, w + 0.12, 0.32, d + 0.12, shade(accent, 0.48));
    mb.add('box', 0, 0.32, 0, w, h - 0.32, d, st);

    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * (w / 2 - 0.05), 0.32, sz * (d / 2 - 0.05), 0.17, h - 0.32, 0.17, accent, { noEdge: true });

    for (let f = 0; f < fl; f++) {
      const y0 = 0.32 + f * fh;
      band(mb, w, d, y0 + fh - 0.11, 0.08, trim, 0.11);
      const gy = y0 + 0.10, gh = fh - 0.24;
      for (let c = 0; c < 3; c++) {
        const x = -w / 2 + (c + 0.5) * w / 3;
        mb.win(x, gy + gh / 2, d / 2 + 0.012, w / 3 - 0.18, gh, 0, glass);
        mb.win(x, gy + gh / 2, -d / 2 - 0.012, w / 3 - 0.18, gh, 1, glass);
        mb.win(w / 2 + 0.012, gy + gh / 2, x, d / 3 - 0.18, gh, 2, glass);
        mb.win(-w / 2 - 0.012, gy + gh / 2, x, d / 3 - 0.18, gh, 3, glass);
      }
      for (const s of [-1, 1]) {
        for (let c = 1; c < 3; c++) {
          const x = -w / 2 + c * w / 3;
          mb.add('box', x, gy, s * (d / 2 + 0.02), 0.05, gh, 0.05, frame, { noEdge: true });
          mb.add('box', s * (w / 2 + 0.02), gy, x, 0.05, gh, 0.05, frame, { noEdge: true });
        }
      }
    }

    // lobby
    mb.add('box', 0, 0.32, d / 2 + 0.01, 1.02, 0.62, 0.06, 0x2f4258, { noEdge: true });
    mb.add('box', 0, 0.36, d / 2 + 0.04, 0.94, 0.54, 0.02, glass, { glass: true });
    mb.add('box', 0, 0.94, d / 2 + 0.24, 1.18, 0.06, 0.48, accent, { noEdge: true });
    mb.add('box', 0, 0, d / 2 + 0.24, 1.18, 0.09, 0.42, 0xc9bba2, { noEdge: true });

    // crown
    mb.add('box', 0, h, 0, w + 0.16, 0.08, d + 0.16, shade(trim, 0.94), { noEdge: true });
    parapet(mb, w + 0.16, d + 0.16, h + 0.08, 0.22, st, accent);
    if (r() < 0.55) {
      mb.add('box', 0, h + 0.08, 0, w * 0.66, 0.52, d * 0.66, shade(st, 1.05));
      mb.add('box', 0, h + 0.14, d * 0.34 + 0.02, w * 0.56, 0.34, 0.04, glass, { glass: true });
      mb.add('box', 0, h + 0.60, 0, w * 0.70, 0.06, d * 0.70, accent, { noEdge: true });
      mb.add('cyl', w * 0.24, h + 0.66, -d * 0.24, 0.03, 0.44, 0.03, 0x8a8f94, { noEdge: true });
    } else {
      mb.add('pyr', 0, h + 0.08, 0, w * 0.70, 0.80, d * 0.70, accent);
      mb.add('cyl', 0, h + 0.92, 0, 0.03, 0.44, 0.03, 0xd8b24a, { noEdge: true });
    }
    acUnit(mb, -w * 0.30, h + 0.08, -d * 0.30, 0xd7d9da);
  };

  B.tower = (mb, r, th, o) => {
    // Landmark clock tower: a stone base with arched openings, a shaft in the
    // city's wall colour, a gold clock stage, a steep crown and pennants.
    const wc = rp(r, th.wall);
    const accent = th.accent || 0xd8b24a;
    const glass = th.glass || 0x8fbfdc;
    const brick = shade(wc, 0.94), brick2 = wc, stone = shade(wc, 1.24), roofc = accent;
    o.wall = wc;

    // base block
    mb.add('box', 0, 0, 0.30, 2.55, 0.18, 2.05, shade(stone, 0.82));
    mb.add('box', 0, 0.18, 0.30, 2.50, 0.90, 2.00, brick);
    band(mb, 2.50, 2.00, 1.02, 0.09, stone, 0.16);
    mb.add('prism', 0, 1.11, 0.30, 2.66, 0.80, 2.16, brick2);
    for (const s of [-1, 1]) {
      mb.add('box', s * 0.72, 0.18, 1.31, 0.30, 0.52, 0.06, 0x2f4258, { noEdge: true });
      mb.add('cyl', s * 0.72, 0.70, 1.30, 0.15, 0.10, 0.15, 0x2f4258, { rx: Math.PI / 2, noEdge: true });
      win(mb, s * 1.26, 0.62, 0.30, 0.24, 0.46, s > 0 ? 2 : 3, glass, stone);
    }

    // shaft
    mb.add('box', 0, 1.11, -0.45, 1.25, 2.35, 1.25, brick);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * 0.58, 1.11, -0.45 + sz * 0.58, 0.10, 2.35, 0.10, stone, { noEdge: true });
    for (let i = 1; i < 4; i++) band(mb, 1.25, 1.25, 1.11 + i * 0.58, 0.05, stone, 0.07);
    win(mb, 0, 2.10, 0.18, 0.22, 0.50, 0, glass, stone, { mullion: true });
    win(mb, 0, 2.10, -1.08, 0.22, 0.50, 1, glass, stone);
    win(mb, 0.63, 2.10, -0.45, 0.22, 0.50, 2, glass, stone);
    win(mb, -0.63, 2.10, -0.45, 0.22, 0.50, 3, glass, stone);

    // clock stage in gold
    mb.add('box', 0, 3.46, -0.45, 1.42, 0.14, 1.42, accent, { noEdge: true });
    mb.add('box', 0, 3.60, -0.45, 1.05, 0.66, 1.05, brick2);
    const cy = 3.93, cl = 0xf7f3e3;
    mb.add('cyl', 0, cy, 0.08, 0.30, 0.05, 0.30, cl, { rx: Math.PI / 2 });
    mb.add('cyl', 0, cy, -0.98, 0.30, 0.05, 0.30, cl, { rx: -Math.PI / 2 });
    mb.add('cyl', 0.53, cy, -0.45, 0.30, 0.05, 0.30, cl, { rz: -Math.PI / 2 });
    mb.add('cyl', -0.53, cy, -0.45, 0.30, 0.05, 0.30, cl, { rz: Math.PI / 2 });
    mb.add('box', 0, cy, 0.11, 0.03, 0.17, 0.02, 0x222222, { noEdge: true });
    mb.add('box', 0, cy, 0.11, 0.13, 0.03, 0.02, 0x222222, { noEdge: true });

    // crown + pennants
    mb.add('box', 0, 4.26, -0.45, 1.10, 0.52, 1.10, brick);
    mb.add('box', 0, 4.78, -0.45, 1.26, 0.09, 1.26, accent, { noEdge: true });
    mb.add('pyr', 0, 4.87, -0.45, 1.30, 1.55, 1.30, roofc);
    mb.add('cyl', 0, 6.42, -0.45, 0.03, 0.40, 0.03, 0xd8b24a, { noEdge: true });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      mb.add('cyl', sx * 0.66, 4.78, -0.45 + sz * 0.66, 0.018, 0.52, 0.018, 0xcfcfcf, { noEdge: true });
      mb.add('plane', sx * 0.66 + sx * 0.13, 5.12, -0.45 + sz * 0.66, 0.26, 0.16, 1, accent);
    }

    // entrance porch
    mb.add('box', 0, 0, 1.42, 0.56, 0.74, 0.10, shade(wc, 0.55));
    mb.add('box', 0, 0.74, 1.44, 0.74, 0.08, 0.24, accent, { noEdge: true });
    mb.add('box', 0, 0, 1.50, 0.90, 0.06, 0.28, 0xc9bba2, { noEdge: true });
    for (const s of [-1, 1]) win(mb, s * 0.85, 0.55, 1.31, 0.28, 0.36, 0, glass, stone);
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

  // The office and the tower carry their own crowns now (a glass box or a
  // pyramid), so the old rooftop helipad pads are gone: they sat at a fixed
  // height and cut straight through the new silhouette.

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

  // ---- pergola: four posts and a slatted top ----------------------
  function pergola(mb, x, y, z, w, d, col) {
    const ph = 0.40;
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', x + sx * (w / 2 - 0.04), y, z + sz * (d / 2 - 0.04), 0.06, ph, 0.06, col, { noEdge: true });
    for (const sz of [-1, 1])
      mb.add('box', x, y + ph, z + sz * (d / 2 - 0.04), w + 0.08, 0.05, 0.07, col, { noEdge: true });
    const n = Math.max(3, Math.round(d / 0.15));
    for (let i = 0; i <= n; i++)
      mb.add('box', x, y + ph + 0.03, z - d / 2 + i * d / n, w, 0.03, 0.05, shade(col, 1.14), { noEdge: true });
  }

  // ---- railing: posts and a top rail ------------------------------
  function railing(mb, x, y, z, w, col) {
    const n = Math.max(3, Math.round(w / 0.18));
    mb.add('box', x, y + 0.32, z, w, 0.04, 0.035, col, { noEdge: true });
    for (let i = 0; i <= n; i++)
      mb.add('box', x - w / 2 + i * w / n, y, z, 0.022, 0.32, 0.022, col, { noEdge: true });
  }

  // ---- planter box with greenery ----------------------------------
  function planter(mb, x, y, z, w, col) {
    mb.add('box', x, y, z, w, 0.11, 0.15, 0xb0745a, { noEdge: true });
    for (let i = 0; i < 3; i++)
      mb.add('box', x - w * 0.30 + i * w * 0.30, y + 0.11, z, w * 0.24, 0.13, 0.13, col, { noEdge: true });
  }

  // ---- striped shop awning ----------------------------------------
  function awningStripe(mb, x, y, z, w, d, col) {
    mb.add('box', x, y, z + d / 2, w, 0.05, d, col, { noEdge: true });
    for (let i = 0; i < 4; i++)
      mb.add('box', x - w / 2 + (i + 0.5) * w / 4, y, z + d / 2, w / 8, 0.055, d + 0.01, shade(col, 0.6), { noEdge: true });
  }

  // ---- lit sign board ---------------------------------------------
  function signBoard(mb, x, y, z, w, col, lit) {
    mb.add('box', x, y, z, w, 0.20, 0.05, col, { noEdge: true });
    mb.add('box', x, y + 0.04, z + 0.032, w * 0.86, 0.11, 0.02, lit || 0xf6e3a8, { glass: true });
  }

  // ================= NEW: LUXURY PENTHOUSE =========================
  B.penthouse = (mb, r, th, o) => {
    // A luxury home: a low podium with a planted deck, a glazed living box
    // floating on it, and a wide terrace with a pool and a pergola.
    const wc = rp(r, th.wall);
    const accent = th.accent || 0x0f7a6c, glass = th.glass || 0x8fbfdc;
    const frame = 0xf6f2e6, stone = 0xb9ad95, trim = shade(wc, 1.18);
    o.wall = wc;
    const P = 0.92, gw = 1.72, gd = 1.44, gh = 1.10, gx = -0.12, gz = -0.20;

    // podium
    mb.add('box', 0, 0, 0, 2.62, 0.16, 2.24, shade(stone, 0.88));
    mb.add('box', 0, 0.16, 0, 2.52, P - 0.16, 2.14, shade(wc, 0.90));
    band(mb, 2.52, 2.14, P - 0.10, 0.10, accent, 0.12);
    // entrance on the podium
    door(mb, 0.86, 1.07, 0.36, 0.62, th.door || 0x5a3a2a, frame, { canopy: accent });

    // glazed living box
    mb.add('box', gx, P, gz, gw, gh, gd, shade(wc, 1.10));
    for (const s of [-1, 1]) {
      for (let c = 0; c < 3; c++) {
        const x = gx - gw / 2 + (c + 0.5) * gw / 3;
        mb.win(x, P + gh * 0.52, gz + s * (gd / 2 + 0.014), gw / 3 - 0.10, gh * 0.60, s > 0 ? 0 : 1, glass);
      }
      mb.win(gx + s * (gw / 2 + 0.014), P + gh * 0.52, gz, gd - 0.22, gh * 0.60, s > 0 ? 2 : 3, glass);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', gx + sx * (gw / 2 - 0.03), P, gz + sz * (gd / 2 - 0.03), 0.08, gh, 0.08, accent, { noEdge: true });
    mb.add('box', gx, P + gh, gz, gw + 0.16, 0.10, gd + 0.16, trim, { noEdge: true });
    mb.add('box', gx, P + gh + 0.10, gz, gw * 0.62, 0.22, gd * 0.62, shade(wc, 1.02));

    // terrace: railing, pool, pergola, planters
    railing(mb, gx, P + 0.10, gz + gd / 2 + 0.20, gw + 0.10, shade(accent, 0.5));
    mb.add('box', 0.72, P, 0.52, 0.86, 0.06, 0.62, 0xd9d2c2, { noEdge: true });
    mb.add('box', 0.72, P + 0.02, 0.52, 0.74, 0.05, 0.50, 0x2fa8d0, { noEdge: true });
    pergola(mb, -0.30, P, 0.80, 1.10, 0.46, shade(accent, 0.78));
    planter(mb, -1.10, P, 0.86, 0.28, 0x3f7a45);
    planter(mb, 1.14, P, -0.86, 0.28, 0x3f7a45);
  };

  // ================= NEW: GRAND HOTEL ==============================
  B.hotel = (mb, r, th, o) => {
    // Grand hotel: five floors of balconies, a porte-cochere on columns, a
    // sign band over the entrance and a rooftop restaurant under a pergola.
    const fl = 5, fh = 0.74, h = 0.40 + fl * fh;
    const w = 2.44, d = 1.96;
    const wc = rp(r, th.wall);
    const accent = th.accent || 0xd8b24a, glass = th.glass || 0x8fbfdc;
    const frame = 0xf6f2e6, stone = 0xb9ad95, trim = shade(wc, 1.16);
    o.wall = wc;

    mb.add('box', 0, 0, 0, w + 0.12, 0.24, d + 0.12, shade(stone, 0.85));
    mb.add('box', 0, 0.24, 0, w, h - 0.24, d, wc);
    for (const sx of [-1, 1]) for (const sz of [-1, 1])
      mb.add('box', sx * (w / 2 - 0.05), 0.24, sz * (d / 2 - 0.05), 0.12, h - 0.24, 0.12, trim, { noEdge: true });
    for (let f = 1; f < fl; f++) band(mb, w, d, 0.40 + f * fh - 0.05, 0.06, shade(accent, 0.92), 0.09);
    band(mb, w, d, h - 0.14, 0.14, trim, 0.18);

    // windows + balconies on every floor
    for (let f = 0; f < fl; f++) {
      const y = 0.40 + f * fh + fh * 0.52;
      for (const s of [-1, 1]) {
        win(mb, s * w * 0.28, y, d / 2 + 0.015, 0.34, 0.40, 0, glass, frame, { mullion: true, sill: stone });
        if (f > 0) {
          balcony(mb, s * w * 0.28, y - 0.24, d / 2 + 0.02, 0.50, 0.24, 0, stone, shade(accent, 0.55));
        }
        win(mb, s * (w / 2 + 0.015), y, 0, 0.30, 0.38, s > 0 ? 2 : 3, glass, frame, { sill: stone });
      }
      win(mb, 0, y, -d / 2 - 0.015, 0.40, 0.38, 1, glass, frame, { sill: stone });
    }

    // entrance: porte-cochere on two columns + sign band
    for (const x of [-0.62, 0.62]) mb.add('cyl', x, 0, d / 2 + 0.46, 0.055, 0.92, 0.055, trim);
    mb.add('box', 0, 0.92, d / 2 + 0.46, 1.60, 0.08, 0.72, accent, { noEdge: true });
    mb.add('box', 0, 1.00, d / 2 + 0.46, 1.52, 0.05, 0.66, shade(accent, 1.15), { noEdge: true });
    door(mb, 0, d / 2, 0.46, 0.66, th.door || 0x34475a, frame, {});
    signBoard(mb, 0, 1.34, d / 2 + 0.03, 1.10, shade(accent, 0.55), 0xf6e3a8);

    // rooftop restaurant
    mb.add('box', 0, h, 0, w + 0.14, 0.08, d + 0.14, trim, { noEdge: true });
    parapet(mb, w + 0.14, d + 0.14, h + 0.08, 0.22, wc, accent);
    pergola(mb, 0, h + 0.08, d * 0.16, w * 0.66, d * 0.40, shade(accent, 0.8));
    bulkhead(mb, -w * 0.28, h + 0.08, -d * 0.24, shade(wc, 1.04));
    tank(mb, w * 0.30, h + 0.08, -d * 0.26, 0x2f8fb0);
    drain(mb, w / 2 + 0.08, d / 2 - 0.14, h - 0.18, 0x8a8f94);
  };

  // ================= NEW: BAZAAR MARKET ============================
  B.market = (mb, r, th, o) => {
    // An open bazaar: paved plot, six stalls under striped canopies, crates
    // and a sign arch at the street.
    const wc = rp(r, th.wall);
    const accent = th.accent || 0xe02f6b, glass = th.glass || 0x9fc4d8;
    const frame = 0xf6f2e6, stone = 0xb9ab92, trim = shade(wc, 1.12);
    o.wall = wc;
    const cols = [0xe8506a, 0xf2b134, 0x2ec4b6, 0xf07f3f, 0x8e6ad8, 0x39b5a6];

    mb.add('box', 0, 0, 0, 2.70, 0.10, 2.30, stone);
    for (let i = 0; i < 4; i++) mb.add('box', 0, 0.10, -0.86 + i * 0.58, 2.62, 0.02, 0.06, shade(stone, 0.9), { noEdge: true });

    // two rows of three stalls
    for (let i = 0; i < 3; i++) {
      for (const sz of [-1, 1]) {
        const x = -0.86 + i * 0.86, z = sz * 0.52;
        const col = cols[(i + (sz > 0 ? 3 : 0)) % cols.length];
        // counter
        mb.add('box', x, 0.10, z, 0.70, 0.34, 0.44, shade(wc, 1.05));
        mb.add('box', x, 0.44, z, 0.74, 0.05, 0.48, shade(col, 1.1), { noEdge: true });
        // goods
        for (let k = 0; k < 3; k++)
          mb.add('box', x - 0.22 + k * 0.22, 0.49, z + 0.06, 0.14, 0.09, 0.16, cols[(i + k + 1) % cols.length], { noEdge: true });
        // four posts + striped canopy
        for (const sx of [-1, 1]) for (const dz of [-1, 1])
          mb.add('box', x + sx * 0.33, 0.10, z + dz * 0.20, 0.035, 0.72, 0.035, 0x8a8f94, { noEdge: true });
        mb.add('box', x, 0.82, z, 0.80, 0.05, 0.54, col, { noEdge: true });
        for (let k = 0; k < 4; k++)
          mb.add('box', x - 0.30 + k * 0.20, 0.82, z, 0.10, 0.055, 0.56, 0xf7f3e8, { noEdge: true });
        // little sign
        signBoard(mb, x, 0.60, z + 0.23, 0.42, shade(col, 0.7), 0xf6e3a8);
      }
    }

    // sign arch over the entrance
    for (const s of [-1, 1]) mb.add('box', s * 0.66, 0.10, 1.02, 0.10, 0.90, 0.10, accent, { noEdge: true });
    mb.add('box', 0, 0.96, 1.02, 1.46, 0.20, 0.12, accent, { noEdge: true });
    mb.add('box', 0, 1.01, 1.09, 1.24, 0.10, 0.02, 0xf6e3a8, { glass: true });
    drain(mb, -1.32, 1.06, 0.30, 0x8a8f94);
  };

  // ================= NEW: SHOPPING ARCADE ==========================
  B.arcade = (mb, r, th, o) => {
    // A shopping arcade: a row of glass shopfronts under a glazed barrel
    // canopy, an accent sign band and planters along the walk.
    const wc = rp(r, th.wall);
    const accent = th.accent || 0xff6b35, glass = th.glass || 0x9fc4d8;
    const frame = 0xf6f2e6, stone = 0xb9ab92, trim = shade(wc, 1.14);
    o.wall = wc;
    const w = 2.60, d = 1.60, h = 1.40;

    mb.add('box', 0, 0, 0, w + 0.10, 0.14, d + 0.10, stone);
    mb.add('box', 0, 0.14, -0.10, w, h, d - 0.30, wc);
    band(mb, w, d - 0.30, h - 0.10, 0.12, trim, 0.16);
    band(mb, w, d - 0.30, 0.20, 0.08, accent, 0.10);

    // shopfronts
    for (let i = 0; i < 3; i++) {
      const x = -w / 3 + i * w / 3;
      mb.add('box', x, 0.14, d / 2 - 0.14, w / 3 - 0.14, 1.02, 0.05, 0x2f4258, { noEdge: true });
      mb.add('box', x, 0.20, d / 2 - 0.11, w / 3 - 0.22, 0.88, 0.02, glass, { glass: true });
      signBoard(mb, x, 1.16, d / 2 - 0.10, w / 3 - 0.30, shade(accent, 0.85), 0xf6e3a8);
    }
    // glazed barrel canopy over the walk
    for (let i = 0; i < 5; i++) {
      const x = -w / 2 + (i + 0.5) * w / 5;
      mb.add('cyl', x, h + 0.02, d / 2 + 0.24, 0.10, w / 5, 0.10, accent, { rz: Math.PI / 2, noEdge: true });
    }
    mb.add('box', 0, h + 0.14, d / 2 + 0.24, w, 0.05, 0.42, 0xd8e8f0, { glass: true });
    for (const s of [-1, 1]) {
      mb.add('cyl', s * (w / 2 - 0.10), 0.14, d / 2 + 0.30, 0.04, h, 0.04, 0x8a8f94, { noEdge: true });
      planter(mb, s * (w / 2 - 0.36), 0.14, d / 2 + 0.34, 0.30, 0x3f7a45);
    }
    drain(mb, -w / 2 + 0.10, -d / 2 + 0.14, h - 0.18, 0x8a8f94);
  };

})();
