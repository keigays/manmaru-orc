/**
 * 世界の支配と結末
 * 味方モンスター、国を奪う、魔王城、進化とエンディング、進化前にもどる
 */

/* ---- 味方のモンスター ---- */
const allies = [];
const raise = (b, live) => {
  const v = REG[b];
  if (v.al) return;
  v.al = 1;
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4 + b,
      r = i < 11 ? 3 + i * 1.15 : v.w + 3 + (i - 11) * 3.6,
      x = clamp(v.x + cos(a) * r, -W + 4, W - 4),
      z = clamp(v.z + sin(a) * r, -W + 4, W - 4),
      bi = BIO[b] == 3 ? i % 3 : BIO[b],
      e = makeMob(bi, [0, 0, 1, 2, 1, 0, 3][i % 7], x, z);
    men.pop();
    ents.pop();
    e.ally = b;
    e.ix = i;
    e.mates = [];
    e.grow = live ? -i * 0.12 : 1;
    allies.push(e);
  }
};
const squash = (e) => {
  e.dead = 1;
  e.fall = 0;
  e.resp = 9 + random() * 6;
  SFX.squeak();
  burst(e.x, 0.5, e.z, BOLT[e.bi], 8, 5);
  say(['ギャッ', 'ムギュ', 'アリガタキ…', 'ペチャ'][floor(random() * 4)], e.x, 2, e.z, '#fff', 14, 0.8);
};
const allyStep = (dt) => {
  const mvx = roll.on ? sin(roll.a) : P.mv > 0.2 ? sin(P.face) : 0,
    mvz = roll.on ? cos(roll.a) : P.mv > 0.2 ? cos(P.face) : 0;
  for (const e of allies) {
    const on = era == 0 && got.evo && (got.took >> e.ally) & 1,
      near = on && hypot(e.x - look.x, e.z - look.z) < 48 * zoom;
    if (!near) {
      if (e.o.visible) e.o.visible = e.o.matrixWorldAutoUpdate = false;
      continue;
    }
    e.o.visible = e.o.matrixWorldAutoUpdate = !(e.dead && e.fall > 1.2);
    if (tale && tale.ty == 'end') {
      /* 行進 */ const v = REG[e.ally],
        k = e.ally == 7 ? 1 : 0,
        a = (e.ix * 2.094) / 5 + floor(e.ix / 5) * 0.5 + time * (0.22 - floor(e.ix / 5) * 0.04) * (k ? 0 : 1),
        r = k ? 6.5 + floor(e.ix / 5) * 1.9 : 4.2 + floor(e.ix / 5) * 2.9,
        q = k ? [0.1, 0.5, 0.9, 2.24, 2.64][e.ix % 5] : (e.ix % 5) * 1.2566 + a;
      e.dead = 0;
      e.grow = 1;
      const x = v.x + cos(q) * r,
        z = v.z + sin(q) * r;
      e.x = x;
      e.z = z;
      e.ph += dt * 5;
      e.bow = 0;
      const w = k ? 0 : sin(e.ph) * 0.6;
      e.L[0].rotation.x = w;
      e.L[1].rotation.x = -w;
      e.A[1].rotation.x = k ? -1.8 + sin(time * 7 + e.ix) * 0.3 : e.quad ? 0 : -w;
      if (!e.quad) e.A[0].rotation.x = k ? -1.8 : w;
      e.o.rotation.set(0, k ? atan2(v.x - x, v.z - z) : atan2(-sin(q), cos(q)), 0, 'YXZ');
      e.o.position.set(x, abs(sin(k ? time * 6 + e.ix : e.ph)) * (k ? 0.5 : 0.1) + (e.fl ? 0.5 : 0), z);
      e.o.scale.setScalar(e.s * 1.15);
      continue;
    }
    if (e.dead) {
      e.fall += dt;
      e.resp -= dt;
      if (e.resp <= 0) {
        e.dead = 0;
        e.grow = 0;
        e.x = e.hx;
        e.z = e.hz;
      }
      e.o.scale.set(e.s * 1.5, e.s * 0.08, e.s * 1.5);
      e.o.position.set(e.x, 0.05, e.z);
      continue;
    }
    if (e.grow < 1) e.grow = min(1, e.grow + dt * 1.3);
    const dx = e.x - P.x,
      dz = e.z - P.z,
      d = hypot(dx, dz) || 1;
    let sp = 0,
      gx = 0,
      gz = 0,
      bow = 0;
    if (d < 8.5 && !tale) {
      bow = 1;
      const f = dx * mvx + dz * mvz,
        s = dx * mvz - dz * mvx;
      if ((mvx || mvz) && f > -1 && abs(s) < 3.4) {
        const q = s >= 0 ? 1 : -1;
        gx = mvz * q;
        gz = -mvx * q;
        sp = 6.5;
      } else if (d < 3) {
        gx = dx / d;
        gz = dz / d;
        sp = 4;
      }
      e.face = turn(e.face, atan2(-dx, -dz), dt * 9);
    } else {
      if ((e.wt -= dt) < 0) {
        e.wt = 2 + random() * 4;
        const a = random() * 6.283,
          r = 2 + random() * 5;
        e.tx = e.hx + cos(a) * r;
        e.tz = e.hz + sin(a) * r;
      }
      const tx = e.tx - e.x,
        tz = e.tz - e.z,
        l = hypot(tx, tz);
      if (l > 0.4) {
        gx = tx / l;
        gz = tz / l;
        sp = 1.8;
        e.face = turn(e.face, atan2(gx, gz), dt * 6);
      }
    }
    if (sp) {
      e.x += gx * sp * dt;
      e.z += gz * sp * dt;
      e.ph += dt * sp * 2.6;
    }
    pushOut(e, e.r);
    e.bow = lerp(e.bow || 0, bow && !sp ? 1 : 0, dt * 7);
    const w = sp ? sin(e.ph) * 0.7 : 0,
      g1 = max(0.05, e.grow);
    e.L[0].rotation.x = w;
    e.L[1].rotation.x = -w;
    e.A[0].rotation.x = -w * 0.7;
    e.A[1].rotation.x = w * 0.4;
    e.wind = 0;
    e.o.rotation.set(e.bow * (e.fl ? 0.3 : 0.55), e.face, 0, 'YXZ');
    e.o.position.set(e.x, e.grow < 1 ? -(1 - g1) * 2.5 : abs(sin(e.ph)) * 0.08 * (sp ? 1 : 0), e.z);
    e.o.scale.setScalar(e.s * g1);
    if (e.quad) e.A[1].rotation.x = e.bow * 0.6;
    if (e.fl) e.o.position.y += 0.3 + sin(time * 3 + e.hx) * 0.2;
  }
};

