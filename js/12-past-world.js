/**
 * 過去の世界
 * 伝説の場所、痕跡、過去の地面、雑魚モンスター、岩の宝箱、光の粒
 */

/* ==================== 過去の世界と3大伝説 ==================== */
const BIO = [3, 2, 0, 3, 1, 2, 0, 1]; // 各地域の過去の姿 0:氷 1:魔 2:石 3:密林
const BN = ['永久凍土の原', '魔の荒野', '目覚めの石森', '太古の密林'];
const PAST = { H: 2.2e7, atk: 1.6e6, rock: 6e8 }; // 過去の雑魚の強さ、岩のかたさ
const LEG = [
  {
    n: '大鹿',
    t: '霜冠の大鹿',
    s: 'いのちを巡らせる、雪原の王',
    c: '#8fe9ff',
    c2: '#d9fff4',
    H: 3.2e9,
    sec: 27,
    sp: [1.16, 1.28, 1.38],
    pr: 2.4,
    r: 2.5,
    h: 8.5,
    cd: 31,
    ly: 4.6,
    pow: '復活の力',
    pd: '倒れても、その場でよみがえる',
    ult: '永久凍土の花園',
    v: 6,
  },
  {
    n: '大悪魔',
    t: '奈落の大悪魔',
    s: 'すべてを蝕む、闇のあるじ',
    c: '#d45bff',
    c2: '#ff5a8a',
    H: 3.2e9,
    sec: 26,
    sp: [1.12, 1.24, 1.34],
    pr: 2.8,
    r: 2.3,
    h: 8.5,
    cd: 33,
    ly: 5,
    pow: '魔のオーラ',
    pd: 'まわりの敵を削りつづける',
    ult: '終焉の月蝕',
    v: 7,
  },
  {
    n: '岩亀',
    t: '千古の岩亀',
    s: '大地そのものと呼ばれた守り神',
    c: '#ffd24a',
    c2: '#fff1a8',
    H: 3e9,
    sec: 26,
    sp: [1.32, 1.46, 1.56],
    pr: 1.7,
    r: 3.8,
    h: 6.5,
    cd: 38,
    ly: 3.6,
    pow: '無敵の力',
    pd: '少しのあいだ、なにも効かなくなる',
    ult: '大地の目覚め',
    v: 5,
  },
];
const POW = { reviveCd: 180, invTime: 5, invCd: 90, auraR: 6, auraDps: 1.5, auraTick: 0.15 };
const rng = (
  (q) => () =>
    (q = (q * 16807) % 2147483647) / 2147483647
)(4242);
const near2 = (l, x, z, r) => l.some((o) => hypot(o.x - x, o.z - z) < r + (o.r || 0));

/* ---- 場所を決める ---- */
const scan = (ok, score) => {
  let b = null,
    s = -1e9;
  for (let x = -W + 14; x < W - 12; x += 3)
    for (let z = -W + 14; z < W - 12; z += 3) {
      if (!ok(x, z)) continue;
      const q = score(x, z);
      if (q > s) ((s = q), (b = { x, z }));
    }
  return b || { x: 0, z: 40 };
};
const homes = men.map((e) => ({ x: e.hx, z: e.hz }));
const TR = LEG.map((l, i) => {
  const v = REG[l.v];
  return scan(
    (x, z) => {
      const d = hypot(x - v.x, z - v.z);
      return (
        regionAt(x, z) == l.v &&
        d > v.w + 8 &&
        free(x, z, 5) &&
        pathD(x, z) > 6 &&
        !near2(rocks, x, z, 5.5) &&
        !near2(boxes, x, z, 13) &&
        !near2(homes, x, z, 11)
      );
    },
    (x, z) => -hypot(x - v.x, z - v.z),
  );
});
const LAIR = TR.map((p, i) => (i == 1 ? { x: REG[7].x, z: REG[7].z } : p));
const fell = (x, z, r) => {
  for (const l of [trees, ents])
    for (let i = l.length; i--;) {
      const t = l[i];
      if (t.tree && hypot(t.x - x, t.z - z) < r + t.r) l.splice(i, 1);
    }
};
TR.forEach((p) => fell(p.x, p.z, 8));
const moundAt = [];
REG.forEach((v, b) => {
  const p = scan(
    (x, z) =>
      regionAt(x, z) == b &&
      free(x, z, 3) &&
      hypot(x, z) > 26 &&
      !near2(rocks, x, z, 4) &&
      !near2(boxes, x, z, 26) &&
      !near2(LAIR, x, z, 26) &&
      !near2(TR, x, z, 18) &&
      !near2(moundAt, x, z, 42),
    (x, z) => min(pathD(x, z), 30) + rng() * 18,
  );
  moundAt.push(p);
  fell(p.x, p.z, 3.5);
});
for (const t of trees) {
  t.H0 = t.H;
  t.c0 = t.c;
  const l = [
    ['#a9e6f2', '#e6fbff', '#7fcfe6'],
    ['#7a2145', '#9a3560', '#4d1f4f'],
    ['#7f9440', '#a89f4e', '#5f7f3a'],
    ['#1f7d5a', '#35a06a', '#6cc46a'],
  ][BIO[t.b]];
  t.c1 = C(l[floor(rng() * l.length)]).multiplyScalar(0.93 + rng() * 0.14);
  t.Hp = round(PAST.H * 0.8 * (t.H / (REG[t.b].H * (t.b ? 0.9 : 1))));
}

