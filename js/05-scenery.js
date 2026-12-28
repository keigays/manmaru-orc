/**
 * 地面・集落・鍵・門
 * 地面、岩、家、壁、7本の鍵、過去への門
 */

/* 地面 */
let ground;
{
  const n = 200,
    geo = new T.PlaneGeometry(350, 350, n, n).toNonIndexed();
  geo.rotateX(-PI / 2);
  const a = geo.attributes.position.array,
    c = [];
  for (let i = 0; i < a.length; i += 9) {
    const k = gcol((a[i] + a[i + 3] + a[i + 6]) / 3, (a[i + 2] + a[i + 5] + a[i + 8]) / 3, R());
    for (let j = 0; j < 3; j++) c.push(k.r, k.g, k.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  ground = mesh(geo, VM, false);
  scene.add(ground);
  for (const p of ponds) {
    const w = mesh(
      new T.CircleGeometry(p.r, 11),
      new T.MeshLambertMaterial({ color: '#4fb3d9', emissive: '#154a63' }),
      false,
    );
    w.rotation.x = -PI / 2;
    p.m = w.material;
    w.position.set(p.x, 0.05, p.z);
    scene.add(w);
  }
}

/* 障害物: 岩・家 */
const solids = ponds.map((p) => ({ x: p.x, z: p.z, r: p.r - 0.3 }));
const rocks = [];
const free = (x, z, r) =>
  hypot(x, z) > 11 + r &&
  hypot(x - GX, z - GZ) > 8.5 + r &&
  !REG.some((v, i) => i && hypot(x - v.x, z - v.z) < v.r + r + 3.5) &&
  !ponds.some((p) => hypot(x - p.x, z - p.z) < p.r + r + 1);
for (let i = 0; i < 120; i++) {
  const x = (R() * 2 - 1) * W,
    z = (R() * 2 - 1) * W,
    r = 0.7 + R() * 1.3;
  if (free(x, z, r) && pathD(x, z) > r + 2) {
    const o = { x, z, r, s: r, ry: R() * 6, c: C(pick(['#9a958a', '#87857f', '#aca48f'])) };
    rocks.push(o);
    solids.push(o);
  }
}
for (let i = 0; i < 150; i++) {
  const a = (i / 150) * 4,
    s = floor(a),
    t = (a - s) * 2 - 1,
    e = W + 7 + R() * 5,
    q = t * (W + 8),
    [x, z] = [
      [q, -e],
      [e, q],
      [-q, e],
      [-e, -q],
    ][s];
  rocks.push({ x, z, s: 5 + R() * 4, ry: R() * 6, c: C(pick(['#7f7a70', '#8f897b', '#6f6d69'])) });
}
const house = (v, big) => {
  const w = big ? 3.4 : 2.6,
    wall = v.H > 1e5 ? '#b9b6ab' : '#e6d3a8',
    roof = new T.CylinderGeometry(w * 0.86, w * 0.86, w * 1.25, 3);
  return [
    [box(w, 1.9, w), wall, 0, 0.95],
    [roof, v.roof, 0, 2.25, 0, PI / 2, 0, PI, 1, 1, 0.62],
    [box(0.8, 1.2, 0.1), '#5a3a22', 0, 0.6, w / 2 + 0.04],
    [box(0.5, 0.5, 0.1), '#6fa9b8', w * 0.32, 1.2, w / 2 + 0.04],
    [box(0.4, 1, 0.4), '#8a7f73', w * 0.25, 2.7, -w * 0.2],
  ];
};
const at = (parts, x, z, ry) => {
  const m = merge(parts);
  m.rotateY(ry);
  m.translate(x, 0, z);
  return m;
};
let mill = null;
const vs0 = solids.length;
REG.forEach((v, i) => {
  if (!i) return;
  const P = [],
    n = 3 + min(4, i);
  for (let k = 0; k < n; k++) {
    const a = (k / n) * 6.283 + i,
      x = v.x + cos(a) * v.r * 0.68,
      z = v.z + sin(a) * v.r * 0.68;
    P.push(at(house(v, k % 3 == 0), x, z, atan2(v.x - x, v.z - z)));
    solids.push({ x, z, r: k % 3 == 0 ? 2.3 : 1.8 });
  }
  const flag = [
    [cyl(0.09, 0.12, 5, 5), '#6b4a2c', 0, 2.5],
    [box(1.5, 1, 0.08), v.roof, 0.8, 4.4],
    [box(0.5, 0.5, 0.1), v.cl, 0.8, 4.4],
  ];
  v.fi = P.length;
  P.push(at(flag, v.x, v.z, 0));
  solids.push({ x: v.x, z: v.z, r: 0.5 });
  if (i == 2)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 4; j++)
        P.push(
          at(
            [[box(5, 0.7, 0.5), '#e8c04a', 0, 0.35]],
            v.x + (k % 2 ? 5 : -5) * 3.8,
            v.z + (k > 1 ? 9 : -9) + j * 1.2,
            0,
          ),
        );
  if (i == 3) {
    const x = v.x - 6,
      z = v.z - 4;
    P.push(
      at(
        [
          [cyl(1.1, 1.9, 5, 8), '#ece4cf', 0, 2.5],
          [cone(1.5, 1.6, 8), v.roof, 0, 5.7],
        ],
        x,
        z,
        0,
      ),
    );
    solids.push({ x, z, r: 2 });
    mill = mesh(
      merge(
        [0, 1, 2, 3].map((q) => [
          box(0.6, 3, 0.1),
          '#c98f4e',
          sin((q * PI) / 2) * 1.7,
          cos((q * PI) / 2) * 1.7,
          0,
          0,
          0,
          (-q * PI) / 2,
        ]),
      ),
    );
    mill.position.set(x, 4.6, z + 1.7);
    presentG.add(mill);
  }
  {
    let Q = [];
    const CH = [],
      h = [0, 1.5, 1.9, 2.3, 3, 2.6, 3, 3.4][i],
      N = floor((v.w * 6.283) / 1.1),
      st = i > 4,
      A = i == 7 ? '#554766' : i == 6 ? '#c3ccd0' : '#aaa79c',
      B2 = i == 7 ? '#6b5c82' : i == 6 ? '#dde4e6' : '#c0bdb2',
      gd = (a) => min(...v.gates.map((q) => abs(((((a - q.a) % 6.2832) + 9.4248) % 6.2832) - PI))) * v.w;
    for (let k = 0; k < N; k++) {
      const a = (k / N) * 6.2832,
        d = gd(a);
      if (d < GAP) continue;
      const x = cos(a) * v.w,
        z = sin(a) * v.w,
        ry = PI / 2 - a,
        u = 1 + R() * 0.1;
      Q = CH[k >> 2] || (CH[k >> 2] = []);
      {
        const s = { x: v.x + x, z: v.z + z, r: 0.9 };
        solids.push(s);
        (Q.s = Q.s || []).push(s);
      }
      if (i == 1)
        Q.push(
          [box(0.24, h + 0.3, 0.24), '#7a4f2c', x, h / 2, z, 0, ry],
          [box(1.25, 0.2, 0.12), '#a8743f', x, h * 0.4, z, 0, ry],
          [box(1.25, 0.2, 0.12), '#a8743f', x, h * 0.85, z, 0, ry],
        );
      else if (i < 4)
        Q.push(
          [box(1.2, h * u, 0.28), k % 2 ? '#9a6a3a' : '#87592f', x, h / 2, z, 0, ry],
          [box(1.25, 0.18, 0.42), '#6b4226', x, h * 0.7, z, 0, ry],
        );
      else if (!st)
        for (const o of [-0.28, 0.28])
          Q.push(
            [cyl(0.3, 0.32, h * u), '#8a5a30', x - sin(a) * o, h / 2, z + cos(a) * o],
            [cone(0.3, 0.7), '#b98552', x - sin(a) * o, h * u + 0.33, z + cos(a) * o],
          );
      else {
        Q.push([box(1.25, h, 1.1), k % 2 ? A : B2, x, h / 2, z, 0, ry]);
        if (k % 2) Q.push([box(0.8, 0.6, 1.2), B2, x, h + 0.28, z, 0, ry]);
      }
    }
    for (const q of v.gates)
      for (const e of [-1, 1]) {
        const a = q.a + (e * (GAP + 0.3)) / v.w,
          x = cos(a) * v.w,
          z = sin(a) * v.w,
          T2 = h + 1.7,
          s0 = { x: v.x + x, z: v.z + z, r: 1 };
        solids.push(s0);
        Q = [];
        Q.s = [s0];
        CH.push(Q);
        Q.push(
          st
            ? [box(1.9, T2, 1.9), A, x, T2 / 2, z, 0, PI / 2 - a]
            : [cyl(0.42, 0.5, T2, 7), '#6b4226', x, T2 / 2, z],
          [cone(st ? 1.5 : 0.7, 1.2, st ? 4 : 6), v.roof, x, T2 + 0.6, z, 0, PI / 4 + PI / 2 - a],
          [box(0.1, 0.9, 0.7), v.roof, x + cos(a), T2 * 0.7, z + sin(a), 0, -a],
        );
      }
    CH.forEach((c) => {
      const m = at(c, v.x, v.z, 0);
      m.s = c.s;
      P.push(m);
    });
  }
  if (i > 5)
    for (const s of [-1, 1]) {
      const x = v.x + s * 3.6,
        z = v.z - 3.5;
      P.push(
        at(
          [
            [cyl(1.3, 1.5, 7, 8), i == 7 ? '#4c3f5e' : '#cfd6da', 0, 3.5],
            [cone(1.8, 2.6, 8), v.roof, 0, 8.2],
          ],
          x,
          z,
          0,
        ),
      );
      solids.push({ x, z, r: 1.6 });
    }
  P.forEach((m, q) => {
    const o = mesh(m);
    presentG.add(o);
    (v.pc = v.pc || []).push({ o, s: m.s });
    if (q == v.fi) v.flag = o;
  });
  v.orcFlag = mesh(
    at(
      [
        [cyl(0.11, 0.15, 6.4, 5), '#4a3222', 0, 3.2],
        [box(2.3, 1.5, 0.08), '#4e8330', 1.2, 5.4],
        [ico(0.42), '#fff3d9', 1.2, 5.5, 0.05, 0, 0, 0, 1, 1, 0.3],
        [cone(0.12, 0.5, 4), '#fff3d9', 0.95, 5.05, 0.1, PI],
        [cone(0.12, 0.5, 4), '#fff3d9', 1.45, 5.05, 0.1, PI],
        [cone(0.25, 0.7, 5), '#fff3d9', 0, 6.7],
      ],
      v.x,
      v.z,
      0,
    ),
  );
  v.orcFlag.visible = false;
  presentG.add(v.orcFlag);
});
for (let i = vs0; i < solids.length; i++) solids[i].v = 1;
{
  const P = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * 6.283;
    P.push([
      box(0.9, 1 + (k % 3) * 0.5, 0.7),
      k % 2 ? '#8f897b' : '#a39b88',
      cos(a) * 7.3,
      0.5,
      sin(a) * 7.3,
      0,
      -a,
      0,
    ]);
  }
  scene.add(mesh(merge(P)));
}
const ringM = new T.MeshBasicMaterial({
    color: '#9dff8a',
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  }),
  ring = new T.Mesh(new T.RingGeometry(5.4, 5.9, 40), ringM);
