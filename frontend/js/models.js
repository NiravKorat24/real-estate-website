// The nine sites, in metres, measured from the plans in each brochure.
// x runs right and z runs down the page of the printed plan; "up" is the compass bearing of the top of that page.

const C = {
  white: 0xf3efe7, cream: 0xe4d9c8, stone: 0xcfc6b8, grey: 0x9aa0a8, dark: 0x45474f, brown: 0x6a5142, tan: 0xa3876d,
  brick: 0xb9583d, rust: 0x8f4433, lawn: 0x7ba35c, sand: 0xe6dcc0, pave: 0xd4d6d6, tar: 0x767d88, track: 0xc78f5c, blue: 0x74b4c4, wood: 0x8a6748
};
const FH = 3.1, STILT = 3.8;

/* one tower. bays: half of the long front, from the centre outwards; ends: half of the short side */
function tower(g, x, z, turn, o) {
  const { L, W, floors = 14, bays, ends, notch, body = C.white, rail = C.grey, slab = C.white, core = C.dark, crown } = o;
  const t = g.sub(x, z, turn), H = floors * FH, y0 = STILT;
  t.box(0, 0, 0, L * 0.42, y0, W * 0.42, core);
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) t.box(i * (L - 1.4) / 6, 0, s * (W / 2 - 1.2), 0.8, y0, 0.8, C.stone);
  t.box(0, y0 - 0.3, 0, L, 0.3, W, slab);

  const cols = []; let e = 0;
  bays.forEach(([w, type, c], i) => { if (!i) { cols.push([0, w, type, c]); e = w / 2; } else { cols.push([e + w / 2, w, type, c], [-(e + w / 2), w, type, c]); e += w; } });
  const deep = { spine: -0.3, wall: 0, window: 0, balcony: 1.3, recess: 0.9, slot: 3.2 };

  // solid parts, one slice per bay, split at the end notch
  const slice = (cx, w, type, c) => {
    const d = W - 2 * deep[type], colr = c ?? body;
    if (!notch) return t.box(cx, y0, 0, w, H, d, colr);
    const lim = L / 2 - notch.d, a = Math.abs(cx) - w / 2, b = Math.abs(cx) + w / 2, s = Math.sign(cx) || 1;
    if (b <= lim) return t.box(cx, y0, 0, w, H, d, colr);
    if (a < lim) t.box(s * (a + lim) / 2, y0, 0, lim - a, H, d, colr);
    const p = Math.max(a, lim), hd = (d - notch.w) / 2;
    for (const k of [-1, 1]) t.box(s * (p + b) / 2, y0, k * (notch.w / 2 + hd / 2), b - p, H, hd, colr);
  };
  cols.forEach((c) => slice(...c));

  for (let f = 0; f < floors; f++) {
    const y = y0 + f * FH;
    for (const s of [-1, 1]) for (const [cx, w, type] of cols) {
      const zf = s * (W / 2 - deep[type]);
      if (type === 'balcony') {
        t.win(cx, y + 0.15, zf, w - 0.5, 2.3, 0.12);
        t.box(cx, y - 0.1, s * (W / 2 - 0.5), w, 0.22, 1.9, slab);
        t.box(cx, y + 0.12, s * (W / 2 + 0.38), w, 0.95, 0.1, rail);
      } else if (type === 'window') {
        t.win(cx, y + 0.8, zf, Math.min(w - 0.9, 2.1), 1.5, 0.14);
        t.box(cx, y + 0.45, zf + s * 0.18, Math.min(w - 0.4, 2.6), 0.18, 0.4, slab);
      } else if (type === 'recess') t.win(cx, y + 1, zf, 0.7, 1.2, 0.12);
    }
    let q = notch ? notch.w / 2 : 0;
    for (const [w, type] of ends) {
      for (const s of [-1, 1]) for (const k of q || w ? [-1, 1] : [1]) {
        const cz = k * (q + w / 2), xf = s * L / 2;
        if (type === 'window') { t.win(xf, y + 0.8, cz, 0.14, 1.5, Math.min(w - 0.9, 2)); t.box(xf + s * 0.18, y + 0.45, cz, 0.4, 0.18, Math.min(w - 0.4, 2.5), slab); }
        if (type === 'balcony') { t.win(xf, y + 0.15, cz, 0.12, 2.2, w - 0.8); t.box(xf + s * 0.5, y - 0.1, cz, 1.1, 0.2, w, slab); t.box(xf + s * 1, y + 0.1, cz, 0.1, 0.95, w, rail); }
      }
      q += w;
    }
  }

  t.hull(L, y0 + H, W);
  const top = y0 + H, wall = crown?.wall ?? 1.1, wc = crown?.wallColor ?? body;
  t.box(0, top, 0, L, 0.35, W, slab);
  for (const s of [-1, 1]) {
    t.box(0, top, s * (W / 2 - 0.15), L, wall, 0.3, wc);
    const hw = notch ? (W - notch.w) / 2 : W / 2;
    for (const k of [-1, 1]) t.box(s * (L / 2 - 0.15), top, k * (W / 2 - hw / 2), 0.3, wall, hw, wc);
  }
  t.box(0, top, 0, 6, 3.6, Math.min(7, W * 0.5), C.stone); t.box(0, top + 3.6, 0, 3, 1.6, 3, C.grey);
  if (crown?.frame) { // a portal that wraps the middle of the front and back
    const { w, h, c } = crown.frame;
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) { t.box(k * w / 2, y0, s * (W / 2 + 0.55), 0.55, H + h, 0.9, c); t.box(k * w / 2, top + h, 0, 0.55, 0.6, W + 2, c); }
      t.box(0, top + h, s * (W / 2 + 0.55), w + 0.55, 0.6, 0.9, c);
    }
  }
  if (crown?.fins) for (const s of [-1, 1]) for (const [fx, fw, c] of crown.fins) for (const k of [-1, 1]) t.box(k * fx, y0, s * (W / 2 + 0.2), fw, H + wall, 0.6, c);
  if (crown?.pergola) {
    for (const s of [-1, 1]) for (let i = -9; i <= 9; i++) t.box(i * L / 19, top + wall, s * (W / 2 - 0.4), 0.22, 2.1, 0.22, C.wood);
    for (const s of [-1, 1]) t.box(0, top + wall + 2.1, s * (W / 2 - 0.4), L, 0.35, 1.4, C.wood);
  }
  if (crown?.ring) t.ring(0, top + 4.6, 0, L, W);
  return t;
}