/* ---- 痕跡(今の世界) ---- */
const seg = (a, b, r0, r1, col, n = 5) => {
  const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
    l = d.length(),
    q = cyl(r1, r0, l, n);
  q.translate(0, l / 2, 0);
  q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
  q.translate(...a);
  return [q, col];
};
const antler = (s, k, c1, c2) => {
  const p = (q) => [q[0] * s * k, q[1] * k, q[2] * k],
    J = (a, b, r, e, c) => seg(p(a), p(b), r * k, e * k, c);
  return [
    J([0.2, 0, 0], [0.9, 1, -0.3], 0.17, 0.14, c1),
    J([0.9, 1, -0.3], [1.7, 2.1, -0.2], 0.14, 0.11, c1),
    J([1.7, 2.1, -0.2], [1.9, 3.3, 0.3], 0.11, 0.03, c2),
    J([0.9, 1, -0.3], [0.7, 2.2, 0.3], 0.1, 0.02, c2),
    J([1.3, 1.6, -0.25], [1.25, 2.9, -0.7], 0.1, 0.02, c2),
    J([1.7, 2.1, -0.2], [2.7, 2.7, -0.1], 0.1, 0.02, c2),
    J([0.5, 0.5, -0.15], [1.3, 0.8, 0.7], 0.09, 0.02, c2),
  ];
};
const glowM = (c, o = 0.9) =>
  new T.MeshBasicMaterial({
    color: c,
    transparent: true,
    opacity: o,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
const petal = (c, m) =>
  [0, 1, 2, 3, 4]
    .map((k) => [
      cone(0.16, 0.62, 4),
      c,
      cos(k * 1.257) * 0.26,
      0.2,
      sin(k * 1.257) * 0.26,
      sin(k * 1.257) * 1.05,
      0,
      -cos(k * 1.257) * 1.05,
      1,
      1,
      0.6,
    ])
    .concat([[ico(0.12), m, 0, 0.2]]);
const traces = TR.map((p, i) => {
  const o = new T.Group(),
    Q = [];
  if (i == 0) {
    Q.push(
      [ico(2.6), '#6f8f9f', 0, 0.2, 0, 0, 0.4, 0, 1.2, 0.35, 1],
      ...antler(-1, 1.45, '#e9e2cf', '#cfe9f2').map((a) => [...a, -0.3, 1, 0]),
      ...antler(1, 1.45, '#e9e2cf', '#cfe9f2').map((a) => [...a, 0.3, 1, 0]),
    );
    for (let k = 0; k < 14; k++) {
      const a = k * 0.45,
        r = 3.3 + (k % 3) * 0.8;
      for (const q of petal(k % 2 ? '#ffb3d0' : '#ffe9a0', '#fff')) {
        const [g0, c, x = 0, y = 0, z = 0, ...e] = q;
        Q.push([g0, c, cos(a) * r + x, y, sin(a) * r + z, ...e]);
      }
    }
    const ice = new T.Mesh(
      merge([
        [ico(2.7), '#bfeeff', 0, 2.6, 0, 0.3, 0.2, 0, 1.25, 1.25, 0.9],
        [cone(0.9, 3.6, 5), '#d8f6ff', -2.6, 1.5, 0.6, 0, 0, 0.35],
        [cone(0.8, 3, 5), '#d8f6ff', 2.7, 1.3, 0.4, 0, 0.5, -0.4],
      ]),
      new T.MeshLambertMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        emissive: '#2f7f9a',
        depthWrite: false,
      }),
    );
    o.add(ice);
  }
  if (i == 1) {
    Q.push(
      [box(5.5, 0.5, 5.5), '#3a3145', 0, 0.25],
      [box(4.3, 0.5, 4.3), '#4a3f57', 0, 0.7],
      [box(2.3, 6.2, 1.3), '#1d1726', 0, 4, 0, 0, 0, 0.05],
      [cone(1.3, 1.4, 4), '#1d1726', -0.17, 7.7, 0, 0, PI / 4, 0.05],
    );
    for (const [x, z] of [
      [-2.6, -2.6],
      [2.6, -2.6],
      [-2.6, 2.6],
      [2.6, 2.6],
    ]) {
      Q.push([cyl(0.28, 0.38, 1.9, 6), '#5d5566', x, 0.95, z]);
      for (let k = 0; k < 7; k++) {
        const t = k / 6;
        Q.push([
          tor(0.2, 0.06, 6),
          '#8a8494',
          lerp(x, x * 0.25, t),
          lerp(1.7, 3 + (z > 0 ? 0 : 1.6), t) - sin(t * PI) * 0.5,
          lerp(z, z * 0.25, t),
          (k % 2) * 1.57,
          atan2(x, z),
          0,
        ]);
      }
    }
    const m = new T.Mesh(
      merge([
        [box(0.12, 3.6, 0.04), '#fff', 0.1, 4, 0.67, 0, 0, 0.3],
        [box(0.12, 1.5, 0.04), '#fff', -0.35, 4.7, 0.67, 0, 0, -0.7],
        [box(0.12, 1.3, 0.04), '#fff', 0.45, 3.1, 0.67, 0, 0, -0.6],
      ]),
      glowM('#c04dff'),
    );
    o.add(m);
    o.userData.glow = m;
  }
  if (i == 2) {
    for (let k = 0; k < 26; k++) {
      const f = k / 26,
        y = 1 - f,
        r = Math.sqrt(1 - y * y),
        a = k * 2.4;
      Q.push([
        cyl(1.05, 1.3, 0.6, 6),
        ['#7d8a4a', '#8d8a72', '#6d7a42', '#9a937c'][k % 4],
        cos(a) * r * 4.2,
        y * 3 + 0.1,
        sin(a) * r * 4.2,
        sin(a) * r * 1.1,
        0,
        -cos(a) * r * 1.1,
      ]);
    }
    Q.push(
      [ico(4.1, 1), '#6f6a55', 0, -0.2, 0, 0, 0, 0, 1, 0.75, 1],
      [cyl(0.2, 0.3, 1.6, 5), '#8a5c36', 0.8, 3.7, 0.2],
      [ico(1), '#6ea043', 0.8, 4.9, 0.2],
      [ico(1.1), '#8d8a72', 0, 0.2, 4.4, 0, 0.5, 0, 1.3, 0.7, 1],
    );
  }
  o.add(mesh(merge(Q)));
  o.position.set(p.x, 0, p.z);
  presentG.add(o);
  solids.push({ x: p.x, z: p.z, r: [2.7, 2.9, 4.3][i], v: 1 });
  return o;
});
const TRT = [
  ['氷漬けの角', '氷の奥で、なにかがまだ脈打っている。'],
  ['鎖の石碑', '鎖は、外からではなく内側から引かれている。'],
  ['甲羅の丘', 'この丘は、ときどき息をしている。'],
];

