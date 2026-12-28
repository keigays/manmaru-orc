/**
 * 木・宝箱・人間・オーク
 * 木、報酬の決め方、宝箱、人間、緑のオーク、矢と破片
 */

/* 木 */
const trunkG = merge([[cyl(0.2, 0.32, 1.7), '#8a5c36', 0, 0.85]]);
const leafG = [
  merge([
    [ico(1.25, 1), '#fff', 0, 2.3, 0, 0.3, 0.2, 0, 1, 0.92, 1],
    [ico(0.85), '#f1f1f1', 0.55, 3.05, 0.15, 0.5, 0.8],
  ]),
  merge([
    [cone(1.35, 1.7, 7), '#e6e6e6', 0, 1.9],
    [cone(1.08, 1.5, 7), '#f4f4f4', 0, 2.75, 0, 0, 0.4],
    [cone(0.75, 1.3, 7), '#fff', 0, 3.55, 0, 0, 0.9],
  ]),
];
const fadeM = new T.MeshLambertMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.35,
  depthWrite: false,
});
const NT = 460,
  iTrunk = inst(trunkG, NT),
  iLeaf = leafG.map((q) => inst(q, NT)),
  iFade = leafG.map((q) => inst(q, 40, fadeM, false)),
  iStump = inst(
    merge([
      [cyl(0.36, 0.44, 0.4, 7), '#8a5c36', 0, 0.2],
      [cyl(0.3, 0.3, 0.04, 7), '#d9b27a', 0, 0.42],
    ]),
    NT,
  );
const iRock = inst(
  merge([
    [ico(1), '#fff', 0, 0.35, 0, 0.4, 0.3, 0.2, 1, 0.85, 1],
    [ico(0.55), '#ececec', 0.75, 0.2, 0.4],
  ]),
  170,
);
const iGrass = inst(
  merge([
    [cone(0.07, 0.5, 3), '#fff', 0, 0.25],
    [cone(0.07, 0.4, 3), '#eee', 0.16, 0.2, 0.05, 0, 0, -0.3],
    [cone(0.07, 0.38, 3), '#eee', -0.13, 0.19, 0.08, 0, 0, 0.3],
  ]),
  500,
  VM,
  false,
);
const ents = [],
  trees = [],
  men = [];
const rollReward = (e) => {
  let q = random(),
    t = 'hp';
  for (const [k, p] of e.man ? BAL.oddsMan : BAL.odds) {
    if (q < p) {
      t = k;
      break;
    }
    q -= p;
  }
  const big = e.man ? e.k == 3 || random() < BAL.humanJackpot : random() < BAL.treeJackpot,
    base =
      BAL.gain *
      pow(e.H, BAL.gainPow) *
      pow(max(1, e.H / BAL.lateFrom), BAL.latePow) *
      (e.f ? BAL.forestGain : e.man ? BAL.humanGain : BAL.treeGain) *
      (0.7 + random() * 0.7) *
      (big ? 3 : 1);
  if (t == 'atk' && base < 1 && random() > base) t = 'hp'; // 小さい木は攻撃力が出にくい
  const v =
    t == 'hp'
      ? base * 10
      : t == 'reg'
        ? base * 0.8
        : t == 'spd'
          ? (1 + max(0, Math.log10(e.H / 500)) * 0.6) * (big ? 3 : 1)
          : base;
  e.rew = { t, v: max(1, floor(v + random())), big };
};
const SIZES = [
  [0.35, 0.78, 0.6],
  [0.75, 1, 1],
  [0.95, 1.3, 2.5],
  [1, 1.75, 8],
];
const grid = new Map(),
  key = (x, z) => floor(x / 8) + ',' + floor(z / 8);