/* ---- 玉座と魔王城 ---- */
const V7 = REG[7];
let dark = 0; // dark: 玉座に座って魔王城になったか
let throne;
const demon = new T.Group();
demon.visible = false;
presentG.add(demon);
const flames = [];
{
  const Q = [];
  const T0 = [
    [box(3.6, 0.5, 3.2), '#241a30', 0, 0.25],
    [box(2.9, 0.5, 2.5), '#33244a', 0, 0.7],
    [box(2.3, 1, 1.6), '#4a2f66', 0, 1.4, 0],
    [box(2.3, 3.8, 0.5), '#33244a', 0, 3.2, -0.85],
    [box(0.45, 1.1, 1.7), '#33244a', -1.25, 2.2, 0],
    [box(0.45, 1.1, 1.7), '#33244a', 1.25, 2.2, 0],
    [ico(0.3), '#ff4a2a', 0, 4.5, -0.6],
    [ico(0.28), '#ffc93c', -1.25, 2.9, 0.7],
    [ico(0.28), '#ffc93c', 1.25, 2.9, 0.7],
    ...[-1, 0, 1].map((k) => [
      cone(0.34, 1.7 - abs(k) * 0.4, 4),
      '#1d1428',
      k * 0.85,
      5.7 - abs(k) * 0.3,
      -0.85,
    ]),
    ...[-1, 1].map((k) => [cone(0.2, 1.2, 4), '#fff3d9', k * 1.5, 4.9, -0.8, 0, 0, -k * 0.7]),
  ];
  const m = mesh(merge(T0));
  m.position.set(V7.x, 0, V7.z);
  demon.add(m);
  throne = m;
  const fg = merge([
    [cone(0.55, 2.2, 6), '#fff', 0, 1.1],
    [cone(0.3, 1.3, 5), '#fff', 0.35, 0.7, 0.1, 0, 0, -0.25],
    [cone(0.3, 1.2, 5), '#fff', -0.35, 0.6, -0.1, 0, 0, 0.25],
  ]);
  const F = (x, y, z, s) => {
    const o = new T.Mesh(
        fg,
        new T.MeshBasicMaterial({ color: '#8a35ff', transparent: true, opacity: 0.88, depthWrite: false }),
      ),
      i = new T.Mesh(
        fg,
        new T.MeshBasicMaterial({ color: '#ffa8ff', transparent: true, opacity: 0.95, depthWrite: false }),
      );
    o.renderOrder = 1;
    i.renderOrder = 2;
    i.scale.set(0.5, 0.65, 0.5);
    const g = new T.Group();
    g.add(o, i);
    g.position.set(V7.x + x, y, V7.z + z);
    g.s = s;
    g.k = random() * 9;
    demon.add(g);
    flames.push(g);
  };
  F(-3.6, 9.3, -3.5, 1.9);
  F(3.6, 9.3, -3.5, 1.9);
  for (let k = 0; k < 12; k++) {
    const a = k * 0.5236 + 0.2;
    if (abs(sin((a - V7.gates[0].a) / 2)) < 0.25) continue;
    F(cos(a) * V7.w, 3.7, sin(a) * V7.w, 1);
  }
  F(-2.4, 0.4, 2, 0.7);
  F(2.4, 0.4, 2, 0.7);
}