/* ---- 過去の地面と飾り ---- */
const pastG = new T.Group();
pastG.visible = false;
scene.add(pastG);
const pcol = (() => {
  const A = [
      ['#d3e8f0', '#b4d8e6'],
      ['#4b3148', '#6d3044'],
      ['#8d9166', '#777d5c'],
      ['#3f9160', '#2f7d5c'],
    ].map((a) => a.map(C)),
    st = C('#a89f8a'),
    c = new T.Color();
  return (x, z, j) => {
    const b = BIO[regionAt(x + sin(z * 0.17) * 6 + sin(z * 0.05) * 5, z + sin(x * 0.13) * 6)],
      n = sin(x * 0.21 + sin(z * 0.13) * 2) + sin(z * 0.19 + sin(x * 0.11) * 2);
    c.copy(A[b][0]).lerp(A[b][1], clamp(n * 0.5 + 0.3, 0, 1));
    if (hypot(x, z) < 8.5 || hypot(x - GX, z - GZ - 2.5) < 6) c.lerp(st, 0.6);
    LAIR.forEach((p, i) => {
      const d = hypot(x - p.x, z - p.z);
      if (d < 11) c.lerp(C(['#eefcff', '#2a1830', '#b5ab7c'][i]), 0.7 * (1 - d / 14));
    });
    return c.multiplyScalar(1 + (j - 0.5) * 0.1);
  };
})();
let pastCol = null,
  nowCol = null,
  mapP = null;
