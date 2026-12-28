/**
 * 3大モンスターの姿と戦場
 * 大鹿・大悪魔・岩亀の形、専用フィールド、赤い予告範囲
 */

/* ---- 伝説の3体の姿 ---- */
const bossM = LEG.map((l) => ({
  b: new T.MeshLambertMaterial({ vertexColors: true }),
  e: new T.MeshLambertMaterial({ vertexColors: true, emissive: l.c, emissiveIntensity: 0.75 }),
}));
const wing = (s) => {
  const p = [
      [0, 0],
      [1.5, 2.7],
      [4.7, 3.7],
      [4.3, 1.7],
      [5, -0.2],
      [3.4, -0.1],
      [3, -1.9],
      [1.7, -0.9],
      [0.7, -1.7],
    ],
    sh = new T.Shape((s < 0 ? p.reverse() : p).map((q) => new T.Vector2(q[0] * s, q[1])));
  return new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false });
};
const beasts = [
  (() => {
    const g = new T.Group(),
      M = bossM[0],
      a = '#e3f0f6',
      b = '#fff',
      d = '#9fc2d3',
      q = {};
    g.add(
      mesh(
        merge([
          [ico(1.55, 1), a, 0, 3.9, 0, 0, 0, 0, 0.95, 0.95, 1.7],
          [ico(1.35, 1), b, 0, 4.2, 1.6, 0, 0, 0, 1, 1.15, 1],
          [ico(1.15, 1), a, 0, 4.05, -1.8],
          [cone(0.35, 1.1, 5), b, 0, 4.5, -2.9, -2.2],
          ...[0, 1, 2, 3, 4].map((k) => [
            cone(0.3, 1.1, 4),
            '#bfeeff',
            0,
            5.35 - abs(k - 2) * 0.12,
            1 - k * 0.75,
            -0.5,
          ]),
        ]),
        M.b,
      ),
    );
    q.neck = new T.Group();
    q.neck.position.set(0, 4.7, 2);
    q.neck.add(
      mesh(merge([seg([0, -0.4, -0.2], [0, 2, 1], 0.85, 0.5, b, 7), [ico(0.8), b, 0, 0.3, 0.6]]), M.b),
    );
    q.head = new T.Group();
    q.head.position.set(0, 2.15, 1.1);
    q.head.add(
      mesh(
        merge([
          [ico(0.62, 1), a, 0, 0.1, 0.1, 0, 0, 0, 0.9, 0.95, 1.1],
          [box(0.55, 0.5, 1), a, 0, -0.12, 0.8, 0.15],
          [box(0.4, 0.2, 0.2), '#5a7f94', 0, -0.05, 1.3],
          [cone(0.2, 0.8, 4), a, -0.75, 0.25, -0.1, 0, 0, 1.2],
          [cone(0.2, 0.8, 4), a, 0.75, 0.25, -0.1, 0, 0, -1.2],
          [box(0.1, 0.2, 0.2), '#0f7fb0', -0.52, 0.2, 0.45],
          [box(0.1, 0.2, 0.2), '#0f7fb0', 0.52, 0.2, 0.45],
        ]),
        M.b,
      ),
      mesh(
        merge([
          ...antler(-1, 1.25, '#a8ecff', '#e6fdff').map((e) => [...e, -0.1, 0.5, 0]),
          ...antler(1, 1.25, '#a8ecff', '#e6fdff').map((e) => [...e, 0.1, 0.5, 0]),
          [new T.OctahedronGeometry(0.25), '#e6fdff', 0, 0.65, 0.5],
        ]),
        M.e,
      ),
    );
    q.neck.add(q.head);
    g.add(q.neck);
    q.legs = [
      [-0.85, 1.5],
      [0.85, 1.5],
      [-0.85, -1.9],
      [0.85, -1.9],
    ].map(([x, z]) => {
      const l = new T.Group();
      l.position.set(x, 3.3, z);
      l.add(
        mesh(
          merge([
            seg([0, 0.3, 0], [0, -1.5, 0.15], 0.42, 0.24, a),
            seg([0, -1.5, 0.15], [0, -2.9, -0.05], 0.22, 0.17, d),
            [cyl(0.24, 0.32, 0.45, 6), '#4f7f9a', 0, -3.08],
            [ico(0.33), b, 0, -2.5, 0],
          ]),
          M.b,
        ),
      );
      g.add(l);
      return l;
    });
    q.pose = (e, t, k) => {
      const w = sin(e.ph) * 0.5 * k.mv;
      q.legs.forEach((l, i) => (l.rotation.x = (i % 3 ? -w : w) + k.dash * (i < 2 ? -0.9 : 0.8)));
      q.neck.rotation.x = sin(t * 1.3) * 0.05 + k.roar * -0.45 + k.low * 0.75 + k.dash * 0.6;
      q.head.rotation.x = k.roar * -0.3 + k.low * 0.2;
      g.position.y = abs(sin(e.ph)) * 0.15 * k.mv - k.low * 1.2 + k.rise * 2;
      q.legs.forEach((l) => (l.scale.y = 1 - k.low * 0.33));
    };
    return { g, q };
  })(),
  (() => {
    const g = new T.Group(),
      M = bossM[1],
      a = '#6a2a60',
      b = '#8f3a70',
      d = '#33203d',
      q = {};
    q.body = new T.Group();
    q.body.add(
      mesh(
        merge([
          [ico(1.5, 1), a, 0, 4.5, 0, 0, 0, 0, 1.2, 1.15, 0.85],
          [ico(1.1, 1), b, 0, 4.7, 0.55, 0, 0, 0, 1.15, 0.9, 0.6],
          [cone(1.15, 2.6, 7), a, 0, 2.9, 0, PI],
          [ico(0.8), d, -1.65, 5.5, 0],
          [ico(0.8), d, 1.65, 5.5, 0],
          [cone(0.25, 0.9, 4), '#cbb8d9', -1.9, 6.2, 0, 0, 0, 0.4],
          [cone(0.25, 0.9, 4), '#cbb8d9', 1.9, 6.2, 0, 0, 0, -0.4],
          seg([0, 2.4, -0.4], [0.4, 1.3, -1.6], 0.35, 0.22, a),
          seg([0.4, 1.3, -1.6], [1.2, 1.1, -2.7], 0.22, 0.1, a),
          [cone(0.35, 0.7, 3), '#ff5a8a', 1.45, 1.2, -3, -1.2],
        ]),
        M.b,
      ),
      mesh(
        merge([
          [box(0.12, 1.2, 0.1), '#ff8ad0', 0, 4.7, 1.22, 0, 0, 0.2],
          [box(0.1, 0.8, 0.1), '#ff8ad0', -0.45, 4.8, 1.15, 0, 0, -0.7],
          [box(0.1, 0.8, 0.1), '#ff8ad0', 0.45, 4.5, 1.15, 0, 0, 0.8],
        ]),
        M.e,
      ),
    );
    q.head = new T.Group();
    q.head.position.set(0, 6.1, 0.4);
    q.head.add(
      mesh(
        merge([
          [ico(0.75, 1), b, 0, 0.2, 0, 0, 0, 0, 0.95, 1.05, 0.95],
          [box(0.8, 0.35, 0.5), a, 0, -0.3, 0.35],
          [cone(0.07, 0.35, 4), '#fff3d9', -0.22, -0.1, 0.65],
          [cone(0.07, 0.35, 4), '#fff3d9', 0.22, -0.1, 0.65],
          ...[-1, 1].flatMap((s) => [
            seg([s * 0.5, 0.6, 0], [s * 1.3, 1.1, -0.2], 0.27, 0.21, d),
            seg([s * 1.3, 1.1, -0.2], [s * 1.5, 2.2, 0.1], 0.21, 0.13, d),
            seg([s * 1.5, 2.2, 0.1], [s * 1, 3, 0.5], 0.13, 0.02, '#cbb8d9'),
          ]),
        ]),
        M.b,
      ),
      mesh(
        merge([
          [box(0.32, 0.13, 0.1), '#ffe9f6', -0.28, 0.3, 0.68, 0, 0, -0.35],
          [box(0.32, 0.13, 0.1), '#ffe9f6', 0.28, 0.3, 0.68, 0, 0, 0.35],
        ]),
        M.e,
      ),
    );
    q.body.add(q.head);
    q.w = [-1, 1].map((s) => {
      const w = new T.Group();
      w.position.set(s * 0.7, 5.2, -0.7);
      w.add(
        mesh(
          merge([
            [wing(s), s < 0 ? '#5a2560' : '#5a2560'],
            seg([0, 0, 0.05], [s * 1.5, 2.7, 0.05], 0.16, 0.12, '#1f1226'),
            seg([s * 1.5, 2.7, 0.05], [s * 4.7, 3.7, 0.05], 0.12, 0.05, '#1f1226'),
            seg([s * 1.5, 2.7, 0.05], [s * 5, -0.2, 0.05], 0.08, 0.03, '#1f1226'),
            seg([s * 1.5, 2.7, 0.05], [s * 3, -1.9, 0.05], 0.08, 0.03, '#1f1226'),
          ]),
          M.b,
        ),
      );
      q.body.add(w);
      return w;
    });
    q.arm = [-1, 1].map((s) => {
      const w = new T.Group();
      w.position.set(s * 1.8, 5.2, 0.2);
      w.add(
        mesh(
          merge([
            seg([0, 0, 0], [s * 0.5, -1.5, 0.2], 0.42, 0.32, a),
            seg([s * 0.5, -1.5, 0.2], [s * 0.3, -2.9, 0.9], 0.32, 0.42, b),
            ...[-1, 0, 1].map((k) => [cone(0.12, 0.8, 4), '#cbb8d9', s * 0.3 + k * 0.24, -3.25, 1.2, 2.7]),
          ]),
          M.b,
        ),
      );
      q.body.add(w);
      return w;
    });
    g.add(q.body);
    q.pose = (e, t, k) => {
      q.body.position.y = 0.7 + sin(t * 1.8) * 0.3 + k.rise * 3;
      q.body.rotation.x = k.dash * 0.4;
      q.w.forEach(
        (w, i) => (w.rotation.y = (i ? -1 : 1) * (0.25 + sin(t * (2.4 + k.rise * 5)) * 0.3 - k.roar * 0.35)),
      );
      q.arm.forEach((w, i) => {
        w.rotation.x = -k.swing * 2.2 - k.roar * 0.5;
        w.rotation.z = (i ? 1 : -1) * (k.roar * 0.9 + k.rise * 0.5 + 0.1);
      });
      q.head.rotation.x = -k.roar * 0.35;
      g.position.y = 0;
    };
    return { g, q };
  })(),
  (() => {
    const g = new T.Group(),
      M = bossM[2],
      q = {},
      S = [];
    q.sh = new T.Group();
    for (let k = 0; k < 30; k++) {
      const y = 1 - (k + 0.5) / 30,
        r = Math.sqrt(1 - y * y),
        a = k * 2.4;
      S.push([
        cyl(1.05, 1.35, 0.7, 6),
        ['#7d7a5f', '#8f8a6d', '#6f7a48', '#a0987a'][k % 4],
        cos(a) * r * 3.7,
        y * 3.3 + 1.5,
        sin(a) * r * 4.1,
        sin(a) * r * 1.15,
        0,
        -cos(a) * r * 1.15,
      ]);
    }
    S.push(
      [ico(3.7, 1), '#5a553f', 0, 1.5, 0, 0, 0, 0, 1, 0.85, 1.1],
      [cone(1, 2.6, 5), '#8f8a6d', -0.9, 5.2, -0.8, 0.1, 0, 0.2],
      [cone(0.7, 1.9, 5), '#a0987a', 0.9, 4.9, -1.6, 0, 0, -0.2],
      [cyl(0.2, 0.3, 1.6, 5), '#8a5c36', 1.2, 5.1, 0.8],
      [ico(1.05), '#5f9a45', 1.2, 6.3, 0.8],
      [ico(0.7), '#7db456', 1.9, 5.9, 1.2],
    );
    q.sh.add(mesh(merge(S), M.b));
    const cr = [];
    for (let k = 0; k < 9; k++) {
      const a = k * 0.7,
        y = 2.2 + (k % 3) * 0.9,
        r = k % 3 == 2 ? 2.3 : k % 3 ? 3.3 : 4;
      cr.push([
        box(0.16, 1.3, 0.16),
        '#fff1a8',
        cos(a) * r,
        y,
        sin(a) * r * 1.08,
        sin(a) * 0.8,
        0,
        -cos(a) * 0.8 + 0.5,
      ]);
    }
    q.cr = mesh(
      merge(cr),
      new T.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0 }),
      false,
    );
    q.sh.add(q.cr);
    g.add(q.sh);
    q.head = new T.Group();
    q.head.position.set(0, 1.7, 3.3);
    q.head.add(
      mesh(
        merge([
          seg([0, -0.1, -1.5], [0, 0.3, 1], 0.8, 0.65, '#b5ab7c', 7),
          [ico(1, 1), '#c2b88a', 0, 0.5, 1.5, 0, 0, 0, 0.95, 0.85, 1.15],
          [cone(0.35, 0.8, 4), '#a59c80', 0, 0.2, 2.6, 1.7],
          [cone(0.18, 0.7, 4), '#8f8a6d', -0.5, 1.35, 1.1, -0.4],
          [cone(0.18, 0.7, 4), '#8f8a6d', 0.5, 1.35, 1.1, -0.4],
        ]),
        M.b,
      ),
      mesh(
        merge([
          [ico(0.17), '#fff1a8', -0.7, 0.75, 2],
          [ico(0.17), '#fff1a8', 0.7, 0.75, 2],
          [new T.OctahedronGeometry(0.3), '#fff1a8', 0, 1.35, 1.7],
        ]),
        M.e,
      ),
    );
    g.add(q.head);
    q.legs = [
      [-2.7, 2.4],
      [2.7, 2.4],
      [-2.7, -2.5],
      [2.7, -2.5],
    ].map(([x, z]) => {
      const l = new T.Group();
      l.position.set(x, 1.3, z);
      l.add(
        mesh(
          merge([
            [cyl(0.75, 0.95, 1.7, 7), '#b5ab7c', 0, -0.45],
            [ico(0.35), '#fff3d9', -0.4, -1.15, 0.75],
            [ico(0.35), '#fff3d9', 0.4, -1.15, 0.75],
          ]),
          M.b,
        ),
      );
      g.add(l);
      return l;
    });
    q.pose = (e, t, k) => {
      const w = sin(e.ph) * 0.4 * k.mv,
        o = k.open;
      q.legs.forEach((l, i) => {
        l.rotation.x = i % 3 ? -w : w;
        l.scale.setScalar(max(0.2, 1 - k.dash * 0.8));
      });
      q.head.position.z = 3.3 - (1 - o) * 1.9;
      q.head.scale.setScalar(0.55 + 0.45 * o);
      q.head.rotation.x = -k.roar * 0.4 + sin(t * 1.1) * 0.06;
      q.sh.position.y = sin(t * 1.2) * 0.06 + k.rise * 1.5 - k.dash * 0.9;
      q.sh.rotation.y = k.spin;
      q.cr.material.opacity = k.glow;
    };
    return { g, q };
  })(),
];
beasts.forEach((b) => {
  b.g.visible = false;
  scene.add(b.g);
});
/* 過去の世界にある、伝説のすみか */
LAIR.forEach((p, i) => {
  const Q = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * 6.283 + 0.22,
      x = cos(a) * 8.5,
      z = sin(a) * 8.5;
    if (sin(a) > 0.75) continue;
    const h = 2.5 + ((k * 7) % 5) * 0.7;
    i == 0
      ? Q.push([
          cone(0.8, h * 1.3, 5),
          k % 2 ? '#bfeeff' : '#e6fbff',
          x,
          h * 0.6,
          z,
          sin(a) * 0.25,
          0,
          -cos(a) * 0.25,
        ])
      : i == 1
        ? Q.push(
            [
              cone(0.7, h * 1.3, 4),
              k % 2 ? '#2a1830' : '#4a2140',
              x,
              h * 0.6,
              z,
              -sin(a) * 0.35,
              0,
              cos(a) * 0.35,
            ],
            [ico(0.22), '#ff5a8a', x * 0.93, 0.2, z * 0.93],
          )
        : Q.push(
            [box(1.3, h, 1.1), k % 2 ? '#8d8a72' : '#a0987a', x, h / 2, z, 0, -a, 0.06],
            [box(1.4, 0.25, 1.2), '#6f8a48', x, h, z, 0, -a, 0.06],
          );
  }
  {
    const m = mesh(merge(Q));
    m.position.set(p.x, 0, p.z);
    pastG.add(m);
  }
  solids.push({ x: p.x, z: p.z, r: 4.8, p: 1 });
});