/* ---- 世界のようす ---- */
const nTook = () => bits(got.took),
  taken = (b) => !!(got.evo && (got.took >> b) & 1);
const RED = ['#6a1a22', '#ffb09a', '#5a1a2a', 1.5, '#ff7a4a', 2.3];
const paint = () => {
  if (era) return;
  const m = MOOD[0],
    q = got.evo ? 0.12 + (nTook() / 7) * 0.7 : 0,
    L = (a, b) => '#' + C(a).lerp(C(b), q).getHexString();
  mood([
    L(m[0], RED[0]),
    L(m[1], RED[1]),
    L(m[2], RED[2]),
    lerp(m[3], RED[3], q),
    L(m[4], RED[4]),
    lerp(m[5], RED[5], q),
  ]);
};
const world = () => {
  const ev = !!got.evo;
  setForm(got.evo);
  for (const c of pcs) {
    if (!ev && c.off) {
      c.off = 0;
      c.o.visible = true;
      c.s.forEach((s) => (s.off = 0));
    }
  }
  if (!ev) rub.length = 0;
  for (let b = 1; b < 8; b++) {
    const t = taken(b);
    if (b < 7) {
      REG[b].orcFlag.visible = !!own[b] || t;
      const f = pcs.find((c) => c.b == b && c.flag);
      if (f) f.o.visible = !own[b] && !t && !f.off;
    } else {
      REG[7].orcFlag.visible = !!own[7] && !ev;
      REG[7].flag.visible = !own[7] && !ev;
    }
    if (t) raise(b, 0);
    for (const e of crew[b])
      if (t) {
        e.dead = 1;
        e.fall = 9;
        e.resp = 1e9;
      } else if (e.dead && e.resp > 1e8) e.resp = 0;
  }
  for (const e of men)
    if (e.f && !e.mb) {
      if (ev && (taken(e.b) || (!e.b && nTook() > 5))) {
        e.dead = 1;
        e.fall = 9;
        e.resp = 1e9;
      } else if (e.dead && e.resp > 1e8) e.resp = 0;
    }
  demon.visible = ev && taken(7);
  flames.forEach((f) => (f.visible = !!dark));
  paint();
  gx0 = 1e9;
  hud();
};
/* 集落を奪う */
const seize = (b) => {
  if (taken(b)) return;
  got.took |= 1 << b;
  const v = REG[b];
  SFX.seize();
  camShake = 1;
  shakeT = 0.6;
  {
    const L = pcs.filter((c) => c.b == b && !c.off && !c.flag);
    L.forEach((c, i) => {
      if (i % 2 == 0)
        later.push({
          t: 0.25 + random() * 1.8,
          fn: () => {
            if (taken(b)) ruin(c, 1);
          },
        });
    });
  }
  raise(b, 1);
  allies.forEach((e) => {
    if (e.ally == b) {
      e.dead = 0;
      e.grow = -random() * 1.5;
    }
  });
  world();
  const n = nTook();
  if (b == 7) {
    card('c1', '王城は落ちた', `支配した国 ${n}/7`, 3600);
    throne.scale.setScalar(0.01);
    later.push({
      t: 2.2,
      fn: () => {
        thr = 0.01;
        SFX.rumble();
        pillar(V7.x, V7.z, 3, '#a04dff', 14, 1.5);
        wave(V7.x, V7.z, 10, '#a04dff', 1);
      },
    });
  } else card('c2', v.n + 'を奪った', `支配した国 ${n}/7`, 3400);
  if (n == 7) later.push({ t: 4.6, fn: () => toast('すべての国を奪った', '王城の玉座にすわれ', 4200) });
  setTrack(9);
  later.push({
    t: 1.8,
    fn: () => {
      if (era == 0 && !tale) setTrack(5);
    },
  });
  save2();
};
const later = [];
let thr = 0;