const makePast = () => {
  const geo = ground.geometry,
    a = geo.attributes.position.array,
    c = new Float32Array(a.length);
  for (let i = 0; i < a.length; i += 9) {
    const k = pcol((a[i] + a[i + 3] + a[i + 6]) / 3, (a[i + 2] + a[i + 5] + a[i + 8]) / 3, random());
    for (let j = 0; j < 9; j += 3) {
      c[i + j] = k.r;
      c[i + j + 1] = k.g;
      c[i + j + 2] = k.b;
    }
  }
  nowCol = geo.attributes.color;
  pastCol = new T.BufferAttribute(c, 3);
  mapP = document.createElement('canvas');
  mapP.width = mapP.height = 200;
  const q = mapP.getContext('2d'),
    k = ((W + 4) * 2) / 200;
  for (let i = 0; i < 200; i++)
    for (let j = 0; j < 200; j++) {
      const x = (i - 100) * k,
        z = (j - 100) * k,
        p = ponds.find((p) => hypot(x - p.x, z - p.z) < p.r);
      q.fillStyle = p
        ? BIO[regionAt(p.x, p.z)] == 1
          ? '#ff7a3c'
          : '#4fb3d9'
        : '#' + pcol(x, z, 0.5).getHexString();
      q.fillRect(i, j, 1, 1);
    }
};
const iDeco = [
  merge([
    [cone(0.35, 1.9, 5), '#c9f3ff', 0, 0.8],
    [cone(0.26, 1.2, 5), '#9fdcf0', 0.42, 0.5, 0.1, 0, 0, -0.4],
    [cone(0.22, 1, 5), '#e6fbff', -0.36, 0.4, 0.1, 0, 0, 0.45],
  ]),
  merge([
    [cone(0.3, 1.8, 4), '#2a1a30', 0, 0.8, 0, 0.2, 0, 0.15],
    [cone(0.22, 1.2, 4), '#5a2140', 0.4, 0.5, 0, 0, 0, -0.5],
    [ico(0.16), '#ff5a6a', -0.35, 0.14, 0.2],
  ]),
  merge([
    [box(0.7, 1.3, 0.6), '#8d8a72', 0, 0.6, 0, 0, 0.4, 0.1],
    [box(0.76, 0.2, 0.66), '#7d8a4a', 0, 1.25, 0, 0, 0.4, 0.1],
    [ico(0.35), '#9a937c', 0.7, 0.15, 0.3],
  ]),
  merge([
    [cyl(0.12, 0.18, 0.9, 6), '#f0e6cf', 0, 0.45],
    [cone(0.75, 0.55, 8), '#ff7a5c', 0, 1.05],
    [cyl(0.08, 0.1, 0.5, 5), '#f0e6cf', 0.6, 0.25, 0.2],
    [cone(0.38, 0.3, 7), '#ffb03c', 0.6, 0.6, 0.2],
  ]),
].map((q) => inst(q, 60));
const deco = [];
for (let i = 0; i < 2600 && deco.length < 620; i++) {
  const x = (rng() * 2 - 1) * W,
    z = (rng() * 2 - 1) * W;
  if (
    hypot(x, z) < 11 ||
    hypot(x - GX, z - GZ) < 9 ||
    near2(ponds, x, z, 1.5) ||
    near2(LAIR, x, z, 7) ||
    near2(moundAt, x, z, 3.5) ||
    near2(rocks, x, z, 1) ||
    trees.some((t) => abs(t.x - x) < 1.5 && abs(t.z - z) < 1.5)
  )
    continue;
  deco.push({ x, z, b: BIO[regionAt(x, z)], s: 0.7 + rng() * 0.9, ry: rng() * 6 });
}

