/**
 * 世界の地図
 * 8つの地域、集落の強さと位置、道、壁の位置、入口を通る道案内
 */

/* ---------- 世界 ---------- */
const W = 148;
const REG = [
  { n: 'オークの巣', x: 0, z: 0, r: 8, H: 400, g: '#7fb84a', l: ['#4f9a3a', '#6bb045'], k: 0 },
  {
    n: 'はじまりの集落',
    x: -32,
    z: 38,
    r: 16,
    H: 450,
    g: '#93c052',
    l: ['#5ea33f', '#86b83f'],
    k: 0,
    roof: '#c8553d',
    cl: '#c98f4e',
    men: [4, 6, 2],
  },
  {
    n: '麦畑の村',
    x: 62,
    z: 22,
    r: 17,
    H: 3000,
    g: '#cdb955',
    l: ['#d99f35', '#b7a53c'],
    k: 0,
    roof: '#a8682f',
    cl: '#4f7fb5',
    men: [4, 8, 3],
  },
  {
    n: '風車の村',
    x: 12,
    z: -66,
    r: 18,
    H: 15000,
    g: '#5fa75c',
    l: ['#2f7d4f', '#3c8f55'],
    k: 1,
    roof: '#3f6fa3',
    cl: '#e0dcc8',
    men: [3, 9, 4],
  },
  {
    n: '丸太の砦',
    x: -92,
    z: -20,
    r: 18,
    H: 80000,
    g: '#bd8a4c',
    l: ['#d9622b', '#c94a2a', '#e08a32'],
    k: 0,
    roof: '#6b4226',
    cl: '#8a3b2e',
    men: [2, 11, 5],
  },
  {
    n: '石壁の町',
    x: 22,
    z: 112,
    r: 19,
    H: 5e5,
    g: '#93a88a',
    l: ['#3f7468', '#55897a'],
    k: 1,
    roof: '#5b6470',
    cl: '#3d6b62',
    men: [2, 12, 6],
  },
  {
    n: '騎士の城下',
    x: 112,
    z: -72,
    r: 20,
    H: 2e6,
    g: '#dbe5e6',
    l: ['#eef6f5', '#bcd6d8'],
    k: 1,
    roof: '#2f4f8a',
    cl: '#dfe6ef',
    men: [0, 15, 7],
  },
  {
    n: '果ての王城',
    x: -92,
    z: -116,
    r: 21,
    H: 1e7,
    g: '#75638a',
    l: ['#9a55b8', '#b8487e'],
    k: 0,
    roof: '#3a2a4d',
    cl: '#2d2438',
    men: [0, 17, 8],
  },
];
const ponds = [
  [30, -22, 6],
  [-58, 6, 5.5],
  [-10, 72, 6],
  [92, 58, 7],
  [-46, -74, 7],
  [66, -104, 6],
].map((p) => ({ x: p[0], z: p[1], r: p[2] }));
const regionAt = (x, z) => {
  let b = 0,
    d = 1e9;
  REG.forEach((g, i) => {
    const e = hypot(x - g.x, z - g.z) - (i ? 0 : -15);
    if (e < d) ((d = e), (b = i));
  });
  return b;
};
const PA = (i) => (i == 3 ? { x: 8, z: -4 } : REG[[0, 0, 0, 0, 1, 1, 2, 3][i]]);
/* 集落の壁: 半径v.w の輪。道が通るところ(弱い集落は反対側にも)に入口がある */
for (let i = 1; i < 8; i++) {
  const v = REG[i],
    a = PA(i),
    dx = v.x - a.x,
    dz = v.z - a.z,
    L = hypot(dx, dz);
  v.w = v.r + 1.5;
  let an = 0;
  for (let t = 1; t > 0; t -= 0.002) {
    const w = sin(t * PI * 3) * 3,
      x = a.x + dx * t + (dz / L) * w - v.x,
      z = a.z + dz * t - (dx / L) * w - v.z;
    if (hypot(x, z) > v.w) {
      an = atan2(z, x);
      break;
    }
  }
  v.gates = (i < 4 ? [an, an + PI] : [an]).map((q) => ({
    a: q,
    x: v.x + cos(q) * v.w,
    z: v.z + sin(q) * v.w,
  }));
}
const GAP = 3.2,
  inV = (v, x, z) => hypot(x - v.x, z - v.z) < v.w,
  nearGate = (v, x, z) =>
    v.gates.reduce((a, q) => (hypot(q.x - x, q.z - z) < hypot(a.x - x, a.z - z) ? q : a));
const walled = (ax, az, bx, bz) => {
  if (era) return false;
  for (let i = 1; i < 8; i++) {
    const v = REG[i];
    if (abs(ax - v.x) < v.w + 9 && abs(az - v.z) < v.w + 9 && inV(v, ax, az) != inV(v, bx, bz)) {
      const x = (ax + bx) / 2,
        z = (az + bz) / 2,
        q = nearGate(v, x, z);
      return hypot(q.x - x, q.z - z) > 2.6;
    }
  }
  return false;
};
/* 壁の向こうへ行くときは、近い入口を通る */
const steer = (x, z, tx, tz) => {
  if (era) return [tx, tz];
  for (let i = 1; i < 8; i++) {
    const v = REG[i];
    if (abs(x - v.x) > v.w + 26 || abs(z - v.z) > v.w + 26) continue;
    const a = inV(v, x, z),
      b = inV(v, tx, tz);
    if (a != b) {
      const q = nearGate(v, x, z),
        ux = cos(q.a),
        uz = sin(q.a),
        along = (x - q.x) * ux + (z - q.z) * uz,
        off = abs((x - q.x) * uz - (z - q.z) * ux),
        sd = a ? -1 : 1;
      return off < 1.5 && along * sd < 4
        ? [q.x - ux * sd * 3, q.z - uz * sd * 3]
        : [q.x + ux * sd * 2.5, q.z + uz * sd * 2.5];
    }
  }
  return [tx, tz];
};
const pathD = (x, z) => {
  let d = 99;
  for (let i = 1; i < REG.length; i++) {
    const v = REG[i],
      a = PA(i),
      dx = v.x - a.x,
      dz = v.z - a.z,
      t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1),
      w = sin(t * PI * 3) * 3,
      L = hypot(dx, dz);
    d = min(d, hypot(x - a.x - dx * t - (dz / L) * w, z - a.z - dz * t + (dx / L) * w));
  }
  return d;
};
const GX = -1,
  GZ = -13.5; // 門の場所
const C = (h) => new T.Color(h);
const gcol = (() => {
  const g = REG.map((r) => C(r.g)),
    dirt = C('#c9a066'),
    stone = C('#a89f8a'),
    sand = C('#dcc887'),
    c = new T.Color();
  return (x, z, j) => {
    c.copy(g[regionAt(x + sin(z * 0.17) * 4, z + sin(x * 0.13) * 4)]);
    for (const p of ponds) if (hypot(x - p.x, z - p.z) < p.r + 1.8) c.lerp(sand, 0.8);
    if (pathD(x, z) < 1.9) c.lerp(dirt, 0.75);
    REG.forEach((r, i) => {
      if (i && hypot(x - r.x, z - r.z) < r.r - 1) c.lerp(dirt, 0.6);
    });
    if (hypot(x, z) < 8.5 || hypot(x - GX, z - GZ - 2.5) < 6) c.lerp(stone, 0.7);
    return c.multiplyScalar(1 + (j - 0.5) * 0.09);
  };
})();