/* ---- 物語の場面 ---- */
let endUp = 0;
const tstart = (ty, o) => {
  rollEnd();
  tale = { ty, t: 0, k: 0, ...o };
  document.body.classList.add('tale');
  joy.id = null;
  joy.dx = joy.dy = 0;
  P.tgt = null;
  P.sw = 0;
  arrows.length = 0;
};
const tstop = () => {
  tale = null;
  document.body.classList.remove('tale');
  sky.visible = false;
  look.set(P.x, 0, P.z);
  gx0 = 1e9;
  dim = 0;
};
const sky = (() => {
  const g0 = new T.Group(),
    sk = new T.SphereGeometry(100, 24, 16).toNonIndexed(),
    p = sk.attributes.position.array,
    c = [],
    S = ['#14040c', '#6a1420', '#ff6a3c'].map(C),
    k = new T.Color();
  for (let j = 0; j < p.length; j += 3) {
    const y = clamp(p[j + 1] / 75, 0, 1);
    k.copy(S[2])
      .lerp(S[1], min(1, y * 2.6))
      .lerp(S[0], clamp(y * 1.5 - 0.35, 0, 1));
    c.push(k.r, k.g, k.b);
  }
  sk.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  const M = (o, r) => {
      o.renderOrder = r;
      o.frustumCulled = false;
      g0.add(o);
    },
    mt = (o) => new T.MeshBasicMaterial({ depthTest: false, depthWrite: false, fog: false, ...o });
  M(new T.Mesh(sk, mt({ vertexColors: true, side: T.BackSide })), -20);
  const cor = new T.Mesh(new T.CircleGeometry(20, 40), mt({ color: '#ff2a2a' })),
    mo = new T.Mesh(new T.CircleGeometry(14, 40), mt({ color: '#ffb08a' }));
  cor.position.set(0, 40, -86);
  mo.position.set(0, 40, -85);
  M(cor, -19);
  M(mo, -18);
  g0.visible = false;
  scene.add(g0);
  return g0;
})();
const evolve = () => {
  P.x = 0;
  P.z = 0;
  P.face = 0;
  tstart('evo');
  setTrack(9);
  SFX.power();
};
const enthrone = () =>
  go(() => {
    P.x = V7.x;
    P.z = V7.z + 0.55;
    P.face = 0;
    for (const c of pcs)
      if (c.b == 7 && !c.flag) {
        c.off = 0;
        c.o.visible = true;
        c.o.scale.y = 0.01;
        c.s.forEach((s) => (s.off = 0));
      }
    for (let i = rub.length; i--;) if (rub[i].b == 7) rub.splice(i, 1);
    dark = 1;
    throne.scale.setScalar(1);
    world();
    tstart('end');
    sky.visible = true;
    setTrack(6);
    front(false);
  }, '#05020a');