/* ---- 専用フィールド ---- */
const AR = 17,
  curtains = [];
const curtain = (geo, c1, c2, a) => {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, a: { value: a }, c1: { value: C(c1) }, c2: { value: C(c2) } },
    vertexShader:
      'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 u;uniform float t,a;uniform vec3 c1,c2;void main(){float x=u.x*6.28318;float b=.5+.5*sin(x*9.+sin(x*4.+t*.7)*2.4+t);float f=.5+.5*sin(x*31.+t*1.7+sin(x*7.)*3.);float h=pow(1.-u.y,1.6)*smoothstep(0.,.06,u.y);gl_FragColor=vec4(mix(c1,c2,u.y+b*.3),h*(b*.75+.25)*(.65+.35*f)*a);}',
  });
  const o = new T.Mesh(geo, m);
  o.base = a;
  curtains.push(o);
  return o;
};
const arenas = LEG.map((l, i) => {
  const G = new T.Group();
  G.position.set(1000 + i * 400, 0, 0);
  G.visible = false;
  scene.add(G);
  const D = [
      ['#e2f4fa', '#bfe0ec'],
      ['#4a3354', '#5d3f69'],
      ['#a59f78', '#8b8a63'],
    ][i].map(C),
    geo = new T.RingGeometry(0.01, AR + 1.5, 44, 8).toNonIndexed();
  geo.rotateX(-PI / 2);
  const p = geo.attributes.position.array,
    c = [],
    k = new T.Color();
  for (let j = 0; j < p.length; j += 9) {
    const x = (p[j] + p[j + 3] + p[j + 6]) / 3,
      z = (p[j + 2] + p[j + 5] + p[j + 8]) / 3;
    k.copy(D[0])
      .lerp(D[1], clamp(0.5 + 0.5 * sin(x * 0.9) * cos(z * 0.8) + rng() * 0.4 - 0.2, 0, 1))
      .multiplyScalar(0.94 + rng() * 0.1);
    for (let q = 0; q < 3; q++) c.push(k.r, k.g, k.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  G.add(mesh(geo, VM, false));
  const Q = [[cyl(AR + 1.5, 9, 14, 22), ['#8fb9cc', '#1c1024', '#6f6a50'][i], 0, -7.03]];
  for (let q = 0; q < 22; q++) {
    const a = (q / 22) * 6.283;
    if (sin(a) > 0.72) continue;
    const x = cos(a) * (AR + 1.7),
      z = sin(a) * (AR + 1.7),
      h = 2 + ((q * 5) % 7) * 0.55;
    i == 0
      ? Q.push([
          cone(0.9, h * 1.5, 5),
          q % 2 ? '#bfeeff' : '#eefcff',
          x,
          h * 0.6,
          z,
          sin(a) * 0.2,
          0,
          -cos(a) * 0.2,
        ])
      : i == 1
        ? Q.push([
            cone(0.75, h * 1.6, 4),
            q % 2 ? '#24132b' : '#4a2140',
            x,
            h * 0.7,
            z,
            -sin(a) * 0.3,
            0,
            cos(a) * 0.3,
          ])
        : Q.push(
            [box(1.5, h * 1.3, 1.3), q % 2 ? '#8d8a72' : '#a59c80', x, h * 0.6, z, 0, -a, 0.05],
            [box(1.6, 0.3, 1.4), '#6f8a48', x, h * 1.28, z, 0, -a, 0.05],
          );
  }
  if (i == 2)
    for (let q = 0; q < 9; q++) {
      const a = PI + (q / 8) * PI,
        r = 46 + (q % 3) * 6;
      Q.push(
        [cyl(1.5, 2.6, 26, 6), '#5a4a3a', cos(a) * r, 2, sin(a) * r],
        [ico(9 + (q % 2) * 2), q % 2 ? '#4f7a45' : '#6b8f3f', cos(a) * r, 18 + (q % 3) * 2, sin(a) * r, q],
      );
    }
  if (i < 2)
    for (let q = 0; q < 13; q++) {
      const a = PI + (q / 12) * PI,
        r = 62;
      Q.push([
        cone(13 + (q % 3) * 4, 22 + ((q * 5) % 4) * 7, 5),
        i ? (q % 2 ? '#1a0c20' : '#2b1230') : q % 2 ? '#7fa6c4' : '#a9c9dc',
        cos(a) * r,
        -2,
        sin(a) * r,
        0,
        q,
      ]);
    }
  const body = mesh(merge(Q));
  body.castShadow = false;
  G.add(body);
  const sk = new T.SphereGeometry(100, 24, 14).toNonIndexed(),
    sp = sk.attributes.position.array,
    sc = [],
    S = [
      ['#10204a', '#3f7fae', '#bfeaf2'],
      ['#0a0312', '#3a0f3f', '#a02a4a'],
      ['#3f6fae', '#f0b86a', '#fff0c0'],
    ][i].map(C);
  for (let j = 0; j < sp.length; j += 3) {
    const y = clamp(sp[j + 1] / 70, 0, 1);
    k.copy(S[2])
      .lerp(S[1], min(1, y * 2.5))
      .lerp(S[0], clamp(y * 1.6 - 0.4, 0, 1));
    sc.push(k.r, k.g, k.b);
  }
  sk.setAttribute('color', new T.Float32BufferAttribute(sc, 3));
  G.add(new T.Mesh(sk, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, depthWrite: false })));
  const X = { G };
  if (i < 2) {
    const st = [];
    for (let q = 0; q < 130; q++) {
      const a = rng() * 6.283,
        e = 0.12 + rng() * 1.2;
      st.push([
        new T.TetrahedronGeometry(0.2 + rng() * 0.32),
        '#fff',
        cos(a) * cos(e) * 92,
        sin(e) * 92,
        sin(a) * cos(e) * 92,
      ]);
    }
    G.add(new T.Mesh(merge(st), new T.MeshBasicMaterial({ color: i ? '#ffb0c8' : '#fff' })));
  }
  X.cur = curtain(
    new T.CylinderGeometry(AR + 3, AR + 3, 13, 64, 1, true),
    ...[
      ['#4dffc3', '#6a7dff'],
      ['#ff2a5a', '#7a1fff'],
      ['#ffd24a', '#fff1a8'],
    ][i],
    [0.5, 0.4, 0.22][i],
  );
  X.cur.position.y = 6;
  G.add(X.cur);
  if (i == 0) {
    X.au = [
      [0, 34, -80, 0.9],
      [-14, 42, -86, 0.6],
      [16, 28, -74, 0.5],
    ].map(([x, y, z, a]) => {
      const o = curtain(new T.PlaneGeometry(150, 46), '#4dffc3', '#8a6aff', a);
      o.position.set(x, y, z);
      G.add(o);
      return o;
    });
  }
  if (i == 1) {
    const m = (r, c, z, q) => {
      const o = new T.Mesh(
        new T.CircleGeometry(r, 40),
        new T.MeshBasicMaterial({
          color: c,
          transparent: !!q,
          opacity: q || 1,
          depthWrite: false,
          ...(q ? { blending: T.AdditiveBlending } : {}),
        }),
      );
      o.position.set(6, 31, z);
      o.renderOrder = z + 90;
      G.add(o);
      return o;
    };
    X.cor = m(17, '#ff2a4a', -84, 0.35);
    X.moon = m(11, '#ff5a4a', -83);
    X.ecl = m(11.3, '#0a0312', -82);
    X.ecl.position.x = 32;
    X.eye = new T.Mesh(new T.RingGeometry(3.3, 3.7, 48), glowM('#ff2a5a', 0.5));
    X.eye.rotation.x = -PI / 2;
    X.eye.position.y = 0.05;
    G.add(X.eye);
  }
  if (i == 2) {
    const L = [];
    for (let q = 0; q < 9; q++) {
      let a = q * 0.7,
        x = cos(a) * 1.5,
        z = sin(a) * 1.5;
      for (let s = 0; s < 6; s++) {
        a += (rng() - 0.5) * 0.9;
        const nx = x + cos(a) * 2.7,
          nz = z + sin(a) * 2.7;
        L.push([box(2.9, 0.02, 0.16 + rng() * 0.16), '#fff', (x + nx) / 2, 0.05, (z + nz) / 2, 0, -a]);
        x = nx;
        z = nz;
      }
    }
    X.cr = new T.Mesh(merge(L), glowM('#ffc42e', 0.25));
    G.add(X.cr);
  }
  return X;
});
const iFlo = inst(
  merge(petal('#fff', '#ffe9a0')),
  240,
  new T.MeshLambertMaterial({ vertexColors: true, emissive: '#3f9ac0', emissiveIntensity: 0.5 }),
  false,
);