/* ground pieces */
const lawn = (g, x, z, w, d) => { g.box(x, 0.12, z, w, 0.2, d, C.lawn); };
const garden = (g, x, z, w, d) => { g.box(x, 0.12, z, w, 0.1, d, C.track); lawn(g, x, z, w - 2.4, d - 2.4); };
const wallRound = (g, x0, z0, x1, z1, gap, col = C.white) => { // boundary wall, open along gap = [side, from, to]
  const seg = (a, b, c, d) => { const w = Math.abs(c - a) || 0.35, e = Math.abs(d - b) || 0.35; if (w > 0.4 || e > 0.4) g.box((a + c) / 2, 0, (b + d) / 2, w, 1.7, e, col); };
  const [side, f, t] = gap;
  seg(x0, z0, x0, z1); side === 'n' ? (seg(x0, z0, f, z0), seg(t, z0, x1, z0)) : seg(x0, z0, x1, z0);
  side === 'e' ? (seg(x1, z0, x1, f), seg(x1, t, x1, z1)) : seg(x1, z0, x1, z1);
  side === 's' ? (seg(x0, z1, f, z1), seg(t, z1, x1, z1)) : seg(x0, z1, x1, z1);
};
const gate = (g, x, z, w, col, turn = 0) => {
  const t = g.sub(x, z, turn);
  for (const s of [-1, 1]) t.box(s * w / 2, 0, 0, 1.1, 5.4, 1.8, col);
  t.box(0, 5.4, 0, w + 3, 0.8, 3, col); t.win(0, 5.25, 0, w, 0.15, 2.4, 0);
};
const trees = (g, list) => list.forEach(([x, z, r = 1.5]) => g.tree(x, z, r));
const row = (g, x0, z0, x1, z1, n, r = 1.5) => { for (let i = 0; i < n; i++) g.tree(x0 + (x1 - x0) * i / (n - 1), z0 + (z1 - z0) * i / (n - 1), r); };
const cars = (g, x, z, n, step, turn = 0) => { for (let i = 0; i < n; i++) { if (i % 4 === 2) continue; const t = g.sub(turn ? x : x + i * step, turn ? z + i * step : z, 0); t.box(0, 0.15, 0, turn ? 4 : 1.8, 1.1, turn ? 1.8 : 4, [C.white, C.dark, C.grey, C.rust][i % 4]); } };