/* 玉座の手前の家は、場面の間だけどける */
const front = (on) =>
  V7.pc.forEach((q) => {
    const g = q.o.geometry;
    if (!g.boundingSphere) g.computeBoundingSphere();
    const c = g.boundingSphere;
    if (c.radius < 4 && c.center.z > V7.z + 3 && abs(c.center.x - V7.x) < 11) q.o.visible = on;
  });
/* 進化する前の状態にもどす。強さや鍵はそのまま、姿と国だけ元どおり */
const reborn = () => {
  trail.length = 0;
  got.run++;
  got.evo = got.took = got.ruler = 0;
  dark = 0;
  later.length = 0;
  P.x = 0;
  P.z = 2;
  P.face = 0;
  P.cur = P.hp;
  P.dead = 0;
  pcs.forEach((c) => (c.o.scale.y = 1));
  front(true);
  setEra(0);
  world();
  save2();
};
const backMsg = () => {
  SFX.back();
  toast('進化前のオークにもどった', '過去の巣へ行けば、また進化できる', 4200);
};
const rewind = () =>
  go(() => {
    reborn();
    backMsg();
  }, '#05020a');
/* ハイオークには、なにも効かない。なんでも一撃 */
let nhT = 0;
const noHurt = () => {
  if (time - nhT < 0.25) return;
  nhT = time;
  SFX.clang();
  say('効かない', P.x, 5, P.z, '#ffe9a0', 15, 0.6);
};
const onePunch = () => {
  const B = boss;
  if (!B || cine || B.ph == 'dead' || B.ph == 'intro') return;
  const e = B.e;
  card('g', 'ワンパン!', fmt(e.H) + ' ダメージ', 1900);
  SFX.crit();
  SFX.boom();
  SFX.crash();
  wave(e.x, e.z, 17, '#ff5a2a', 0.9);
  wave(e.x, e.z, 11, '#fff', 0.6);
  burst(e.x, 3, e.z, B.L.c, 50, 12);
  ring3(e.x, 2, e.z, '#ffb02e', 50, 13);
  camShake = 1;
  shakeT = 0.8;
  e.hp = 0;
  iFlo.fl = [];
  dim = 0;
  winBoss();
};
const SH = [
  [2, 34, '黄金の麦畑は、灰になった'],
  [3, 30, '風車はもう、回らない'],
  [5, 36, '石の壁も、役には立たなかった'],
  [6, 36, '騎士たちの歌は、もう聞こえない'],
  [1, 30, 'はじまりの集落には、魔物が住む'],
];
const cap = (t) => {
  const e = $('cap');
  e.classList.remove('on');
  if (t) {
    e.textContent = t;
    void e.offsetWidth;
    e.classList.add('on');
  }
};
const once = (k, t, fn) => {
  if (tale && tale.t >= t && !((tale.k >> k) & 1)) {
    tale.k |= 1 << k;
    fn();
  }
};
const taleStep = (dt) => {
  for (let i = later.length; i--;)
    if ((later[i].t -= dt) <= 0) {
      const f = later.splice(i, 1)[0];
      f.fn();
    }
  if (!tale) return;
  const t = (tale.t += dt),
    k = tale;
  if (k.ty == 'evo') {
    dim = min(0.6, t * 0.3) * (t < 6.2 ? 1 : max(0, 1 - (t - 6.2)));
    if (t < 5.6) {
      const r = lerp(8, 0.6, pow(min(1, t / 5.2), 1.6));
      for (let i = 0; i < 3; i++) {
        const a = t * (1.6 + t * 0.75) + i * 2.094;
        for (let j = 0; j < 2; j++)
          glow(
            cos(a) * r + (random() - 0.5) * 0.6,
            1.5 + i * 0.3 + sin(t * 3 + i) * 0.8,
            sin(a) * r + (random() - 0.5) * 0.6,
            LEG[i].c,
            { vy: 0.6, T: 0.8, s: 2.2 },
          );
        if (random() < dt * 30) pillar(cos(a) * r, sin(a) * r, 0.35, LEG[i].c, 7, 0.4);
      }
      orc.position.y = 0.3 + max(0, t - 2) * 0.45;
      orc.rotation.y = t * max(0, t - 2) * 0.7;
      if (random() < dt * 20) ring3(0, 0.2, 0, '#ff5a3c', 4, 6);
    }
    once(0, 0.6, () => cap('3体の伝説の力が、ひとつになる'));
    once(1, 3.2, () => {
      SFX.rumble();
      shakeT = 2.4;
    });
    once(2, 5, () => {
      $('fade').hidden = false;
      $('fade').style.background = '#fff';
      SFX.roar(1);
      cap('');
    });
    if (t > 4.9 && t < 6.8) $('fade').style.opacity = t < 5.6 ? (t - 4.9) / 0.7 : max(0, 1 - (t - 5.9) / 0.9);
    once(3, 5.65, () => {
      got.evo = 1;
      setForm(1);
      for (let i = 0; i < 60; i++) {
        const a = random() * 6.283;
        glow(0, 2, 0, i % 3 ? '#ff5a2a' : '#ffc42e', {
          vx: cos(a) * (4 + random() * 9),
          vz: sin(a) * (4 + random() * 9),
          vy: 3 + random() * 8,
          T: 1.6,
          s: 2,
        });
      }
      wave(0, 0, 14, '#ff4a2a', 1.2);
      pillar(0, 0, 3, '#ff5a2a', 20, 1.4);
      SFX.evo();
      shakeT = 1.2;
    });
    once(4, 6.9, () => {
      $('fade').hidden = true;
      card('e2', 'ハイオーク', 'に進化した!', 3200);
    });
    once(5, 7.2, () => SFX.laugh(3));
    once(6, 10.6, () => card('e2', 'GAME CLEAR', '伝説を超えた者', 3800));
    if (t > 6 && t < 10) oA[1].rotation.x = oA[0].rotation.x = -2.7 + sin(t * 22) * 0.06;
    if (t > 14.8) {
      world();
      save2();
      tstop();
      setTrack(1);
      say2(
        'あたらしい力「転がる」',
        '右下のボタンで丸まり、もう一度押すと止まる。\nもう、だれの攻撃も効かない。なんでも一撃だ。\n今の世界を、ふみつぶしに行こう。',
      );
    }
  }
  if (k.ty == 'end') {
    pcs.forEach((c, i) => {
      if (c.b == 7) {
        const q = clamp((t - 0.5 - (i % 9) * 0.16) / 1.3, 0, 1);
        c.o.scale.y = max(0.01, q * q * (3 - 2 * q));
      }
    });
    flames.forEach((f, i) => (f.visible = t > 2 + i * 0.09));
    once(20, 0.5, () => {
      SFX.rumble();
      shakeT = 1.5;
    });
    once(21, 2, () => SFX.fire());
    const sit = t < 6.5 || (t >= 6.5 + SH.length * 4 && t < 6.5 + SH.length * 4 + 1.6),
      T1 = 6.5 + SH.length * 4,
      L = t - T1;
    if (sit) {
      orc.position.set(V7.x, 1.35, V7.z + 0.35);
      oL.forEach((l) => {
        l.rotation.x = -1.45;
      });
      oA[0].rotation.x = -0.75;
      oA[1].rotation.x = -0.6;
      orcB.rotation.x = -0.08;
    } else if (L >= 1.6) {
      const h = abs(sin(L * 9)) * (L < 9 ? 1 : 0);
      orc.position.set(V7.x, 1.35 * 0 + 0.95, V7.z + 1.15);
      orcB.rotation.x = -0.32 - h * 0.1;
      orcB.position.y = h * 0.14;
      oA[0].rotation.x = -2.5 - h * 0.15;
      oA[1].rotation.x = -2.7 - h * 0.15;
      oA[0].rotation.z = -0.6;
      oA[1].rotation.z = 0.6;
    }
    once(0, 2.4, () => card('e2', '世界の支配者', 'すべての国は、オークのものになった', 4300));
    SH.forEach((q, i) =>
      once(1 + i, 6.5 + i * 4, () => {
        cap(q[2]);
        gx0 = 1e9;
      }),
    );
    once(8, T1, () => {
      cap('');
      gx0 = 1e9;
    });
    once(9, T1 + 1.6, () => {
      SFX.laugh(9);
      wave(V7.x, V7.z, 16, '#ff3a2a', 1.2);
      shakeT = 0.6;
    });
    once(10, T1 + 4.6, () => SFX.laugh(9));
    if (L > 1.6 && L < 8.5 && random() < dt * 16) {
      const a = random() * 6.283;
      pillar(V7.x + cos(a) * 9, V7.z + sin(a) * 9, 0.6, random() < 0.5 ? '#a04dff' : '#ff4a2a', 12, 0.7);
    }
    once(11, T1 + 8.6, () => {
      const f = $('fade');
      f.hidden = false;
      f.style.background = '#000';
    });
    if (L > 8.6) $('fade').style.opacity = min(1, (L - 8.6) / 2);
    once(12, T1 + 11, () => {
      got.ends++;
      tstop();
      reborn();
      setTrack(6);
      choice = 1;
      $('fade').hidden = true;
      $('fade').style.opacity = 0;
      $('fin').hidden = false;
      endUp = 1;
    });
  }
};
$('fin').onclick = () => {
  if (!endUp) return;
  endUp = 0;
  choice = 0;
  $('fin').hidden = true;
  look.set(P.x, 0, P.z);
  setTrack(0);
  backMsg();
};
$('ch-a').onclick = () => {
  choice = 0;
  $('choice').hidden = true;
};
$('ch-b').onclick = () => {
  choice = 0;
  $('choice').hidden = true;
  rewind();
};
const camTale = () => {
  const k = tale,
    t = k.t,
    s = calm || shakeT <= 0 ? 0 : min(1, shakeT) * 0.5,
    sx = (random() - 0.5) * s,
    sy = (random() - 0.5) * s;
  let e, l;
  if (k.ty == 'evo') {
    const a = 0.5 - t * 0.07,
      d = t < 5.6 ? lerp(30, 20, t / 5.6) : lerp(17, 23, min(1, (t - 5.6) / 6));
    e = [sin(a) * d, lerp(9, 3.2, min(1, t / 6)), cos(a) * d];
    l = [0, t < 5.6 ? 2.4 + max(0, t - 2) * 0.3 : 3, 0];
  } else {
    const T1 = 6.5 + SH.length * 4,
      L = t - T1;
    if (t < 6.5 || L >= 0) {
      const u = L >= 0 ? min(1, L / 9) : t / 6.5,
        x = V7.x,
        z = V7.z;
      if (L >= 0) {
        e = [x + lerp(2, -1, u), lerp(2.6, 1.7, u), z + lerp(13.5, 19.5, u)];
        l = [x, lerp(3.6, 6.5, u), z];
      } else {
        e = [x + lerp(5, 0, u), lerp(1.7, 3.6, u), z + lerp(20.5, 14, u)];
        l = [x, 3.4, z];
      }
      look.set(x, 0, z);
    } else {
      const i = min(SH.length - 1, floor((t - 6.5) / 4)),
        u = (t - 6.5) / 4 - i,
        [b, D] = SH[i],
        v = REG[b],
        a = 0.5 + i * 1.1 + u * 0.35;
      e = [v.x + sin(a) * D, lerp(15, 20, u), v.z + cos(a) * D];
      l = [v.x, 3, v.z];
      look.set(v.x, 0, v.z);
    }
  }
  cam.position.set(e[0] + sx, e[1] + sy, e[2]);
  cam.lookAt(l[0] + sx, l[1] + sy, l[2]);
  cam.updateMatrixWorld();
  sky.position.set(e[0], 0, e[2]);
};