/* ---- 赤い予告範囲 ---- */
const hz = [];
const hzMat = (o) =>
  new T.MeshBasicMaterial({
    color: '#ff1f1f',
    transparent: true,
    opacity: o,
    depthWrite: false,
    side: T.DoubleSide,
  });
/* c:円 r / r:輪 r1〜r2(th から len ぶん) / l:帯 幅w 長さl 向きa */
const warn = (ty, x, z, o) => {
  const geo =
    ty == 'c'
      ? new T.CircleGeometry(o.r, 40)
      : ty == 'r'
        ? new T.RingGeometry(o.r1, o.r2, 60, 1, o.th || 0, o.len || 6.2832)
        : new T.PlaneGeometry(o.w, o.l);
  geo.rotateX(-PI / 2);
  const m = new T.Group(),
    a = new T.Mesh(geo, hzMat(0.34)),
    b = new T.Mesh(geo, hzMat(0.4));
  if (o.aim) {
    a.material.color.set('#ffe100');
    b.material.color.set('#ff9a00');
    a.renderOrder = b.renderOrder = 3;
  }
  b.position.y = 0.012;
  m.add(a, b);
  m.position.set(x, 0.07 + (hz.length % 9) * 0.006, z);
  if (ty == 'l') m.rotation.y = o.a;
  if (ty == 'c' && o.r < 4) {
    const e = new T.Mesh(
      new T.RingGeometry(o.r - (o.aim ? 0.28 : 0.16), o.r + 0.06, 36),
      new T.MeshBasicMaterial({
        color: o.aim ? '#1c0a00' : '#fff0a0',
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      }),
    );
    e.rotation.x = -PI / 2;
    e.position.y = 0.05;
    e.renderOrder = 4;
    m.add(e);
  }
  scene.add(m);
  const h = { ty, x, z, t: 0, m, b, geo, ...o };
  hz.push(h);
  return h;
};
const hzIn = (h, x, z, pad = 0.45) => {
  const dx = x - h.x,
    dz = z - h.z,
    d = hypot(dx, dz);
  if (h.ty == 'c') return d < h.r + pad;
  if (h.ty == 'r') {
    if (d < h.r1 - pad || d > h.r2 + pad) return false;
    if (!h.len) return true;
    const a = (((atan2(-dz, dx) - (h.th || 0)) % 6.2832) + 6.2832) % 6.2832;
    return a < h.len;
  }
  const s = sin(h.a),
    c = cos(h.a);
  return abs(dx * c - dz * s) < h.w / 2 + pad && abs(dx * s + dz * c) < h.l / 2 + pad;
};
const hzDel = (h) => {
  scene.remove(h.m);
  h.geo.dispose();
  h.m.children.forEach((o) => {
    o.material.dispose();
    if (o.geometry !== h.geo) o.geometry.dispose();
  });
};
const bigDmg = () => clamp(2.4e7, P.hp * 0.28, P.hp * 0.4);