/* tower types */
const T = {
  heaven: { L: 24, W: 14.2, body: C.white, rail: C.grey, bays: [[4.2, 'spine', C.brown], [3.1, 'balcony'], [1.6, 'recess', C.brown], [2.2, 'window'], [3, 'balcony']], ends: [[3.4, 'window'], [3.4, 'window']], crown: { frame: { w: 14.2, h: 4.2, c: C.cream }, wall: 1.1 } },
  sunlightA: { L: 28, W: 18.3, body: C.cream, rail: C.dark, notch: { w: 3.4, d: 5 }, bays: [[7, 'balcony', C.dark], [2, 'wall', C.brown], [3.2, 'balcony', C.dark], [1.6, 'wall', C.brown], [3.7, 'window']], ends: [[3.6, 'window'], [3.4, 'window']], crown: { wall: 2.6 } },
  sunlightB: { L: 24.6, W: 19.3, body: C.cream, rail: C.dark, notch: { w: 4.2, d: 5.6 }, bays: [[7, 'balcony', C.dark], [1.4, 'wall', C.brown], [3.4, 'window'], [1, 'wall', C.brown], [3, 'window']], ends: [[3.6, 'window'], [3.6, 'window']], crown: { wall: 2.6 } },
  paradise: { L: 24, W: 23.4, body: C.white, rail: C.rust, notch: { w: 4.4, d: 4.6 }, bays: [[6.8, 'balcony', C.dark], [2.6, 'window'], [2.8, 'window'], [3.2, 'balcony', C.white]], ends: [[2.4, 'window'], [3.4, 'balcony'], [3.4, 'window']], crown: { pergola: 1, wall: 1.6, wallColor: C.cream } },
  stone: { L: 23.2, W: 23, body: C.white, rail: C.dark, notch: { w: 5, d: 5 }, bays: [[7.4, 'balcony', C.white], [3, 'window'], [3, 'window'], [1.9, 'wall']], ends: [[3, 'window'], [3.2, 'window'], [2.6, 'window']], crown: { wall: 1.4, fins: [[4, 0.6, C.brick], [10.6, 2, C.brick]] } },
  hill: { L: 21.7, W: 29.6, floors: 14, body: C.white, rail: C.white, bays: [[2.4, 'recess', C.dark], [2.6, 'window'], [1, 'wall', C.dark], [3.4, 'balcony'], [2.65, 'balcony']], ends: [[2.2, 'balcony'], [3.4, 'window'], [3.4, 'balcony'], [3.4, 'window']], crown: { ring: 1, wall: 1.2 } },
  twinA: { L: 27, W: 13.7, body: C.stone, rail: C.tan, slab: C.cream, notch: { w: 2.6, d: 4 }, bays: [[4, 'recess', C.dark], [3.1, 'balcony', C.dark], [2.2, 'recess', C.dark], [3.4, 'window'], [2.8, 'window']], ends: [[3.2, 'window']], crown: { frame: { w: 22.6, h: 2.4, c: C.tan }, wall: 1.4 } },
  twinB: { L: 20.5, W: 17, body: C.stone, rail: C.tan, slab: C.cream, notch: { w: 4, d: 5 }, bays: [[6, 'balcony', C.dark], [2.4, 'recess', C.dark], [3.2, 'window'], [1.65, 'window']], ends: [[3, 'window'], [2.8, 'window']], crown: { frame: { w: 17, h: 2.4, c: C.tan }, wall: 1.4 } },
  meritto: { L: 23, W: 16.5, floors: 13, body: C.cream, rail: C.dark, notch: { w: 1.8, d: 4.5 }, bays: [[3.6, 'recess', C.dark], [3.4, 'balcony', C.dark], [2.4, 'window'], [2, 'balcony', C.tan], [1.9, 'window']], ends: [[3.2, 'window'], [3.4, 'window']], crown: { wall: 3.2 } }
};