/* ---- 光の粒 ---- */
const iGlow = (() => {
    const o = new T.InstancedMesh(
      new T.OctahedronGeometry(0.16),
      new T.MeshBasicMaterial({
        transparent: true,
        opacity: 0.9,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
      460,
    );
    o.frustumCulled = false;
    o.count = 0;
    scene.add(o);
    return o;
  })(),
  glows = [];
const glow = (x, y, z, col, o = {}) => {
  if (glows.length >= 460) glows.shift();
  glows.push({
    x,
    y,
    z,
    vx: 0,
    vy: 1,
    vz: 0,
    t: 0,
    T: 1,
    s: 1,
    g: 0,
    c: typeof col == 'string' ? C(col) : col,
    ...o,
  });
};
const ring3 = (x, y, z, col, n, sp, o = {}) => {
  const c = C(col);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + random() * 0.2,
      q = sp * (0.7 + random() * 0.5);
    glow(x, y, z, c, {
      vx: cos(a) * q,
      vz: sin(a) * q,
      vy: 1 + random() * 3,
      T: 0.7 + random() * 0.7,
      s: 0.7 + random(),
      ...o,
    });
  }
};
/* 使い捨ての演出メッシュ */
const fxs = [];
const fx = (m, T0, fn) => {
  scene.add(m);
  fxs.push({ m, T: T0, t: 0, fn });
  fn(m, 0);
};
const fxEnd = (f) => {
  scene.remove(f.m);
  f.m.traverse((o) => {
    if (o.material && o.material !== VM) o.material.dispose();
    if (o.userData.own) o.geometry.dispose();
  });
};
const G_pil = new T.CylinderGeometry(1, 1, 1, 12, 1, true),
  G_rng = new T.RingGeometry(0.86, 1, 48),
  G_spk = merge([
    [cone(0.7, 3.4, 5), '#dff8ff', 0, 1.3],
    [cone(0.5, 2.2, 5), '#a8e8fb', 0.8, 0.8, 0.2, 0, 0, -0.4],
    [cone(0.45, 2, 5), '#c4f1ff', -0.7, 0.7, -0.2, 0, 0, 0.45],
  ]),
  G_rck = merge([
    [ico(1), '#8d8a72', 0, 0.5, 0, 0.4, 0.2],
    [ico(0.7), '#6f6a55', 0.9, 0.3, 0.4],
    [ico(0.6), '#a59c80', -0.8, 0.3, -0.3],
    [cone(0.5, 1.8, 4), '#9a937c', 0.1, 1.2],
  ]);
const pillar = (x, z, r, col, h = 9, T0 = 0.6) => {
  const m = new T.Mesh(G_pil, glowM(col));
  m.position.set(x, h / 2, z);
  fx(m, T0, (m, p) => {
    m.scale.set(r * (1 - p * 0.6), h * (0.4 + p), r * (1 - p * 0.6));
    m.material.opacity = 0.75 * (1 - p);
  });
};
const wave = (x, z, r, col, T0 = 0.6, y = 0.12) => {
  const m = new T.Mesh(G_rng, glowM(col));
  m.rotation.x = -PI / 2;
  m.position.set(x, y, z);
  fx(m, T0, (m, p) => {
    const s = 0.2 + r * (1 - (1 - p) * (1 - p));
    m.scale.set(s, s, 1);
    m.material.opacity = 0.9 * (1 - p);
  });
};
const spike = (x, z, s, geo, T0 = 0.9) => {
  const m = mesh(geo);
  m.position.set(x, 0, z);
  m.rotation.y = random() * 6;
  fx(m, T0, (m, p) => {
    const q = p < 0.15 ? p / 0.15 : p > 0.6 ? 1 - (p - 0.6) / 0.4 : 1;
    m.scale.set(s, s * max(0.01, q), s);
  });
};

/* ---- 過去の雑魚 ---- */
const mobG = (() => {
  const wolf = [
    merge([
      [ico(0.55, 1), '#dff1f8', 0, 0.95, -0.1, 0, 0, 0, 0.85, 0.85, 1.45],
      [ico(0.45), '#ffffff', 0, 1.1, 0.45],
      [cone(0.14, 0.7, 4), '#8fe3f7', 0, 1.6, -0.1, -0.4],
      [cone(0.12, 0.6, 4), '#8fe3f7', 0, 1.45, -0.55, -0.7],
      [cone(0.16, 0.8, 5), '#cfe9f4', 0, 1.15, -1.05, -1.9],
    ]),
    merge([
      [box(0.16, 0.75, 0.16), '#b9d6e4', -0.26, -0.35, 0.45],
      [box(0.16, 0.75, 0.16), '#b9d6e4', 0.26, -0.35, -0.6],
    ]),
    merge([
      [ico(0.36, 1), '#eaf7fc', 0, 0.1, 0.1],
      [box(0.24, 0.2, 0.4), '#cfe9f4', 0, 0, 0.42],
      [cone(0.1, 0.35, 4), '#cfe9f4', -0.2, 0.42, 0],
      [cone(0.1, 0.35, 4), '#cfe9f4', 0.2, 0.42, 0],
      [box(0.08, 0.08, 0.04), '#1a6fa0', -0.15, 0.15, 0.42],
      [box(0.08, 0.08, 0.04), '#1a6fa0', 0.15, 0.15, 0.42],
    ]),
  ];
  const imp = [
    merge([
      [ico(0.42, 1), '#8f2f5a', 0, 0.95],
      [ico(0.4, 1), '#a83a62', 0, 1.55, 0.05],
      [cone(0.1, 0.5, 5), '#2a1a30', -0.24, 1.98, 0, 0, 0, 0.4],
      [cone(0.1, 0.5, 5), '#2a1a30', 0.24, 1.98, 0, 0, 0, -0.4],
      [box(0.13, 0.08, 0.05), '#ffe14a', -0.15, 1.58, 0.4, 0, 0, -0.4],
      [box(0.13, 0.08, 0.05), '#ffe14a', 0.15, 1.58, 0.4, 0, 0, 0.4],
      [cone(0.5, 1.1, 3), '#4d1f4f', -0.75, 1.4, -0.3, 0, 0, 1.2, 1, 1, 0.15],
      [cone(0.5, 1.1, 3), '#4d1f4f', 0.75, 1.4, -0.3, 0, 0, -1.2, 1, 1, 0.15],
    ]),
    merge([[box(0.16, 0.55, 0.18), '#6b2145', 0, -0.25]]),
    merge([
      [box(0.14, 0.6, 0.16), '#8f2f5a', 0, -0.25],
      [cone(0.07, 0.3, 3), '#fff3d9', -0.05, -0.65, 0.05, PI],
      [cone(0.07, 0.3, 3), '#fff3d9', 0.06, -0.65, 0.05, PI],
    ]),
  ];
  const gol = [
    merge([
      [box(1, 0.9, 0.7), '#8d8a72', 0, 1.15, 0, 0, 0.1],
      [box(1.08, 0.2, 0.78), '#7d8a4a', 0, 1.62],
      [box(0.5, 0.42, 0.45), '#9a937c', 0, 1.9, 0.08],
      [box(0.1, 0.08, 0.05), '#ffd24a', -0.12, 1.93, 0.32],
      [box(0.1, 0.08, 0.05), '#ffd24a', 0.12, 1.93, 0.32],
    ]),
    merge([[box(0.32, 0.6, 0.36), '#77735d', 0, -0.25]]),
    merge([
      [box(0.34, 0.85, 0.36), '#8d8a72', 0, -0.35],
      [box(0.42, 0.36, 0.44), '#a59c80', 0, -0.85],
    ]),
  ];
  const tur = [
    merge([
      [ico(0.75, 1), '#7d8a4a', 0, 0.6, 0, 0, 0.3, 0, 1, 0.7, 1.1],
      [cone(0.25, 0.5, 5), '#9a937c', 0, 1.15],
      [ico(0.28), '#b5ab7c', 0, 0.5, 0.95],
      [box(0.07, 0.08, 0.04), '#2b2118', -0.12, 0.58, 1.2],
      [box(0.07, 0.08, 0.04), '#2b2118', 0.12, 0.58, 1.2],
    ]),
    merge([
      [box(0.22, 0.35, 0.25), '#b5ab7c', -0.45, -0.3, 0.4],
      [box(0.22, 0.35, 0.25), '#b5ab7c', 0.45, -0.3, -0.45],
    ]),
    merge([[ico(0.01), '#fff']]),
  ];
  const flo = (a, b, c) => [
    merge([
      [new T.OctahedronGeometry(0.55), a, 0, 1.5, 0, 0, 0, 0, 0.8, 1.3, 0.8],
      [new T.OctahedronGeometry(0.2), b, 0.75, 1.4],
      [new T.OctahedronGeometry(0.2), b, -0.75, 1.4],
      [new T.OctahedronGeometry(0.16), b, 0, 2.45],
      [box(0.12, 0.16, 0.05), c, -0.15, 1.6, 0.38],
      [box(0.12, 0.16, 0.05), c, 0.15, 1.6, 0.38],
    ]),
    merge([[ico(0.01), '#fff']]),
    merge([[ico(0.01), '#fff']]),
  ];
  return [
    [wolf, wolf, flo('#a8ecff', '#e6fbff', '#0f4f7a'), wolf],
    [imp, imp, flo('#ff6a3c', '#ffd24a', '#2a0f1a'), imp],
    [tur, gol, flo('#c9b36a', '#7d8a4a', '#fff6c8'), gol],
  ];
})();
const MK = [
    { H: 0.95, a: 0.95, s: 1.05 },
    { H: 1.4, a: 1, s: 1.3 },
    { H: 1.05, a: 0.95, s: 1.15 },
    { H: 1.85, a: 1.25, s: 2.05 },
  ],
  BOLT = ['#8fe9ff', '#ff7a3c', '#ffd24a'];
const setMob = (e) => {
  const q = MK[e.k];
  e.H = round(PAST.H * q.H * (0.9 + random() * 0.2));
  e.hp = e.H;
  e.atk = PAST.atk * q.a;
  rollReward(e);
};
const makeMob = (b, k, x, z) => {
  const M = mobG[b][k],
    o = new T.Group(),
    s = MK[k].s,
    q = M === mobG[0][0] || M === mobG[2][0],
    e = {
      man: 1,
      f: 1,
      mb: 1,
      era: 1,
      bi: b,
      k,
      b: 0,
      x,
      z,
      hx: x,
      hz: z,
      r: 0.5 * s,
      s,
      h: 2.3 * s,
      o,
      st: 0,
      cd: random(),
      wt: random() * 4,
      tx: x,
      tz: z,
      face: random() * 6,
      wind: 0,
      ph: random() * 6,
      sh: 0,
      dead: 0,
      fall: 0,
      grow: 1,
      bolt: BOLT[b],
      quad: q,
      fl: k == 2,
    };
  o.add(mesh(M[0]));
  e.L = [-1, 1].map((p) => {
    const l = mesh(M[1]);
    l.position.set(q ? 0 : p * 0.2, q ? 0.75 : 0.55, 0);
    if (q && p > 0) l.scale.x = -1;
    o.add(l);
    return l;
  });
  e.A = q
    ? [new T.Group(), mesh(M[2])]
    : [-1, 1].map((p) => {
        const l = mesh(M[2]);
        l.position.set(p * (M === mobG[1][0] ? 0.5 : 0.72), 1.4, 0);
        return l;
      });
  if (q) e.A[1].position.set(0, 1.25, 0.85);
  e.A.forEach((a) => o.add(a));
  o.scale.setScalar(s);
  o.visible = o.matrixWorldAutoUpdate = false;
  scene.add(o);
  setMob(e);
  men.push(e);
  ents.push(e);
  return e;
};
{
  const cs = [];
  for (let i = 0; i < 6000 && cs.length < 46; i++) {
    const x = (rng() * 2 - 1) * (W - 10),
      z = (rng() * 2 - 1) * (W - 10);
    if (
      hypot(x, z) < 22 ||
      near2(ponds, x, z, 4) ||
      near2(LAIR, x, z, 15) ||
      near2(cs, x, z, 17) ||
      near2(moundAt, x, z, 10) ||
      near2(rocks, x, z, 2)
    )
      continue;
    cs.push({ x, z });
  }
  for (const c of cs) {
    let b = BIO[regionAt(c.x, c.z)];
    const m = [],
      ks = [0, 0, 1, 2];
    if (rng() < 0.6) ks.push(1);
    if (rng() < 0.5) ks.push(0);
    if (rng() < 0.3) ks.push(3);
    const mix = b == 3 ? floor(rng() * 3) : b;
    ks.forEach((k, i) => {
      const a = i * 1.3 + c.x;
      m.push(makeMob(mix, k, c.x + cos(a) * (1.8 + i * 0.35), c.z + sin(a) * (1.8 + i * 0.35)));
    });
    m.forEach((e) => (e.mates = m));
  }
}
/* 岩から湧く分 */
const pool = [0, 1, 2].map((b) => {
  const m = [0, 0, 1, 0, 2, 1, 0, 1].map((k) => {
    const e = makeMob(b, k, 0, 0);
    e.sum = 1;
    e.dead = 1;
    e.fall = 9;
    e.resp = 1e9;
    return e;
  });
  m.forEach((e) => (e.mates = m));
  return m;
});
const mobPose = (e, sp) => {
  const w = sp ? sin(e.ph) * 0.7 : 0;
  if (e.quad) {
    e.A[1].rotation.x = e.wind > 0 ? -0.7 * (e.wind / 0.32) : e.st == 1 ? 0.15 : 0;
  } else if (!e.fl) e.A[0].rotation.x = e.wind > 0 ? -1.5 * (e.wind / 0.32) : -w * 0.7;
  if (e.fl) {
    e.o.position.y += 0.25 + sin(time * 3 + e.hx) * 0.2;
    e.o.rotation.y = e.face;
  }
  if (e.sum && e.grow < 1) e.o.position.y -= (1 - e.grow) * 2.5;
};

/* ---- 岩にうまった宝箱 ---- */
const mounds = moundAt.map((p, i) => {
  const o = new T.Group(),
    b = BIO[i],
    cs = [
      ['#cfe6ef', '#9fc6d6'],
      ['#3a2a3f', '#5a2a44'],
      ['#8d8a72', '#6f6a55'],
      ['#6f8a72', '#55705c'],
    ][b],
    Q = [];
  for (let k = 0; k < 9; k++) {
    const a = k * 0.698,
      r = k < 6 ? 1.5 : 0.5;
    Q.push([
      ico(k < 6 ? 1.05 : 1.2),
      cs[k % 2],
      cos(a) * r,
      k < 6 ? 0.6 : 1.9,
      sin(a) * r,
      k,
      k * 0.7,
      0,
      1,
      0.95,
      1,
    ]);
  }
  Q.push(
    [ico(0.18), '#ffd24a', 0.9, 1.7, 1.35],
    [ico(0.14), '#ffd24a', -0.8, 1.1, 1.9],
    [ico(0.12), '#ffd24a', 0.1, 2.3, 1.3],
  );
  const hull = mesh(merge(Q)),
    w = '#5c3a52',
    m = '#c9b8d9',
    ch = new T.Group();
  ch.add(
    mesh(
      merge([
        [box(1.9, 0.9, 1.2), w, 0, 0.45],
        [box(0.2, 0.94, 1.26), m, -0.65, 0.47],
        [box(0.2, 0.94, 1.26), m, 0.65, 0.47],
        [new T.CylinderGeometry(0.6, 0.6, 1.9, 8, 1, false, 0, PI), w, 0, 0.93, 0, 0, 0, PI / 2],
        [box(0.2, 0.62, 1.26), m, -0.65, 1.23],
        [box(0.2, 0.62, 1.26), m, 0.65, 1.23],
        [box(0.5, 0.6, 0.18), '#fff3d9', 0, 0.85, 0.64],
        [box(0.12, 0.26, 0.06), '#2b2118', 0, 0.8, 0.75],
        ...[0, 1, 2, 3, 4, 5, 6].map((k) => [
          tor(0.17, 0.05, 6),
          '#8a8494',
          -0.9 + k * 0.3,
          1.35 - abs(k - 3) * 0.17,
          0.68,
          0,
          (k % 2) * 1.57,
          0.4,
        ]),
      ]),
    ),
  );
  ch.visible = false;
  o.add(hull, ch);
  o.position.set(p.x, 0, p.z);
  pastG.add(o);
  const sol = { x: p.x, z: p.z, r: 2, p: 1 };
  solids.push(sol);
  const e = {
    rk: 1,
    era: 1,
    i,
    x: p.x,
    z: p.z,
    r: 1.9,
    h: 3.3,
    H: PAST.rock,
    hp: PAST.rock,
    grow: 1,
    dead: 0,
    sh: 0,
    o,
    hull,
    ch,
    sol,
    wv: 0,
    hit(n) {
      this.hp -= n;
      this.sh = 1;
      SFX.wood();
      burst(this.x + (random() - 0.5) * 2, 1.5, this.z + 1, cs[0], 5, 4);
      dmg(n, this.x, 2.8, this.z, '#fff', 16, 0.7);
      const f = this.hp / this.H,
        want = f <= 0 ? 3 : f < 0.35 ? 3 : f < 0.7 ? 2 : 1;
      while (this.wv < want) {
        this.wv++;
        swarm(this, b, this.wv == 1 ? 2 : 3);
      }
      if (this.hp <= 0) crack(this, true);
    },
  };
  ents.push(e);
  return e;
});
const swarm = (k, b, n) => {
  SFX.rumble2();
  P.sh = max(P.sh, 0.4);
  const pl = pool[b == 3 ? k.i % 3 : b];
  for (const e of pl) {
    if (!n) break;
    if (!e.dead) continue;
    n--;
    const a = random() * 6.283,
      r = 4 + random() * 2;
    e.x = e.hx = k.x + cos(a) * r;
    e.z = e.hz = k.z + sin(a) * r;
    setMob(e);
    e.dead = 0;
    e.fall = 0;
    e.grow = 0;
    e.st = 1;
    e.wind = 0;
    e.cd = 0.6;
    burst(e.x, 0.3, e.z, '#8a6a48', 9, 4);
    ring3(e.x, 0.2, e.z, BOLT[e.bi], 8, 3);
  }
};
const crack = (k, live) => {
  k.dead = 1;
  k.hull.visible = false;
  k.ch.visible = true;
  k.sol.r = 1;
  if (!live) return;
  got.pr |= 1 << k.i;
  burst(k.x, 1.5, k.z, '#9a937c', 34, 8);
  ring3(k.x, 1, k.z, '#ffd24a', 26, 6);
  wave(k.x, k.z, 7, '#ffd24a');
  SFX.boom();
  SFX.place();
  toast('閉ざされた宝箱が出てきた', `過去の宝箱 ${bits(got.pr)}/8個`, 3400);
  dirty = true;
  saveLocal();
  saveCloud();
};
const bits = (n) => {
  let c = 0;
  for (; n; n &= n - 1) c++;
  return c;
};