/* ---- 毎フレーム ---- */
const storyStep = (dt) => {
  {
    const w = roll.on && !P.dead ? 1 : 0;
    roll.big = w ? min(1, roll.big + dt * 2.2) : max(0, roll.big - dt * 2.6);
    bigArena = era == 2 ? 1 : 0;
    zoom = lerp(zoom, 1 + roll.big * (era == 2 ? 0.12 : 0.72), 1 - Math.exp(-dt * 4));
    if (abs(zoom - 1) < 0.002) zoom = 1;
  }
  fireStep(dt);
  taleStep(dt);
  allyStep(dt);
  if (roll.diz > 0) roll.diz -= dt;
  if (thr) {
    thr = min(1, thr + dt * 0.8);
    throne.scale.set(1, thr, 1);
    if (thr >= 1) thr = 0;
  }
  if (got.ruler && playing && !busy()) rewind();
  ball.visible = !!roll.on && !P.dead;
  if (roll.on) {
    orc.visible = false;
    {
      const R0 = BR(),
        q = R0 / 2.05;
      ball.scale.setScalar(q);
      ball.position.set(P.x, 1.8 * q + abs(sin(roll.t * roll.v * 0.3)) * 0.15 * q, P.z);
      ball.rotation.y = roll.a;
      ballIn.rotation.x += (dt * roll.v) / (1.8 * q);
      if (roll.big > 0.7) camShake = max(camShake, 0.09);
    }
    if (P.dead || (busy() && !fade)) rollEnd();
  }
  if (tale) orc.visible = true;
  for (const o of rocks)
    if (o.off && (o.off -= dt) <= 0) {
      if (hypot(o.x - P.x, o.z - P.z) > 5) {
        o.off = 0;
        gx0 = 1e9;
      } else o.off = 0.5;
    }
  if (era == 0 && got.evo) {
    for (const r of rub)
      if (r.fire && random() < dt * (tale ? 16 : 6) && abs(r.x - look.x) < 26 && abs(r.z - look.z) < 34)
        glow(
          r.x + (random() - 0.5) * 2,
          0.6,
          r.z + (random() - 0.5) * 2,
          random() < 0.6 ? '#ff7a2a' : '#ffc42e',
          { vy: 2 + random() * 2.5, T: 0.9, s: 1 + random() * 1.2 },
        );
    if (demon.visible)
      for (const f of flames) {
        const q = 1 + sin(time * 9 + f.k) * 0.13 + sin(time * 15 + f.k * 2) * 0.08;
        f.scale.set(f.s * (2 - q), f.s * q, f.s * (2 - q));
      }
  }
  if (playing && !busy() && !P.dead && !keyShow && era < 2 && got.pw == 7 && !got.evo && !(got.seen & 16)) {
    got.seen |= 16;
    save2();
    SFX.power();
    ring3(P.x, 1.5, P.z, '#ff5a2a', 30, 7);
    say2(
      '力がみなぎってくる…',
      '3体の伝説の力が、体の中であばれている。\n過去のオークの巣へ行けば、なにかが起きそうだ。',
    );
  }
  const b = $('p-rol');
  b.hidden = !got.evo;
  b.classList.toggle('on', !!roll.on);
  const q = b.lastElementChild,
    w = roll.on ? '止まる' : '転がる';
  if (q.textContent != w) q.textContent = w;
};
/* 「!」とボタン */
const storyAct = () => {
  if (era == 1 && got.pw == 7 && !got.evo && hypot(P.x, P.z) < 16) {
    mark = {
      x: 0,
      y: 3.5,
      z: 0,
      fn: () => {
        if (hypot(P.x, P.z) < 16) evolve();
      },
    };
    if (hypot(P.x, P.z) < 5) act = { l: '進化する', fn: evolve };
  }
  if (era == 1 && got.evo && hypot(P.x, P.z) < 9)
    mark = {
      x: 0,
      y: 5.5,
      z: 0,
      fn: () => {
        choice = 1;
        $('choice').hidden = false;
        joy.id = null;
        joy.dx = joy.dy = 0;
      },
    };
  if (era == 0 && taken(7) && !thr && hypot(P.x - V7.x, P.z - V7.z) < 7) {
    if (nTook() == 7) act = { l: '玉座にすわる', fn: enthrone };
    else
      mark = {
        x: V7.x,
        y: 6.5,
        z: V7.z,
        fn: () => say2('王の玉座', 'すべての国を奪ったとき、ここに座る。\n支配した国 ' + nTook() + '/7'),
      };
  }
};