ring.rotation.x = -PI / 2;
ring.position.y = 0.06;
scene.add(ring);
const BASE_R = 6;

/* 鍵: 集落ごとに形が違う。y軸方向に長く、下が歯 */
const KC = ['', '#7dff8a', '#ffd84a', '#5fd0ff', '#ff7a3c', '#4dffd2', '#f2f6ff', '#d06bff'],
  tor = (r, t, n, a) => new T.TorusGeometry(r, t, 5, n, a);
const keyG = (i) => {
  const c = KC[i],
    d = '#3b3547',
    m = '#8d86a0',
    P = [
      [cyl(0.075, 0.095, 1.7, 6), d, 0, -0.55],
      [cyl(0.16, 0.16, 0.12, 6), c, 0, 0.22],
      [cyl(0.13, 0.13, 0.1, 6), c, 0, -0.05],
      [cyl(0.12, 0.03, 0.2, 6), c, 0, -1.5],
    ];
  [
    [0.34, -1.25, 0.14],
    [0.24, -1.05, 0.1],
    [0.38, -0.88, 0.1],
  ]
    .slice(0, i % 2 ? 3 : 2)
    .forEach(([w, y, h], k) => P.push([box(w, h, 0.1), k == 1 ? c : m, w / 2 + 0.05, y]));
  if (i > 3) P.push([box(0.3, 0.12, 0.1), m, -0.2, -1.2]);
  const B = {
    1: [
      [tor(0.42, 0.09, 9), d, 0, 0.72],
      [ico(0.2), c, 0, 0.72],
      [ico(0.12), c, -0.42, 0.95],
      [ico(0.12), c, 0.42, 0.95],
      [ico(0.14), c, 0, 1.2],
    ],
    2: [
      [tor(0.55, 0.09, 3), d, 0, 0.66, 0, 0, 0, (PI / 6) * 3],
      [ico(0.22), c, 0, 0.66],
      ...[0, 1, 2, 3, 4].map((k) => [
        cone(0.07, 0.4, 4),
        c,
        cos(k * 0.5 + 0.57) * 0.8,
        0.66 + sin(k * 0.5 + 0.57) * 0.8,
        0,
        0,
        0,
        k * 0.5 + 0.57 - PI / 2,
      ]),
    ],
    3: [0, 1, 2, 3]
      .map((k) => [
        box(0.26, 0.62, 0.1),
        k % 2 ? d : c,
        cos((k * PI) / 2 + 0.6) * 0.42,
        0.82 + sin((k * PI) / 2 + 0.6) * 0.42,
        0,
        0,
        0,
        (k * PI) / 2 + 0.6 - PI / 2,
      ])
      .concat([[ico(0.2), m, 0, 0.82]]),
    4: [
      [tor(0.52, 0.1, 4), d, 0, 0.76],
      [tor(0.52, 0.08, 4), c, 0, 0.76, 0, 0, 0, PI / 4],
      [ico(0.2), c, 0, 0.76],
    ],
    5: [
      [tor(0.6, 0.1, 6), d, 0, 0.85],
      [tor(0.34, 0.06, 6), c, 0, 0.85, 0, 0, 0, 0.5],
      [ico(0.16), c, 0, 0.85],
      [cone(0.12, 0.4, 4), m, 0, 1.6],
    ],
    6: [
      ...[-1, 1].flatMap((q) =>
        [0, 1, 2].map((k) => [
          box(0.95 - k * 0.2, 0.16, 0.09),
          k % 2 ? m : c,
          q * (0.5 - k * 0.05),
          0.95 - k * 0.24,
          0,
          0,
          0,
          q * (0.55 - k * 0.12),
        ]),
      ),
      [ico(0.27, 1), c, 0, 0.85],
      [tor(0.34, 0.06, 10), d, 0, 0.85],
    ],
    7: [
      [tor(0.62, 0.1, 12), d, 0, 0.95],
      [tor(0.38, 0.06, 7), c, 0, 0.95],
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => [
        cone(0.1, 0.5, 4),
        k % 2 ? m : c,
        cos(k * 0.45 - 0.35 + 0.57) * 0.85,
        0.95 + sin(k * 0.45 - 0.35 + 0.57) * 0.85,
        0,
        0,
        0,
        k * 0.45 + 0.22 - PI / 2,
      ]),
      [ico(0.2), '#ffffff', 0, 0.95],
    ],
  }[i];
  return merge([...P, ...B]);
};
const keyM = KC.map((c, i) => {
  if (!i) return null;
  const o = new T.Mesh(
    keyG(i),
    new T.MeshLambertMaterial({ vertexColors: true, emissive: c, emissiveIntensity: 0.22 }),
  );
  o.castShadow = true;
  o.visible = false;
  o.rotation.order = 'ZXY';
  scene.add(o);
  return o;
});
const beam = new T.Mesh(
  new T.CylinderGeometry(0.5, 1.9, 9, 12, 1, true),
  new T.MeshBasicMaterial({
    color: '#fff',
    transparent: true,
    opacity: 0.3,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
);
beam.visible = false;
scene.add(beam);

/* 門 */
const gate = new T.Group();
gate.position.set(GX, 0, GZ);
scene.add(gate);
{
  const a = '#5d566e',
    b = '#494259',
    c = '#746c86',
    P = [];
  for (const q of [-1, 1]) {
    P.push(
      [box(2.6, 1, 2.6), b, q * 4.1, 0.5],
      [box(2, 7, 2), a, q * 4.1, 4],
      [box(2.3, 0.5, 2.3), c, q * 4.1, 7],
      [cone(1, 2.2, 5), b, q * 4.1, 9.7],
      [cone(0.3, 1.7, 5), '#fff3d9', q * 5.3, 8.3, 0.3, 0, 0, -q * 0.7],
      [box(0.5, 3.4, 0.12), b, q * 4.1, 3.9, 1],
      [ico(0.3), '#d06bff', q * 4.1, 6, 1],
    );
    for (let k = 0; k < 3; k++)
      P.push([ico(0.6 + k * 0.15), k % 2 ? a : c, q * (5.5 + k * 0.5), 0.3, 0.6 - k * 1.1]);
  }
  P.push(
    [box(10.2, 1.9, 2.2), b, 0, 7.9],
    [box(7, 0.35, 2.5), c, 0, 8.95],
    [box(8.4, 0.3, 3.4), c, 0, 0.1, 0.6],
  );
  for (let k = -3; k <= 3; k++) if (k) P.push([cone(0.26, 0.95, 4), '#fff3d9', k * 0.85, 6.65, 1, PI]);
  for (const k of [-2, -1, 0, 1, 2]) P.push([cone(0.38, 1.3 - abs(k) * 0.2, 4), a, k * 1.35, 9.7]);
  gate.add(mesh(merge(P)));
}
const doors = [-1, 1].map((q) => {
  const d = new T.Group();
  d.position.set(q * 3.1, 0, 0.1);
  const P = [[box(3.08, 6.9, 0.5), '#3a2f3d', -q * 1.55, 3.5]];
  for (let k = 0; k < 4; k++)
    P.push([box(0.66, 6.7, 0.1), k % 2 ? '#4b3c4a' : '#43353f', -q * (0.45 + k * 0.74), 3.5, 0.28]);
  for (const y of [0.7, 2.35, 4.05, 5.8]) P.push([box(3, 0.22, 0.14), '#8d86a0', -q * 1.55, y + 0.1, 0.32]);
  d.add(mesh(merge(P)));
  gate.add(d);
  return d;
});
const holes = [null];
for (let i = 1; i < 8; i++) {
  const h = new T.Group(),
    L = i < 4,
    p = i == 7 ? gate : doors[L ? 0 : 1];
  h.position.set(
    i == 7 ? 0 : L ? 1.55 : -1.55,
    i == 7 ? 7.9 : [5, 3.3, 1.6][(i - 1) % 3],
    i == 7 ? 1.12 : 0.4,
  );
  h.add(
    mesh(
      merge([
        [cyl(0.66, 0.72, 0.16, 9), '#8d86a0', 0, 0, 0, PI / 2],
        [cyl(0.52, 0.52, 0.2, 9), '#2a2233', 0, 0, 0.02, PI / 2],
      ]),
    ),
  );
  const m = new T.MeshBasicMaterial({ color: '#6b6478' }),
    t = new T.Mesh(tor(0.58, 0.06, 12), m);
  t.position.z = 0.12;
  const u = new T.Mesh(
    merge([
      [new T.CircleGeometry(0.17, 10), '#fff', 0, 0.1, 0.13],
      [box(0.15, 0.42, 0.01), '#fff', 0, -0.13, 0.13],
    ]),
    new T.MeshBasicMaterial({ color: '#08050c' }),
  );
  h.add(t, u);
  h.m = m;
  p.add(h);
  holes.push(h);
}
const abyss = new T.Group();
abyss.position.set(0, 3.5, -0.55);
{
  const b = new T.Mesh(new T.PlaneGeometry(6.3, 7), new T.MeshBasicMaterial({ color: '#0a0416' }));
  abyss.add(b);
  for (let k = 0; k < 5; k++) {
    const o = new T.Mesh(
      new T.RingGeometry(0.35 + k * 0.55, 0.55 + k * 0.6, 5 + k),
      new T.MeshBasicMaterial({
        color: ['#ffffff', '#e0a0ff', '#a04dff', '#5a2bd0', '#2b1a80'][k],
        transparent: true,
        opacity: 0.75 - k * 0.08,
      }),
    );
    o.position.z = 0.03 + k * 0.012;
    abyss.add(o);
  }
}
gate.add(abyss);
for (let k = -5; k <= 5; k++) solids.push({ x: GX + k * 1.05, z: GZ, r: 1.2 });