for (let i = 0; i < 26000 && trees.length < 2000; i++) {
  const x = (R() * 2 - 1) * (W - 2),
    z = (R() * 2 - 1) * (W - 2),
    q = R(),
    S = SIZES.find((s) => q < s[0]),
    r = 0.45 * S[1];
  if (
    !free(x, z, 1) ||
    pathD(x, z) < 3.2 ||
    rocks.some((o) => hypot(o.x - x, o.z - z) < o.s + 1.6) ||
    trees.some((t) => hypot(t.x - x, t.z - z) < 3.6 + S[1])
  )
    continue;
  const b = regionAt(x, z),
    v = REG[b];
  const e = {
    tree: 1,
    x,
    z,
    r,
    s: S[1],
    H: round(v.H * (b ? 0.9 : 1) * S[2] * (0.85 + R() * 0.3)),
    k: v.k,
    c: C(pick(v.l)).multiplyScalar(0.93 + R() * 0.14),
    ry: R() * 6,
    h: 3.7 * S[1],
    b,
    sh: 0,
    fall: 0,
    grow: 1,
    dead: 0,
  };
  e.hp = e.H;
  rollReward(e);
  trees.push(e);
  ents.push(e);
}
/* 宝箱: 各フィールドに1個、道と集落から離れた場所 */
const spots = [],
  boxes = REG.map((v, b) => {
    let best = null,
      bs = -1;
    for (let x = -W + 12; x < W - 10; x += 4)
      for (let z = -W + 12; z < W - 10; z += 4) {
        if (
          regionAt(x, z) != b ||
          !free(x, z, 3) ||
          spots.some((o) => hypot(o.x - x, o.z - z) < 55) ||
          rocks.some((o) => hypot(o.x - x, o.z - z) < o.s + 2.5) ||
          trees.some((t) => hypot(t.x - x, t.z - z) < t.r + 2)
        )
          continue;
        const q =
          min(pathD(x, z), 40) + hypot(x - v.x, z - v.z) * 0.5 + min(36, W - max(abs(x), abs(z))) * 0.9;
        if (q > bs) ((bs = q), (best = { x, z }));
      }
    spots.push(best);
    const o = new T.Group(),
      lid = new T.Group(),
      w = '#8a4f28',
      m = '#ffc93c';
    o.add(
      mesh(
        merge([
          [box(1.9, 0.9, 1.2), w, 0, 0.45],
          [box(0.2, 0.94, 1.26), m, -0.65, 0.47],
          [box(0.2, 0.94, 1.26), m, 0.65, 0.47],
          [box(1.96, 0.14, 1.26), m, 0, 0.86],
          [box(1.5, 0.06, 0.9), '#ffe27a', 0, 0.9],
        ]),
      ),
    );
    lid.position.set(0, 0.93, -0.6);
    lid.add(
      mesh(
        merge([
          [new T.CylinderGeometry(0.6, 0.6, 1.9, 8, 1, false, 0, PI), w, 0, 0, 0.6, 0, 0, PI / 2, 1, 1, 1],
          [box(0.2, 0.62, 1.26), m, -0.65, 0.3, 0.6],
          [box(0.2, 0.62, 1.26), m, 0.65, 0.3, 0.6],
          [box(0.4, 0.45, 0.16), '#fff3d9', 0, 0.05, 1.26],
        ]),
      ),
    );
    o.add(lid);
    const ray = new T.Mesh(
      new T.CylinderGeometry(0.35, 1.3, 11, 10, 1, true),
      new T.MeshBasicMaterial({
        color: '#ffd95a',
        transparent: true,
        opacity: 0.22,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    ray.position.y = 5.5;
    o.add(ray);
    o.position.set(best.x, 0, best.z);
    presentG.add(o);
    solids.push({ x: best.x, z: best.z, r: 0.9, v: 1 });
    return { ...best, lid, ray, o, op: 0, got: 0 };
  });
const grass = [];
for (let i = 0; i < 5200; i++) {
  const x = (R() * 2 - 1) * W,
    z = (R() * 2 - 1) * W;
  if (free(x, z, 0) && pathD(x, z) > 2) {
    const fl = R() < 0.12;
    grass.push({
      x,
      z,
      s: 0.7 + R() * 0.8,
      ry: R() * 6,
      c: fl ? C(pick(['#ffe27a', '#fff', '#ff9fb0'])) : gcol(x, z, 0.5).clone().multiplyScalar(0.82),
    });
  }
}

/* 人間 */
const skin = '#f0c08f';
const manG = (v, k) => {
  const armor = k == 3 ? '#e8b93c' : v.H > 1e6 ? '#d5dde4' : '#9aa3aa',
    cl = v.cl,
    body = [
      [cyl(0.3, 0.4, 0.8, 6), k == 1 || k == 3 ? armor : cl, 0, 0.95],
      [ico(0.32, 1), skin, 0, 1.65],
      [box(0.09, 0.09, 0.05), '#2b2118', -0.12, 1.68, 0.29],
      [box(0.09, 0.09, 0.05), '#2b2118', 0.12, 1.68, 0.29],
    ];
  if (k == 0) body.push([cone(0.5, 0.34, 8), '#d9b45a', 0, 1.99]);
  if (k == 1) body.push([cyl(0.34, 0.36, 0.3, 7), armor, 0, 1.9], [cone(0.1, 0.3, 4), v.roof, 0, 2.18]);
  if (k == 2) body.push([cone(0.4, 0.6, 6), '#4f7a45', 0, 1.98, -0.05]);
  if (k == 3)
    body.push(
      [cyl(0.36, 0.33, 0.26, 6), '#ffd24a', 0, 1.97],
      [box(0.85, 1.05, 0.08), v.roof, 0, 0.95, -0.4, 0.15],
    );
  return merge(body);
};
const weapG = [
  merge([
    [cyl(0.045, 0.045, 1.7, 5), '#8a5c36', 0, 0.3, 0.35, PI / 2],
    [box(0.4, 0.06, 0.1), '#9aa3aa', 0, 0.3, 1.2],
    [box(0.05, 0.05, 0.35), '#9aa3aa', -0.17, 0.3, 1.38],
    [box(0.05, 0.05, 0.35), '#9aa3aa', 0.17, 0.3, 1.38],
  ]),
  merge([
    [box(0.1, 0.05, 1.1), '#e8eef2', 0, 0.3, 0.75],
    [box(0.4, 0.08, 0.08), '#a8742f', 0, 0.3, 0.2],
  ]),
  merge([[new T.TorusGeometry(0.5, 0.045, 4, 8, PI), '#8a5c36', 0, 0.3, 0.1, 0, PI / 2, PI / 2]]),
];
weapG[3] = weapG[1];
const legG = merge([[box(0.18, 0.55, 0.2), '#5b4636', 0, -0.25]]),
  armG = (c) => merge([[box(0.16, 0.55, 0.18), c, 0, -0.22]]);
const KIND = [
  { n: 0, h: 1, a: 1, s: 1.15, sp: 4.6 },
  { h: 1.8, a: 1.5, s: 1.2, sp: 4.8 },
  { h: 1.2, a: 1.1, s: 1.12, sp: 4.2 },
  { h: 6, a: 2.4, s: 1.75, sp: 4.4 },
];
let kingLv = 0;
const kingMul = (b) => (b == 7 ? pow(1.15, kingLv) : 1);
const setMan = (e) => {
  if (e.mb) return setMob(e);
  const m = e.f ? 1 : kingMul(e.b);
  e.H = round(REG[e.b].H * (e.f ? BAL.forestHp : BAL.fortHp) * KIND[e.k].h * m * (0.9 + random() * 0.2));
  e.hp = e.H;
  e.atk =
    REG[e.b].H *
    (e.f ? BAL.forestAtk : BAL.fortAtk) *
    BAL.manAtk *
    KIND[e.k].a *
    (!e.f && e.b == 7 ? pow(BAL.kingAtk, kingLv) : 1);
  rollReward(e);
};
/* 森の人間: 1〜3人ずつ、あちこちに */
const camps = [];
for (let i = 0; i < 4000 && camps.length < 85; i++) {
  const x = (R() * 2 - 1) * (W - 8),
    z = (R() * 2 - 1) * (W - 8);
  if (
    free(x, z, 4) &&
    hypot(x, z) > 19 &&
    !REG.some(
      (v, i) =>
        i && hypot(v.x + cos(v.gates[0].a) * (v.w + 8) - x, v.z + sin(v.gates[0].a) * (v.w + 8) - z) < 15,
    ) &&
    !camps.some((c) => hypot(c.x - x, c.z - z) < 13)
  )
    camps.push({ x, z, b: regionAt(x, z), n: 1 + floor(R() * 3) });
}
REG.forEach((v, b) => {
  const vis = b ? v : REG[1],
    Gs = [0, 1, 2, 3].map((k) => manG(vis, k)),
    arm = armG(vis.cl);
  const make = (k, x, z, f) => {
    const o = new T.Group(),
      e = {
        man: 1,
        f,
        k,
        b,
        x,
        z,
        hx: x,
        hz: z,
        r: 0.42 * KIND[k].s,
        s: KIND[k].s,
        h: 2.5 * KIND[k].s,
        o,
        st: 0,
        cd: random(),
        wt: random() * 4,
        tx: x,
        tz: z,
        face: random() * 6,
        wind: 0,
        ph: 0,
        sh: 0,
        dead: 0,
        fall: 0,
        grow: 1,
      };
    o.add(mesh(Gs[k]));
    e.L = [-0.15, 0.15].map((p) => {
      const l = mesh(legG);
      l.position.set(p, 0.55, 0);
      o.add(l);
      return l;
    });
    e.A = [-0.42, 0.42].map((p) => {
      const l = new T.Group();
      l.position.set(p, 1.25, 0);
      l.add(mesh(arm));
      o.add(l);
      return l;
    });
    const w = mesh(weapG[k]);
    w.position.y = -0.75;
    e.A[1].add(w);
    o.scale.setScalar(e.s);
    o.visible = o.matrixWorldAutoUpdate = false;
    scene.add(o);
    setMan(e);
    men.push(e);
    ents.push(e);
    return e;
  };
  for (const c of camps)
    if (c.b == b) {
      const m = [];
      for (let q = 0; q < c.n; q++) {
        const u = R(),
          a = q * 2.1 + c.x;
        m.push(make(u < 0.55 ? 0 : u < 0.83 ? 1 : 2, c.x + cos(a) * 1.6, c.z + sin(a) * 1.6, 1));
      }
      m.forEach((e) => (e.mates = m));
    }
  if (!b) return;
  let slot = 0,
    guard = 0,
    tot = v.men[0] + v.men[1] + v.men[2] - v.gates.length * 2;
  const first = men.length;
  [...v.men, 1].forEach((n, k) => {
    for (let i = 0; i < n; i++) {
      let x,
        z,
        t = 0;
      if (k == 1 && guard < v.gates.length * 2) {
        const q = v.gates[guard >> 1],
          a = q.a + (guard % 2 ? 1 : -1) * 0.1;
        guard++;
        make(1, v.x + cos(a) * (v.r - 1), v.z + sin(a) * (v.r - 1), 0);
        continue;
      }
      const a0 = k == 3 ? 1.57 : (slot++ / tot) * 6.283 + 0.35 * b,
        rr = k == 3 ? 3 : v.r * [0.88, 0.36, 0.6][slot % 3];
      do {
        const a = a0 + t * 0.25;
        x = v.x + cos(a) * rr;
        z = v.z + sin(a) * rr;
      } while (solids.some((s) => hypot(s.x - x, s.z - z) < s.r + 0.8) && t++ < 20);
      make(k, x, z, 0);
    }
  });
  const m = men.slice(first);
  m.forEach((e) => (e.mates = m));
});

/* オーク */
const orc = new T.Group();
let orcB = new T.Group();
orc.add(orcB);
scene.add(orc);
let oL, oA;
{
  const G = '#6fae3e',
    G2 = '#86c24e',
    D = '#4e8330';
  orcB.add(
    mesh(
      merge([
        [ico(1.05, 2), G, 0, 1.25, 0, 0, 0, 0, 1.08, 1, 1.02],
        [ico(0.8, 2), '#c3d98a', 0, 1.12, 0.42, 0, 0, 0, 1, 0.95, 0.88],
        [ico(0.66, 1), G2, 0, 2.28, 0.18, 0, 0.3, 0, 1.05, 0.88, 1],
        [cone(0.2, 0.7, 5), G2, -0.86, 2.4, 0.1, 0, 0, 1.3],
        [cone(0.2, 0.7, 5), G2, 0.86, 2.4, 0.1, 0, 0, -1.3],
        [box(0.72, 0.2, 0.3), D, 0, 2.56, 0.62, 0.2],
        [box(0.17, 0.15, 0.08), '#fff6c8', -0.23, 2.39, 0.8],
        [box(0.17, 0.15, 0.08), '#fff6c8', 0.23, 2.39, 0.8],
        [box(0.08, 0.1, 0.06), '#5a1a10', -0.21, 2.38, 0.85],
        [box(0.08, 0.1, 0.06), '#5a1a10', 0.21, 2.38, 0.85],
        [ico(0.17), D, 0, 2.23, 0.86],
        [box(0.66, 0.12, 0.2), '#5c2f22', 0, 2.01, 0.72],
        [cone(0.09, 0.36, 5), '#fff3d9', -0.27, 2.12, 0.82],
        [cone(0.09, 0.36, 5), '#fff3d9', 0.27, 2.12, 0.82],
        [cone(0.16, 0.5, 5), '#3a2a20', 0, 3.03, 0.02, -0.3],
        [cyl(1.12, 1.04, 0.26, 10), '#6b4226', 0, 0.72],
        [box(0.3, 0.34, 0.12), '#fff3d9', 0, 0.72, 1.08],
        [box(0.95, 0.6, 0.1), '#8a5a30', 0, 0.42, 0.92],
        [box(0.95, 0.6, 0.1), '#8a5a30', 0, 0.42, -0.92],
      ]),
    ),
  );
  const leg = merge([
    [cyl(0.32, 0.36, 0.55, 7), G, 0, -0.2],
    [box(0.56, 0.2, 0.72), D, 0, -0.46, 0.12],
  ]);
  oL = [-0.5, 0.5].map((x) => {
    const l = mesh(leg);
    l.position.set(x, 0.56, 0);
    orc.add(l);
    return l;
  });
  const arm = [
    [ico(0.36, 1), G2, 0, 0],
    [cyl(0.24, 0.3, 0.85, 7), G, 0, -0.45],
    [ico(0.31, 1), G2, 0, -0.95],
  ];
  oA = [-1.12, 1.12].map((x, i) => {
    const p = new T.Group();
    p.position.set(x, 1.75, 0.05);
    p.add(
      mesh(
        merge(
          i
            ? [
                ...arm,
                [cyl(0.34, 0.13, 1.9, 7), '#8a5c36', 0, -0.95, 0.95, PI / 2],
                [ico(0.4), '#a06c40', 0, -0.95, 1.85],
                [cone(0.1, 0.32, 4), '#fff3d9', 0, -0.5, 1.75],
                [cone(0.1, 0.32, 4), '#fff3d9', 0.42, -0.95, 1.7, 0, 0, -1.57],
                [cone(0.1, 0.32, 4), '#fff3d9', -0.42, -0.95, 1.7, 0, 0, 1.57],
              ]
            : arm,
        ),
      ),
    );
    orcB.add(p);
    return p;
  });
}

/* 破片と矢 */
const iChip = inst(merge([[new T.TetrahedronGeometry(0.17), '#fff']]), 160, VM, false),
  chips = [];
const burst = (x, y, z, col, n, sp = 4) => {
  const c = C(col);
  for (let i = 0; i < n && chips.length < 160; i++) {
    const a = random() * 6.283;
    chips.push({
      x,
      y,
      z,
      vx: cos(a) * sp * random(),
      vy: 2 + random() * sp,
      vz: sin(a) * sp * random(),
      t: 0.6 + random() * 0.3,
      c,
      r: random() * 6,
    });
  }
};
const iArrow = inst(
    merge([
      [cyl(0.04, 0.04, 1.1, 4), '#8a5c36', 0, 0, 0, PI / 2],
      [cone(0.1, 0.25, 4), '#dfe6ea', 0, 0, 0.6, PI / 2],
      [box(0.22, 0.02, 0.25), '#e2543c', 0, 0, -0.5],
    ]),
    40,
  ),
  arrows = [],
  iBolt = inst(new T.OctahedronGeometry(0.34), 110, new T.MeshBasicMaterial({ color: '#fff' }), false),
  iEdge = inst(
    new T.OctahedronGeometry(0.34),
    110,
    new T.MeshBasicMaterial({ color: '#fff', side: T.BackSide }),
    false,
  ),
  EDGE = {
    '#8fe9ff': ['#ffffff', '#1226c9'],
    '#ffd24a': ['#ffe45a', '#5a1c00'],
    '#d45bff': ['#ff9af0', '#2a0038'],
    '#ff4da0': ['#ffb0d8', '#4a0030'],
    '#ff7a3c': ['#ffd08a', '#6a1200'],
  }; // 弾の中の色とふちの色