const HALF = Math.PI / 2;
export const SITES = {
  heaven: { up: 270, w: 34.6, d: 74, scale: 4, marks: [['Tower C', 0, -25.5, 1], ['Tower B', 0, -3.5, 1], ['Tower A', 0, 18.5, 1], ['Garden', -6, 35], ['Entry', 14, 34.4]], build(g) {
    g.box(0, 0, -1.5, 34.6, 0.12, 71, C.pave);
    for (const z of [-25.5, -3.5, 18.5]) tower(g, 0, z, 0, T.heaven);
    for (let i = 0; i < 9; i++) { const x = -15.4 + i * 3.1, d = 11 - i * 0.9; g.box(x, 0.1, 31.2 + d / 2, 3.1, 0.1, d, C.track); lawn(g, x, 31.2 + d / 2, i % 8 ? 3.1 : 1.6, d - 2.2); } // the garden narrows along the slanted road
    g.box(-12.5, 0.2, 34.4, 2.6, 2.4, 2.6, C.wood); g.box(-12.5, 0.2, 38.6, 2.6, 2.4, 2.6, C.wood); g.box(3, 0.2, 34, 2.6, 2.4, 2.6, C.wood);
    row(g, -16.5, -36, -16.5, 28, 14, 1.4); row(g, 16.5, -36, 16.5, 28, 12, 1.4); row(g, -14, -37, 14, -37, 9, 1.5);
    wallRound(g, -17.3, -38, 17.3, 33, ['s', -17.3, 17.3]); g.box(-17.3, 0, 37.8, 0.35, 1.7, 9.8, C.white);
    const f = g.sub(0, 38, 0.273); f.box(-3, 0, 0, 29, 2.2, 0.5, C.brown); f.win(-3, 2.2, 0, 29, 0.2, 0.6, 0); gate(f, 14.6, 0, 6.4, C.cream);
    f.box(0, 0.02, 8.4, 84, 0.08, 14, C.tar);
  } },
  sunlight: { up: 25, w: 35, d: 62, scale: 4, marks: [['Tower B', 5, -12, 1], ['Tower A', 0, 17, 1], ['Garden', -14, -18], ['Entry', 14, 33]], build(g) {
    g.box(0, 0, 0, 35, 0.12, 62, C.pave);
    tower(g, 4.4, -12, HALF, T.sunlightB); tower(g, 0, 17, 0, T.sunlightA);
    g.box(-14.4, 0.1, -20.3, 6.2, 0.12, 21, C.track); lawn(g, -15, -20.3, 4.6, 20.5);
    g.box(-2, 0.05, 29.5, 30, 0.12, 2.8, C.grey); cars(g, -14, 29.4, 9, 3);
    row(g, -16.6, -6, -16.6, 28, 8, 1.4); row(g, -10, -30.2, 16, -30.2, 7, 1.4);
    wallRound(g, -17.5, -31, 17.5, 31.5, ['s', 9, 16.5]); gate(g, 12.7, 31.5, 7.5, C.cream);
    g.box(0, 0.02, 40, 74, 0.08, 14, C.tar);
  } },
  paradise: { up: 30, w: 37, d: 80, scale: 4, marks: [['Tower B', 0, -22, 1], ['Tower A', 0, 21.5, 1], ['Garden', 0, 0], ['Entry', -9, 41]], build(g) {
    g.box(0, 0, 0, 37, 0.12, 80, C.pave);
    tower(g, 0, -22.5, 0, T.paradise); tower(g, 0, 21.5, 0, T.paradise);
    garden(g, -1.6, -0.4, 16, 18); g.box(9, 0.1, -0.4, 4.6, 0.2, 18, C.rust); g.box(9, 0.2, -4, 2.4, 2.4, 2.4, C.wood);
    row(g, -17.6, -38, -17.6, 34, 14, 1.5); row(g, 17.6, -38, 17.6, 34, 14, 1.5); row(g, -12, -39, 12, -39, 6, 1.6);
    wallRound(g, -18.5, -40, 18.5, 40, ['s', -14, -4]); lawn(g, 7, 38, 20, 2.6);
    const e = g.sub(-9, 40.4, 0); e.box(-5.6, 0, 0, 2, 7, 2.4, C.dark); e.box(0, 6.2, 0, 13, 0.8, 3, C.white); e.box(10, 0, 0, 13, 3.6, 0.9, C.rust); e.win(10, 3.6, 0, 13, 0.2, 1, 0);
    g.box(0, 0.02, 49, 76, 0.08, 15, C.tar);
  } },
  stone: { up: 60, w: 36.6, d: 82, scale: 4, marks: [['Tower B', -1, -12, 1], ['Tower A', -1, 22, 1], ['Garden', -1, 5], ['Parking', 0, -34], ['Entry', -1, 42]], build(g) {
    g.box(0, 0, 0, 36.6, 0.12, 82, C.pave);
    tower(g, -1, -12.4, 0, T.stone); tower(g, -1, 21.8, 0, T.stone);
    lawn(g, -1, 4.7, 23, 7.4); g.tree(-12, 1.6, 1.5); g.tree(10, 1.6, 1.5);
    for (const [x, z, w, d] of [[-5, -38.6, 26, 4.2], [-6, -29.8, 23, 4.4], [16.4, 0, 3.8, 78]]) { g.box(x, 2.5, z, w, 0.2, d, C.grey); for (const s of [-1, 0, 1]) g.box(x + (w > d ? s * w * 0.45 : 0), 0, z + (w > d ? 0 : s * d * 0.48), 0.25, 2.5, 0.25, C.grey); }
    cars(g, -16, -38.6, 8, 3); cars(g, 16.4, -30, 16, 4.2, 1);
    row(g, -17.4, -34, -17.4, 34, 14, 1.5); lawn(g, -12, 39.6, 12.4, 2.8); lawn(g, 11, 39.6, 14.6, 2.8);
    wallRound(g, -18.3, -41, 18.3, 41, ['s', -5.6, 3.4], C.brick); gate(g, -1.1, 41, 9, C.brick);
    g.box(0, 0.02, 52, 78, 0.08, 18, C.tar);
  } },
  hill: { up: 0, w: 35, d: 63.5, scale: 4, marks: [['Silvassa Hill', 0, 0, 1], ['Garden', -6, 24], ['Sports court', 7, -29], ['Play area', -7, -29], ['Entry', 13, 31]], build(g) {
    g.box(0, 0, 0, 35, 0.12, 63.5, C.pave);
    tower(g, 0.2, -0.3, 0, T.hill);
    garden(g, -4.6, 24, 25, 10.6); for (let i = 0; i < 5; i++) g.box(-12 + i * 3.4, 0.3, 21.4, 0.8, 0.5, 3, C.white);
    g.box(-6.4, 0.12, -29, 9.6, 0.16, 4.2, C.track); g.box(6.6, 0.12, -29, 9.8, 0.16, 4.2, C.blue);
    g.box(0, 0.1, -22, 23, 0.16, 6.6, C.grey); g.box(0, 0.1, -25.4, 23, 1, 0.25, C.white); g.box(0, 0.1, -18.6, 23, 1, 0.25, C.white);
    row(g, -16.8, -22, -16.8, 16, 9, 1.5); row(g, 16.8, -22, 16.8, 26, 11, 1.4);
    wallRound(g, -17.5, -31.7, 17.5, 31.7, ['s', 8.6, 16]); gate(g, 12.3, 31.7, 7, C.white);
    g.box(0, 0.02, 42.5, 76, 0.08, 18, C.tar);
  } },
  twin: { up: 0, w: 58, d: 50, scale: 4, marks: [['Building A', 14.5, -2, 1], ['Building B', -12, 8, 1], ['Garden', -14, -19], ['Shops', 6, 19], ['Entry', 27, -21]], build(g) {
    g.box(0, 0, 0, 58, 0.12, 50, C.pave);
    g.box(18.5, 0, 0, 8.2, 4.6, 35, C.stone); g.box(0.6, 0, 13.6, 43.6, 4.6, 8.6, C.stone); // shops along both roads
    for (let i = 0; i < 7; i++) g.win(22.7, 0.4, -15.5 + i * 4.9, 0.2, 3.2, 3.8, 0);
    for (let i = 0; i < 11; i++) g.win(-19 + i * 3.85, 0.4, 18, 3, 3.2, 0.2, 0);
    g.box(19.4, 4.6, 0, 11, 0.5, 37, C.white); g.box(1.6, 4.6, 14.6, 46.6, 0.5, 11, C.white);
    tower(g, 15.4, -2.2, HALF, T.twinA); tower(g, -11.6, 7.4, 0, T.twinB);
    garden(g, -14, -19, 29, 10.8); g.box(-9.4, 0.1, -10.2, 18, 0.14, 5.8, C.grey);
    row(g, -28, -24, 26, -24, 12, 1.5); row(g, -28.2, -20, -28.2, 20, 9, 1.5);
    cars(g, -18, 21.4, 14, 3); cars(g, 26, -12, 11, 3, 1);
    g.box(6, 0.02, 32, 90, 0.08, 12, C.tar); g.box(36, 0.02, 0, 12, 0.07, 76, C.tar);
  } },
  meritto: { up: 20, w: 92, d: 50, scale: 4, marks: [['Three towers', 0, -6, 1], ['Garden', 2, 16], ['Entry', -40, 22]], build(g) {
    g.box(0, 0, 0, 92, 0.12, 50, C.pave);
    tower(g, 0, -8, 0, T.meritto); tower(g, -31, -1, HALF, T.meritto); tower(g, 31, -1, HALF, T.meritto);
    garden(g, 3, 16.6, 18, 10); g.box(-10.6, 0.12, 16.6, 6, 0.2, 9, C.rust); g.box(-10.6, 0.3, 16.6, 1.6, 2, 1.6, 0xe0b23c);
    row(g, -44, -23.6, 44, -23.6, 17, 1.7); row(g, -44, 23, 44, 23, 17, 1.3);
    wallRound(g, -46, -25, 46, 25, ['s', -44, -34]); g.box(-39, 5, 25, 14, 0.9, 3, C.rust); g.box(-33, 0, 25, 1.4, 5, 2.4, C.rust); g.box(-26, 0, 25, 12, 2.6, 0.7, C.rust); g.win(-26, 2.6, 25, 12, 0.2, 0.8, 0);
    g.box(0, 0.02, 34, 120, 0.08, 14, C.tar);
  } },
  bunglows: { up: 315, w: 138, d: 95, scale: 2.6, marks: [['Garden', 57, -24], ['Garden', 57, 32], ['Entry', 62, 1], ['Plots 42 to 53', -31, -24], ['Plots 54 to 65', 2, -24], ['Plots 66 to 77', 35, -24]], build(g) {
    const X = (p) => (p - 1415) * 0.2, Z = (p) => (p - 1514) * 0.2, col = [C.sand, 0xdccfa9];
    g.box(X(1388), 0, Z(1514), 128, 0.1, 95, C.pave);
    const plots = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) { const h = (z1 - z0) / n, d = Math.abs(Z(z0 + h) - Z(z0)); g.box(X((x0 + x1) / 2), 0.1, Z(z0 + h * (i + 0.5)), X(x1) - X(x0) - 0.4, 0.35, d - 0.4, col[(i + (x0 % 2)) % 2]); g.box(X((x0 + x1) / 2), 0.1, Z(z0 + h * i), X(x1) - X(x0), 0.8, 0.18, C.stone); } };
    for (const [a, b] of [[1168, 1231], [1231, 1294], [1328, 1393], [1393, 1459], [1495, 1561], [1561, 1628]]) plots(a, b, 1278, 1494, 6);
    plots(1072, 1134, 1278, 1596, 9); plots(1165, 1229, 1532, 1597, 2); plots(1229, 1294, 1532, 1750, 6);
    for (const [a, b] of [[1328, 1393], [1393, 1459], [1495, 1561], [1561, 1632]]) plots(a, b, 1532, 1750, 6);
    lawn(g, X(1702), Z(1385), 17, 43); lawn(g, X(1688), Z(1640), 12, 42);
    row(g, X(1080), Z(1272), X(1740), Z(1272), 20, 1.7); row(g, X(1066), Z(1290), X(1066), Z(1590), 11, 1.6); row(g, X(1290), Z(1757), X(1680), Z(1757), 13, 1.7);
    for (let i = 0; i < 9; i++) { const x = X(1150 + i * 58); g.box(x, 0, Z(1513), 0.16, 6, 0.16, C.dark); g.win(x + 0.6, 5.9, Z(1513), 1.2, 0.14, 0.3, 0); }
    g.sub(X(1722), Z(1514), HALF).box(0, 5.2, 0, 11, 1.2, 1.6, C.brick); for (const s of [-1, 1]) g.box(X(1722), 0, Z(1514) + s * 5, 2.4, 5.4, 1.6, C.brick);
    const r = g.sub(X(1812), Z(1514), -0.11); r.box(0, 0.02, 0, 32, 0.08, 124, C.tar); r.box(0, 0.06, 0, 2, 0.4, 120, C.lawn); for (let i = 0; i < 12; i++) r.tree(0, -52 + i * 9.5, 1.3);
  } },
  embro: { up: 0, w: 45, d: 79, scale: 3.6, marks: [['Plots 1 to 9', 0, -20], ['Plots 10 to 16', -6, 20], ['Common plot', 17.5, 18], ['18 m road', 0, -46], ['12 m road', 0, 46]], build(g) {
    const w = 5.03, x0 = -22.6, cols = [0xe9dcd2, 0xddcdc0];
    for (let i = 0; i < 9; i++) { const d = 38.6 + i * 0.17; g.box(x0 + w * (i + 0.5), 0, -d / 2 - (i > 1 ? 1 : 0), w - 0.2, 0.3, d, cols[i % 2]); }
    for (let i = 0; i < 7; i++) { const d = 39.4 - i * 0.35; g.box(x0 + w * (i + 0.5), 0, d / 2 + 0.3, w - 0.2, 0.3, d, cols[(i + 1) % 2]); }
    lawn(g, x0 + w * 8, 18, w * 2 - 0.3, 36);
    for (let i = 0; i <= 9; i++) for (const z of [-38.5, -0.4, i < 8 ? 38.5 : 35]) g.box(x0 + w * i, 0, z, 0.35, 2.2, 0.35, C.brick);
    for (const s of [-1, 1]) for (const z of [-33, -14, 3, 26]) { g.tree(s * 24.2, z, 1.7); g.tree(s * 24.4, z + 3.4, 1.4); }
    const a = g.sub(0, -47.5, 0.05); a.box(0, 0.02, 0, 90, 0.08, 18, C.tar); const b = g.sub(0, 45, 0.09); b.box(0, 0.02, 0, 90, 0.08, 12, C.tar);
  } }
};
