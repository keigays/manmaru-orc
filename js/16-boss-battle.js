/**
 * ボス戦
 * 技、必殺技、当たり判定、登場と撃破の演出、ボス戦のカメラ
 */

/* ---- ボス戦 ---- */
const card = (cls, a, b, ms) => {
  const c = $('card');
  c.className = cls;
  c.children[0].textContent = a;
  c.children[1].textContent = b;
  c.hidden = false;
  void c.offsetWidth;
  c.classList.add('go');
  clearTimeout(card.t);
  card.t = setTimeout(() => (c.hidden = true), ms);
};
const enterBoss = (i) => {
  SFX.roar(i);
  go(() => {
    const L = LEG[i],
      X = 1000 + i * 400;
    boss = {
      i,
      L,
      cx: X,
      t: 0,
      q: [],
      ph: 'intro',
      next: 1.5,
      weak: 0,
      ultDone: false,
      uc: 0,
      pt: 2,
      last: -1,
      dash: null,
      k: { mv: 0, roar: 0, low: 0, dash: 0, rise: 0, swing: 0, open: i == 2 ? 0 : 1, spin: 0, glow: 0 },
      fl: [],
    };
    const H = max(L.H, power() * rate() * L.sec);
    const e = (boss.e = {
      boss: 1,
      era: 2,
      x: X,
      z: -5,
      r: L.r,
      h: L.h,
      H,
      hp: H,
      dead: 0,
      grow: 1,
      ph: 0,
      face: 0,
      sh: 0,
      hit: hitBoss,
    });
    ents.push(e);
    P.x = X;
    P.z = 9;
    P.face = PI;
    P.cur = P.hp;
    ifr = 0;
    setEra(2);
    $('toast').classList.remove('on');
    mood(AMOOD[i]);
    setTrack(0);
    track = 9;
    bossM[i].b.opacity = 1;
    for (const m of [bossM[i].b, bossM[i].e]) {
      m.transparent = false;
      m.opacity = 1;
      m.needsUpdate = true;
    }
    bossM[i].b.emissive.set('#000');
    beasts[i].g.scale.setScalar(1);
    if (arenas[i].ecl) arenas[i].ecl.position.x = 32;
    const skip = !!((got.met >> i) & 1);
    got.met |= 1 << i;
    save2();
    cine = { ty: 'intro', t: 0, skip, b: 0 };
    $('skip').hidden = !skip;
  }, '#05020a');
};
const leaveBoss = () => {
  const i = boss.i;
  go(() => {
    clearBoss();
    P.x = LAIR[i].x;
    P.z = LAIR[i].z + 8;
    P.face = PI;
    P.cur = P.hp;
    setEra(1);
    for (const m of [bossM[i].b, bossM[i].e]) {
      m.transparent = false;
      m.opacity = 1;
      m.needsUpdate = true;
    }
    bossM[i].b.emissive.set('#000');
  }, '#05020a');
};
const clearBoss = () => {
  for (let j = ents.length; j--;) if (ents[j].boss || ents[j].flower) ents.splice(j, 1);
  boss.fl.forEach((f) => scene.remove(f.o));
  boss = null;
  cine = null;
  slow = 1;
  $('skip').hidden = true;
  $('card').hidden = true;
};
$('b-run').onclick = () => {
  if (boss && !busy() && !P.dead) leaveBoss();
};
$('skip').onclick = () => {
  if (cine && cine.skip && cine.t > 0.3) {
    cine.t = 99;
    $('skip').hidden = true;
  }
};
const at3 = (t, fn) => boss.q.push({ t: boss.t + t, fn });
const toP = () => {
  const e = boss.e,
    dx = P.x - e.x,
    dz = P.z - e.z,
    d = hypot(dx, dz) || 1;
  return { dx: dx / d, dz: dz / d, d };
};
function hitBoss(n, aura) {
  const B = boss,
    e = B.e;
  if (B.ph != 'fight' || cine) return;
  if (B.i == 2 && B.weak <= 0) {
    if (!aura) {
      SFX.clang();
      burst(e.x + (P.x - e.x) * 0.5, 2.5, e.z + (P.z - e.z) * 0.5, '#ffe9a0', 3, 4);
      if (random() < 0.3) say('カン!', e.x, 3.5, e.z, '#d9d2b8', 17, 0.5);
    }
    return;
  }
  n *= B.mul || 1;
  e.hp -= n;
  if (!aura) e.sh = 1;
  if (!aura) {
    SFX.flesh();
    ring3(lerp(e.x, P.x, 0.45), 2.5, lerp(e.z, P.z, 0.45), B.L.c, 4, 4, { T: 0.4 });
  }
  if (!aura || floats.length < 32)
    dmg(
      n,
      e.x,
      B.L.h * (aura ? 0.38 : 0.55),
      e.z,
      B.weak > 0 && B.i == 2 && !aura ? '#ffd24a' : aura ? '#dca0ff' : '#fff',
      aura ? 12 : 18,
      aura ? 0.35 : 0.6,
    );
  if (B.uc < 2 && e.hp <= e.H * [0.5, 0.2][B.uc]) {
    e.hp = e.H * [0.5, 0.2][B.uc];
    startUlt();
  } else if (e.hp <= 0) {
    e.hp = 0;
    winBoss();
  }
}
const pop = (h, kind) => {
  const x = h.x,
    z = h.z,
    c = boss ? boss.L.c : '#ff8a5a';
  camShake = max(camShake, 0.4);
  shakeT = 0.25;
  if (h.ty == 'c') {
    if (kind == 'ice') {
      spike(x, z, h.r * 0.42, G_spk);
      ring3(x, 0.6, z, '#bff4ff', 12, h.r * 1.6);
      wave(x, z, h.r, '#8fe9ff', 0.45);
      SFX.ice();
    } else if (kind == 'fire') {
      pillar(x, z, h.r * 0.75, '#c04dff', 10);
      pillar(x, z, h.r * 0.4, '#ff8ab0', 13, 0.45);
      ring3(x, 0.5, z, '#ff5a8a', 10, h.r * 1.5);
      SFX.fire();
    } else {
      spike(x, z, h.r * 0.5, G_rck);
      burst(x, 0.5, z, '#9a937c', 10, h.r * 1.5);
      wave(x, z, h.r, '#ffd24a', 0.45);
      SFX.boom();
    }
  } else if (h.ty == 'r') {
    const R0 = (h.r1 + h.r2) / 2,
      n = max(5, round(((h.len || 6.283) * R0) / 3.4));
    for (let i = 0; i < n; i++) {
      const a = (h.th || 0) + ((i + 0.5) / n) * (h.len || 6.283),
        px = x + cos(a) * R0,
        pz = z - sin(a) * R0;
      kind == 'ice'
        ? spike(px, pz, 0.95, G_spk, 0.6)
        : kind == 'fire'
          ? pillar(px, pz, 1.1, i % 2 ? '#c04dff' : '#ff4d8a', 9, 0.5)
          : spike(px, pz, 1, G_rck, 0.6);
      glow(px, 1, pz, c, { vy: 5, T: 0.6, s: 1.5 });
    }
    kind == 'ice' ? SFX.ice() : kind == 'fire' ? SFX.fire() : SFX.boom();
  } else {
    const n = round(h.l / 3),
      s = sin(h.a),
      k = cos(h.a);
    for (let i = 0; i < n; i++) {
      const q = ((i + 0.5) / n - 0.5) * h.l,
        px = x + s * q,
        pz = z + k * q;
      if (hypot(px - (boss ? boss.cx : x), pz) > AR + 1) continue;
      kind == 'ice'
        ? spike(px, pz, h.w * 0.27, G_spk, 0.6)
        : kind == 'gold' || kind == 'dark'
          ? pillar(px, pz, h.w * 0.4, kind == 'dark' ? '#a02aff' : '#ffc42e', 8, 0.5)
          : kind == 'rock' && spike(px, pz, h.w * 0.27, G_rck, 0.6);
      for (let j = 0; j < 3; j++)
        glow(px + (random() - 0.5) * h.w, 0.5, pz + (random() - 0.5) * h.w, c, {
          vy: 3 + random() * 5,
          T: 0.8,
          s: 1 + random(),
        });
    }
    kind == 'ice' ? SFX.ice() : SFX.boom();
  }
};
let shakeT = 0;
const W2 = (ty, x, z, o, dur, kind, m = 1) => warn(ty, x, z, { ...o, dur, kind, mu: m });
const shards = (x, z, n, v, a0 = random() * 6, T0 = 3) => {
  const c = boss.L.c;
  for (let j = 0; j < n; j++) {
    const a = a0 + (j / n) * 6.283;
    arrows.push({
      x: x + cos(a) * 2,
      z: z + sin(a) * 2,
      vx: cos(a) * v,
      vz: sin(a) * v,
      t: T0,
      n: bigDmg() * 0.3,
      c,
      big: 1,
    });
  }
};
/* 技 */
const MV = [
  [
    () => {
      for (let k = 0; k < 9; k++)
        at3(k * 0.3, () => {
          const a = random() * 6.283,
            r = k % 3 ? 1.5 + random() * 5 : 0;
          W2('c', P.x + cos(a) * r, P.z + sin(a) * r, { r: 2.9 }, 1.3, 'ice');
        });
      return 4.3;
    },
    () => {
      const n = boss.ultDone ? 3 : 2;
      for (let k = 0; k < n; k++) {
        at3(k * 1.75, () => {
          const d = toP(),
            e = boss.e;
          boss.aim = d;
          e.face = atan2(d.dx, d.dz);
          boss.lk = 1.1;
          boss.k.low = 0.6;
          W2('l', e.x + d.dx * 17, e.z + d.dz * 17, { w: 5, l: 34, a: e.face }, 1.05, 'none');
          SFX.warn();
        });
        at3(k * 1.75 + 1.05, () => {
          boss.k.low = 0;
          dashTo(boss.aim, 0.38);
          SFX.ice();
        });
      }
      return n * 1.75 + 0.6;
    },
    () => {
      toast('大鹿が傷をいやしている', '氷の花をこわせ!', 2600);
      boss.heal = 6.5;
      boss.stay = 6.5;
      boss.k.low = 1;
      for (let k = 0; k < 4; k++)
        flower(boss.cx + cos(k * 1.571 + 0.785) * 9.5, sin(k * 1.571 + 0.785) * 9.5);
      for (let k = 0; k < 4; k++) at3(1.2 + k * 1.2, () => W2('c', P.x, P.z, { r: 3 }, 1.2, 'ice'));
      return 7;
    },
    () => {
      const e = boss.e;
      boss.stay = 3.8;
      boss.pt = 5;
      W2('c', e.x, e.z, { r: 7 }, 1.3, 'ice');
      at3(0.75, () => W2('r', e.x, e.z, { r1: 7, r2: 12, soon: 0.72 }, 1.35, 'ice'));
      at3(1.5, () => W2('r', e.x, e.z, { r1: 12, r2: 19, soon: 0.72 }, 1.35, 'ice'));
      at3(0.9, () => (boss.k.roar = 1));
      at3(3.6, () => shards(e.x, e.z, 10, 7.5));
      return 4.2;
    },
    /* 氷晶の舞: 渦をまく氷 */
    () => {
      const e = boss.e,
        n = boss.ultDone ? 34 : 26,
        a0 = random() * 6,
        s = random() < 0.5 ? 1 : -1;
      boss.stay = n * 0.15 + 1.5;
      boss.k.roar = 1.2;
      W2('c', e.x, e.z, { r: 5 }, 1.1, 'ice');
      for (let k = 0; k < n; k++)
        at3(1.1 + k * 0.15, () => {
          if (k % 6 == 0) {
            SFX.ice();
            boss.k.roar = 0.6;
          }
          shards(e.x, e.z, boss.ultDone ? 5 : 4, 7.5, a0 + s * k * 0.085);
        });
      return n * 0.15 + 1.9;
    },
    /* 氷柱の格子: たて、よこ、すき間がずれる */
    () => {
      const X = boss.cx,
        n = boss.ultDone ? 4 : 3;
      for (let k = 0; k < n; k++)
        at3(k * 1.15, () => {
          SFX.warn();
          const o = random() * 6;
          for (let c = -18 + o; c < 18; c += 6.4)
            k % 2
              ? W2('l', X, c, { w: 3.5, l: 36, a: PI / 2 }, 1.35, 'ice')
              : W2('l', X + c, 0, { w: 3.5, l: 36, a: 0 }, 1.35, 'ice');
        });
      return n * 1.15 + 0.7;
    },
  ],
  [
    () => {
      const e = boss.e,
        n = boss.ultDone ? 4 : 3;
      boss.stay = n * 1.35 + 1;
      for (let k = 0; k < n; k++)
        at3(k * 1.35, () => {
          (k % 2
            ? [
                [4.5, 8.5],
                [12.5, 17],
              ]
            : [
                [0.01, 4.5],
                [8.5, 12.5],
                [17, 22],
              ]
          ).forEach(([a, b]) => W2('r', e.x, e.z, { r1: a, r2: b }, 1.2, 'fire'));
          boss.k.roar = 0.6;
        });
      return n * 1.35 + 0.8;
    },
    () => {
      for (let k = 0; k < 3; k++)
        at3(k * 1.05, () => {
          const d = toP(),
            e = boss.e;
          e.face = atan2(d.dx, d.dz);
          boss.lk = 0.9;
          W2('r', e.x, e.z, { r1: 0.01, r2: 12, th: atan2(-d.dz, d.dx) - 1.05, len: 2.1 }, 0.9, 'fire');
          at3(0.75, () => (boss.k.swing = 1));
        });
      return 3.7;
    },
    () => {
      const e = boss.e,
        n = boss.ultDone ? 5 : 4;
      boss.stay = n * 0.8 + 1.2;
      W2('c', e.x, e.z, { r: 5 }, 1, 'fire');
      for (let k = 0; k < n; k++)
        at3(1 + k * 0.8, () => {
          boss.k.roar = 0.5;
          SFX.fire();
          for (let j = 0; j < 14; j++) {
            const a = (j / 14) * 6.283 + k * 0.22;
            arrows.push({
              x: e.x + cos(a) * 2,
              z: e.z + sin(a) * 2,
              vx: cos(a) * 7.5,
              vz: sin(a) * 7.5,
              t: 3.2,
              n: bigDmg() * 0.3,
              c: '#ff4da0',
              big: 1,
            });
          }
        });
      return n * 0.8 + 1.8;
    },
    () => {
      const n = boss.ultDone ? 3 : 2;
      for (let k = 0; k < n; k++) {
        at3(k * 2.1, () => {
          const e = boss.e;
          boss.jump = { x: P.x, z: P.z, x0: e.x, z0: e.z, t: 0, T: 1.15 };
          W2('c', P.x, P.z, { r: 5.5 }, 1.15, 'fire');
          at3(1.2, () => {
            W2('r', e.x, e.z, { r1: 5.5, r2: 10.5 }, 0.95, 'fire');
            shards(e.x, e.z, 12, 8);
          });
        });
      }
      return n * 2.1 + 0.5;
    },
    /* 影ぬい: 闇の槍が次々にねらう */
    () => {
      const n = boss.ultDone ? 8 : 6;
      boss.k.roar = 1.2;
      boss.stay = 1;
      for (let k = 0; k < n; k++)
        at3(k * 0.48, () => {
          SFX.warn();
          const a = random() * PI,
            q = k % 2 ? 0.7 : 0;
          W2('l', P.x + boss.pvx * q, P.z + boss.pvz * q, { w: 3.2, l: 44, a }, 1.2, 'dark');
          if (k % 2) W2('l', P.x, P.z, { w: 3.2, l: 44, a: a + PI / 2 }, 1.2, 'dark');
        });
      return n * 0.48 + 1.2;
    },
  ],
  [
    () => {
      const e = boss.e;
      boss.stay = 2;
      boss.k.rise = 1;
      W2('c', e.x, e.z, { r: 9 }, 1.35, 'rock');
      for (let k = 0; k < 13; k++)
        at3(0.2 + k * 0.11, () => {
          const a = random() * 6.283,
            r = k % 4 ? 4 + random() * 12 : 0;
          W2('c', k % 4 ? boss.cx + cos(a) * r : P.x, k % 4 ? sin(a) * r : P.z, { r: 2.9 }, 1.3, 'rock');
        });
      at3(1.35, () => (boss.k.rise = 0));
      return weakAfter(2.7, 4);
    },
    () => {
      const n = boss.ultDone ? 4 : 3;
      for (let k = 0; k < n; k++) {
        at3(k * 1.7, () => {
          const d = toP(),
            e = boss.e;
          boss.aim = d;
          e.face = atan2(d.dx, d.dz);
          boss.lk = 1.2;
          boss.k.dash = 1;
          W2('l', e.x + d.dx * 17, e.z + d.dz * 17, { w: 7.5, l: 34, a: e.face }, 1.15, 'none');
          SFX.warn();
        });
        at3(k * 1.7 + 1.15, () => {
          dashTo(boss.aim, 0.5);
          SFX.boom();
        });
      }
      at3(n * 1.7, () => (boss.k.dash = 0));
      return weakAfter(n * 1.7 + 0.1, 4);
    },
    () => {
      const e = boss.e,
        n = boss.ultDone ? 3 : 2;
      boss.stay = n * 1.15 + 1;
      const a0 = random() * 3;
      for (let k = 0; k < n; k++)
        at3(k * 1.15, () => {
          boss.k.roar = 0.5;
          for (let j = 0; j < 6; j++) {
            const a = a0 + j * 1.0472 + k * 0.5236,
              s = sin(a),
              c = cos(a);
            W2('l', e.x + s * 11, e.z + c * 11, { w: 3, l: 22, a }, 1.35, 'gold');
          }
        });
      return weakAfter(n * 1.15 + 0.7, 4);
    },
    /* 大地の波: 中から外へ、輪が走る。爆発した内側の輪へ踏みこめばよけられる */
    () => {
      const e = boss.e,
        n = boss.ultDone ? 3 : 2,
        q = [0.01, 6.5, 10, 13.5, 19.5];
      boss.stay = n * 3.3 + 1;
      boss.pt = n * 3.3 + 1.5;
      for (let v = 0; v < n; v++)
        at3(v * 3.3, () => {
          boss.k.rise = 1;
          at3(1.2, () => (boss.k.rise = 0));
          for (let k = 0; k < 4; k++)
            at3(k * 0.62, () => W2('r', e.x, e.z, { r1: q[k], r2: q[k + 1], soon: 0.66 }, 1.25, 'rock'));
        });
      return weakAfter(n * 3.3 + 0.1, 4);
    },
    /* 岩つぶて: 同じ速さの岩が、時計回りに少しずつずれて広がる。すき間も時計回りに動く */
    () => {
      const e = boss.e,
        n = boss.ultDone ? 8 : 6,
        a0 = random() * 6;
      boss.stay = n * 0.5 + 1.5;
      boss.pt = n * 0.5 + 2.6;
      W2('c', e.x, e.z, { r: 6.5 }, 1.1, 'rock');
      for (let k = 0; k < n; k++)
        at3(1.1 + k * 0.5, () => {
          boss.k.spin -= 1.5;
          SFX.boom();
          shards(e.x, e.z, 14, 7.5, a0 + k * 0.16, 3.4);
        });
      return weakAfter(n * 0.5 + 1.4, 4);
    },
  ],
];
const weakAfter = (t, d) => {
  at3(t, () => {
    boss.weak = d;
    SFX.clunk();
    toast('いまだ! 弱点が出た', '', 1400);
    ring3(boss.e.x, 2, boss.e.z, '#ffd24a', 22, 6);
  });
  return t + d + 0.3;
};
const dashTo = (d, T0) => {
  const e = boss.e;
  let l = 34;
  for (; l > 0 && hypot(e.x + d.dx * l - boss.cx, e.z + d.dz * l) > AR - 3.5; l -= 0.5);
  boss.dash = { x0: e.x, z0: e.z, x1: e.x + d.dx * max(0, l), z1: e.z + d.dz * max(0, l), t: 0, T: T0 };
};
const flower = (x, z) => {
  const o = new T.Group();
  o.add(
    mesh(
      merge([...petal('#aef0ff', '#fff').map((q) => q), [cyl(0.08, 0.12, 0.4, 5), '#5fb8a0', 0, 0]]),
      bossM[0].e,
      false,
    ),
  );
  o.position.set(x, 0, z);
  o.scale.setScalar(3.2);
  scene.add(o);
  const H = power() * 2.5,
    f = {
      flower: 1,
      era: 2,
      x,
      z,
      r: 1,
      h: 2.2,
      H,
      hp: H,
      dead: 0,
      grow: 1,
      o,
      hit(n, aura) {
        this.hp -= n;
        if (!aura) {
          SFX.ice();
          ring3(x, 1, z, '#bff4ff', 5, 4);
        }
        if (this.hp <= 0 && !this.dead) {
          this.dead = 1;
          this.o.visible = false;
          ring3(x, 1, z, '#ffd9ec', 24, 7);
          wave(x, z, 4, '#8fe9ff');
        }
      },
    };
  boss.fl.push(f);
  ents.push(f);
};
/* 必殺技 */
const startUlt = () => {
  const B = boss;
  B.ph = 'ultin';
  B.uc++;
  B.mul = 1;
  B.q = [];
  B.dash = B.jump = null;
  B.stay = B.heal = 0;
  B.weak = 0;
  Object.assign(B.k, { low: 0, dash: 0, swing: 0, rise: 0 });
  B.fl.forEach((f) => {
    f.dead = 1;
    f.o.visible = false;
  });
  hz.splice(0).forEach(hzDel);
  arrows.length = 0;
  SFX.roar(B.i);
  SFX.rumble();
  cine = { ty: 'ult', t: 0 };
  $('toast').classList.remove('on');
  card('u' + B.i, B.L.ult, B.uc > 1 ? '— 極 —' : '', 3300);
};
const ULT = [
  () => {
    const X = boss.cx,
      w = (AR * 2) / 8,
      plant = () => {
        iFlo.fl = [];
        for (let i = 0; i < 240; i++) {
          const a = random() * 6.283,
            r = Math.sqrt(random()) * AR;
          iFlo.fl.push({
            x: X + cos(a) * r,
            z: sin(a) * r,
            s: 0.6 + random() * 0.9,
            g: -random() * 0.5,
            a: random() * 6,
          });
        }
      },
      shat = (f, ax) =>
        (iFlo.fl = iFlo.fl.filter((o) => {
          const q = ax ? o.z : o.x - X;
          if (abs(q - f) <= w / 2) {
            if (random() < 0.8)
              glow(o.x, 0.6, o.z, random() < 0.5 ? '#bff4ff' : '#ffc9e6', {
                vx: (random() - 0.5) * 5,
                vy: 3 + random() * 6,
                vz: (random() - 0.5) * 5,
                T: 1.2,
                s: 1.4,
              });
            return false;
          }
          return true;
        }));
    const bt = 0.75 * boss.L.sp[min(2, boss.uc)],
      one = 2.2 + 7 * bt + 0.9; /* bt: 砕ける間隔。いつでも実時間で0.75秒 */
    const go2 = (t0, ax, dir) => {
      at3(t0, plant);
      for (let k = 0; k < 8; k++) {
        const c = (-AR + w * (k + 0.5)) * dir,
          d = 2.2 + k * bt,
          soon = k ? bt - 0.02 : 2;
        at3(t0 + 0.35, () =>
          ax
            ? W2('l', X, c, { w, l: 36, a: PI / 2, soon }, d, 'ice')
            : W2('l', X + c, 0, { w, l: 36, a: 0, soon }, d, 'ice'),
        );
        at3(t0 + 0.35 + d, () => {
          shat(c, ax);
          const m = new T.Mesh(new T.PlaneGeometry(ax ? 36 : w, ax ? w : 36), glowM('#7dffd0', 0));
          m.rotation.x = -PI / 2;
          m.position.set(ax ? X : X + c, 0.05, ax ? c : 0);
          m.userData.own = 1;
          fx(
            m,
            (one - 0.3 - d) / boss.sp,
            (m, p) => (m.material.opacity = 0.16 * min(1, p * 10, (1 - p) * 6)),
          );
        });
      }
    };
    go2(0, 0, 1);
    go2(one, 1, -1);
    if (boss.uc > 1) {
      go2(one * 2, 0, -1);
      for (let k = 0; k < 12; k++) at3(1.5 + k * 2, () => shards(X, -3, 7, 6, k * 0.4));
      return one * 3;
    }
    return one * 2;
  },
  () => {
    const X = boss.cx;
    const u = boss.uc > 1,
      gap = u ? 1.1 : 1.15,
      per = u ? 4.6 : 4.4;
    let g = random() * 6.283;
    for (let v = 0; v < (u ? 4 : 3); v++) {
      const t0 = v * per;
      if (v) g += (random() < 0.5 ? -1 : 1) * (1 + random() * 1.2);
      const q = g;
      for (let k = 0; k < 6; k++)
        at3(t0 + k * 0.42, () => {
          const r2 = AR + 0.6 - k * 2.7;
          W2('r', X, 0, { r1: max(0.01, r2 - 2.7), r2, th: q + gap / 2, len: 6.283 - gap }, 1.7, 'fire');
        });
      /* 月明かりの道: すき間を淡く照らす */
      at3(t0, () => {
        const m = new T.Mesh(new T.RingGeometry(0.5, AR, 20, 1, q - gap / 2, gap), glowM('#bfe6ff', 0));
        m.rotation.x = -PI / 2;
        m.position.set(X, 0.055, 0);
        m.userData.own = 1;
        fx(m, 3.8 / boss.sp, (m, p) => (m.material.opacity = 0.3 * min(1, p * 8, (1 - p) * 5)));
      });
      if (u)
        for (const w of [1, 2.3])
          at3(t0 + w, () => {
            const c = boss.L.c,
              a0 = random();
            for (let j = 0; j < 14; j++) {
              const a = a0 + j * 0.4488,
                d = abs(((((-a - q) % 6.2832) + 9.4248) % 6.2832) - PI);
              if (d < gap / 2 + 0.2) continue;
              arrows.push({
                x: X + cos(a) * 2,
                z: sin(a) * 2,
                vx: cos(a) * 7,
                vz: sin(a) * 7,
                t: 2.5,
                n: bigDmg() * 0.3,
                c,
                big: 1,
              });
            }
          });
    }
    for (let k = 0; k < 26; k++)
      at3(k * 0.5, () => {
        const a = random() * 6.283,
          r = AR + 2;
        pillar(X + cos(a) * r, sin(a) * r, 1.2, '#8a2aff', 16, 0.9);
      });
    return u ? 18.2 : 13;
  },
  () => {
    const X = boss.cx;
    for (let k = 0; k < (boss.uc > 1 ? 24 : 18); k++)
      at3(k * (boss.uc > 1 ? 0.38 : 0.48), () => {
        const a = random() * PI,
          o = k % 3 ? (random() - 0.5) * 20 : 0,
          px = k % 3 ? X + cos(a) * o : P.x,
          pz = k % 3 ? -sin(a) * o : P.z;
        W2('l', px, pz, { w: 3.8, l: 44, a }, 1.45, 'gold');
      });
    at3(9.6, () => {
      W2('c', X, 0, { r: 10 }, 1.7, 'rock');
    });
    at3(11.4, () => {
      boss.k.glow = 1;
      boss.k.rise = 0;
      boss.weak = 8;
      boss.mul = 1.5;
      boss.ph = 'fight';
      boss.next = 9.5;
      dim = 0;
      SFX.clunk();
      toast('甲羅が割れた!', '大チャンス。いっきに攻めろ!', 2600);
      burst(X, 4, 0, '#a0987a', 50, 10);
      ring3(X, 3, 0, '#ffd24a', 40, 10);
    });
    return 20.5;
  },
];
const winBoss = () => {
  const B = boss;
  B.ph = 'dead';
  B.q = [];
  B.dash = B.jump = null;
  B.weak = 0;
  hz.splice(0).forEach(hzDel);
  arrows.length = 0;
  B.e.dead = 1;
  B.fl.forEach((f) => {
    f.dead = 1;
    f.o.visible = false;
  });
  P.tgt = null;
  const first = !((got.pw >> B.i) & 1);
  cine = { ty: 'win', t: 0, first };
  got.pw |= 1 << B.i;
  got.win = (got.win || 0) + 1;
  if (P.cur <= 0) P.cur = 1;
  save2();
  track = 9;
  SFX.roar(B.i);
  for (const m of [bossM[B.i].b, bossM[B.i].e]) {
    m.transparent = true;
    m.needsUpdate = true;
  }
};

function bossStep(dt) {
  const B = boss;
  if (!B) return;
  {
    const v = 1 - Math.exp(-dt * 4);
    B.pvx = lerp(B.pvx || 0, (P.x - (B.lx ?? P.x)) / dt, v);
    B.pvz = lerp(B.pvz || 0, (P.z - (B.lz ?? P.z)) / dt, v);
    B.lx = P.x;
    B.lz = P.z;
  }
  B.sp = B.L.sp[min(2, B.uc)];
  dt *= cine || B.ph == 'dead' ? 1 : B.sp;
  const e = B.e,
    k = B.k,
    g0 = beasts[B.i],
    L = B.L,
    A = arenas[B.i];
  B.t += dt;
  fight = 4;
  P.cd = min(P.cd, 1);
  {
    const d = hypot(P.x - B.cx, P.z);
    if (d > AR - 0.8) {
      P.x = B.cx + ((P.x - B.cx) / d) * (AR - 0.8);
      P.z = (P.z / d) * (AR - 0.8);
    }
    const l = hypot(P.x - e.x, P.z - e.z),
      m = e.r + 0.8;
    if (!e.dead && !B.jump && !(B.i == 1 && B.ph == 'ult') && l < m) {
      const q = l > 0.01 ? 1 : 0;
      P.x = e.x + (q ? (P.x - e.x) / l : 0) * m;
      P.z = e.z + (q ? (P.z - e.z) / l : 1) * m;
    }
  }
  if ((B.ph == 'fight' || B.ph == 'ult') && !P.dead && !cine) {
    for (let i = 0; i < B.q.length; i++)
      if (B.q[i].t <= B.t) {
        const f = B.q.splice(i--, 1)[0];
        f.fn();
        if (!boss || boss.ph == 'dead' || cine) return;
      }
    B.pt -= dt;
    if (B.pt <= 0 && !(B.i == 2 && B.weak > 0) && !(B.i == 0 && B.ph == 'ult')) {
      B.pt =
        L.pr *
        [1, 0.82, 0.7][min(2, B.uc)] *
        (B.ph == 'ult' ? (B.i == 1 ? 1.5 : 1.7) : 1) *
        (0.85 + random() * 0.3);
      const q = 0.75 + random() * 0.35,
        K = ['ice', 'fire', 'rock'][B.i];
      W2('c', P.x + B.pvx * q, P.z + B.pvz * q, { r: B.i == 1 ? 2.6 : 2.9, aim: 1 }, 1.2, K, 0.6);
      if (B.uc && (B.i != 1 || B.ph != 'ult'))
        at3(0.25, () => W2('c', P.x, P.z, { r: 2.3, aim: 1 }, 1.2, K, 0.6));
    }
    if (B.dash) {
      const d = B.dash;
      d.t += dt;
      const q = min(1, d.t / d.T);
      e.x = lerp(d.x0, d.x1, q);
      e.z = lerp(d.z0, d.z1, q);
      k.dash = 1;
      for (let i = 0; i < 2; i++)
        glow(e.x + (random() - 0.5) * 3, 1 + random() * 3, e.z + (random() - 0.5) * 3, L.c, {
          T: 0.7,
          s: 1.5,
        });
      if (B.i == 2) k.spin += dt * 16;
      if (q >= 1) {
        B.dash = null;
        if (B.i < 2) k.dash = 0;
        W2('c', e.x, e.z, { r: B.i == 2 ? 8 : 6 }, 0.7, B.i == 2 ? 'rock' : 'ice', 0.7);
        shards(e.x, e.z, B.i == 2 ? 14 : 12, 8.5);
        camShake = 0.4;
        shakeT = 0.2;
        wave(e.x, e.z, 6, L.c);
      }
    } else if (B.jump) {
      const d = B.jump;
      d.t += dt;
      const q = min(1, d.t / d.T);
      e.x = lerp(d.x0, d.x, q);
      e.z = lerp(d.z0, d.z, q);
      k.rise = sin(q * PI) * 1.6;
      if (q >= 1) {
        B.jump = null;
        k.rise = 0;
      }
    } else if (B.ph == 'fight') {
      B.weak = max(0, B.weak - dt);
      B.stay = max(0, (B.stay || 0) - dt);
      B.lk = max(0, (B.lk || 0) - dt);
      const d = toP();
      if (!B.lk && !B.weak) e.face = turn(e.face, atan2(d.dx, d.dz), dt * 3.5);
      const mv = !B.stay && !B.weak && !B.lk && d.d > L.r + 3;
      k.mv = lerp(k.mv, mv ? 1 : 0, dt * 6);
      if (mv) {
        const s = (B.i == 2 ? 2.6 : 4.2) * dt;
        e.x += d.dx * s;
        e.z += d.dz * s;
        e.ph += dt * 6;
      }
      if (B.heal > 0) {
        B.heal -= dt;
        k.low = 1;
        const n = B.fl.filter((f) => !f.dead).length;
        if (n && random() < dt * 22) {
          const f = B.fl.filter((f) => !f.dead)[floor(random() * n)];
          glow(f.x, 1.5, f.z, '#8fffd9', {
            vx: (e.x - f.x) / 1.1,
            vy: 2,
            vz: (e.z - f.z) / 1.1,
            T: 1.1,
            s: 1.6,
          });
        }
        e.hp = min(e.H * [1, 0.5, 0.2][B.uc], e.hp + e.H * 0.004 * n * dt);
        if (B.heal <= 0 || !n) {
          B.heal = 0;
          k.low = 0;
          B.stay = 0;
          B.fl.forEach((f) => {
            f.dead = 1;
            f.o.visible = false;
          });
        }
      }
      B.next -= dt;
      if (B.next <= 0) {
        let m;
        do m = floor(random() * MV[B.i].length);
        while (m == B.last);
        if (B.i == 0 && m == 2 && (e.hp > e.H * 0.93 || B.bl > B.t)) m = 0;
        if (B.i == 0 && m == 2) B.bl = B.t + 36;
        B.last = m;
        B.fl = B.fl.filter((f) => {
          if (f.dead) {
            scene.remove(f.o);
            const j = ents.indexOf(f);
            if (j >= 0) ents.splice(j, 1);
          }
          return !f.dead;
        });
        B.next = MV[B.i][m]() + (B.ultDone ? 0.15 : 0.4);
      }
    }
    if (B.ph == 'ult' && B.t >= B.end) {
      B.ph = 'fight';
      B.ultDone = true;
      B.next = 1;
      dim = 0;
      k.rise = 0;
      k.roar = 0;
      iFlo.fl = [];
    }
  }
  if (B.i == 2) {
    k.open = lerp(k.open, B.weak > 0 || cine || B.ph == 'dead' ? 1 : 0, dt * 7);
    if (B.weak <= 0 && B.ph == 'fight') {
      B.mul = 1;
      k.glow = lerp(k.glow, 0, dt * 2);
    }
    if (!k.dash) k.spin = lerp(k.spin % 6.283, 0, dt * 5);
  }
  k.roar = max(0, k.roar - dt * 0.8);
  k.swing = max(0, k.swing - dt * 2.5);
  e.sh = max(0, e.sh - dt * 5);
  if (B.ph != 'dead')
    bossM[B.i].b.emissive.setRGB(
      (B.i == 1 ? 0.05 : 0) + e.sh * 0.08 + (B.weak > 0 && B.i == 2 ? 0.12 + sin(time * 8) * 0.06 : 0),
      e.sh * 0.08 + (B.weak > 0 && B.i == 2 ? 0.09 : 0),
      e.sh * 0.08,
    );
  g0.g.position.set(e.x, 0, e.z);
  g0.g.rotation.y = e.face;
  g0.q.pose(e, time, k);
  if (random() < dt * (B.ph == 'ult' ? 30 : 9)) {
    const a = random() * 6.283,
      r = random() * AR;
    glow(B.cx + cos(a) * r, B.i == 0 ? 9 : 0.1, sin(a) * r, random() < 0.5 ? L.c : L.c2, {
      vx: random() - 0.5,
      vy: B.i == 0 ? -1.3 : 1.5 + random() * 2,
      T: 4,
      s: (B.i == 0 ? 0.3 : 0.5) + random() * (B.i == 0 ? 0.25 : 0.6),
    });
  }
  if (A.eye) A.eye.rotation.z += dt * 0.3;
  if (A.cr)
    A.cr.material.opacity = lerp(
      A.cr.material.opacity,
      B.ph == 'ult' ? 0.95 : 0.22 + sin(time * 2) * 0.08,
      dt * 3,
    );
  $('b-run').hidden = !(B.ph == 'fight' && !cine && !P.dead);
}

/* ---- 演出カメラ ---- */
const cineStep = (dt) => {
  if (!cine) return;
  cine.t += dt;
  const c = cine,
    B = boss,
    L = B.L,
    k = B.k,
    t = c.t;
  if (c.ty == 'intro') {
    if (t > 2.3 && !c.r && t < 50) {
      c.r = 1;
      k.roar = 1.3;
      SFX.roar(B.i);
      camShake = 0.5;
      shakeT = 1;
      card('n' + B.i, L.t, L.s, 2900);
      wave(B.e.x, B.e.z, 16, L.c, 1.3);
      ring3(B.e.x, 3, B.e.z, L.c, 40, 9, { T: 1.6 });
    }
    if (t > 1.9 && !c.m) {
      c.m = 1;
      setTrack(B.i + 2);
    }
    if (t > 5.4) {
      if (track != B.i + 2) setTrack(B.i + 2);
      cine = null;
      camMix = 1;
      $('skip').hidden = true;
      B.ph = 'fight';
      B.next = 1.2;
      card('g', '戦え!', '', 900);
    }
  }
  if (c.ty == 'ult') {
    k.rise = min(1, t);
    k.roar = max(k.roar, 0.7);
    dim = min(0.62, t * 0.5);
    if (random() < dt * 50) {
      const a = random() * 6.283,
        r = 3 + random() * 9;
      glow(B.e.x + cos(a) * r, random() * 6, B.e.z + sin(a) * r, random() < 0.5 ? L.c : L.c2, {
        vx: -cos(a) * r * 0.7,
        vz: -sin(a) * r * 0.7,
        vy: 1,
        T: 1.3,
        s: 1.6,
      });
    }
    if (arenas[B.i].ecl) arenas[B.i].ecl.position.x = lerp(32, 6, clamp((t - 0.4) / 2.3, 0, 1));
    B.e.x = lerp(B.e.x, B.cx, dt * 3);
    B.e.z = lerp(B.e.z, -3, dt * 3);
    if (t > 3.3) {
      cine = null;
      camMix = 1;
      B.ph = 'ult';
      B.e.x = B.cx;
      B.e.z = -3;
      B.stay = 0;
      k.rise = B.i == 2 ? 0.6 : 1;
      B.end = B.t + ULT[B.i]();
      {
        /* 演出のあと、カメラが戻って構えられるまで待つ */ const ld =
          [0.5, 1.3, 1.4][B.i] * B.L.sp[min(2, B.uc)];
        B.q.forEach((q) => (q.t += ld));
        B.end += ld;
        B.pt = max(B.pt, ld + 3);
      }
      if (B.i == 2) {
        B.e.x = B.cx;
        B.ultDone = true;
      }
    }
  }
  if (c.ty == 'win') {
    slow = t < 1.1 ? 0.35 : 1;
    const M = bossM[B.i],
      p = clamp((t - 0.8) / 3, 0, 1);
    dim = 0.35 * (1 - p);
    k.rise = p * 0.7;
    k.roar = 0.6;
    M.b.emissive.set(L.c).multiplyScalar(p * 1.3);
    M.b.opacity = M.e.opacity = 1 - p * p;
    if (p < 1 && random() < dt * 150)
      for (let j = 0; j < 3; j++) {
        const a = random() * 6.283,
          r = random() * L.r * 1.2;
        glow(B.e.x + cos(a) * r, random() * L.h, B.e.z + sin(a) * r, random() < 0.6 ? L.c : '#ffffff', {
          vx: cos(a),
          vy: 2 + random() * 3,
          vz: sin(a),
          T: 2.4,
          s: 1.3 + random(),
          to: t > 2 ? 1 : 0,
        });
      }
    if (p >= 1) beasts[B.i].g.visible = false;
    if (t > 4.3 && !c.p) {
      c.p = 1;
      P.face = 0;
      pillar(P.x, P.z, 2.6, L.c, 18, 1.6);
      pillar(P.x, P.z, 1.4, '#fff', 18, 1.2);
      wave(P.x, P.z, 12, L.c, 1.2);
      ring3(P.x, 1.5, P.z, L.c, 40, 8);
      SFX.power();
      c.first
        ? card('p' + B.i, L.pow, L.pd, 4300)
        : card('p' + B.i, 'また勝った!', L.t + 'は満足そうに消えていった', 3600);
    }
    if (t > (c.first ? 9 : 8.2)) {
      slow = 1;
      leaveBoss();
      cine.ty = 'end';
    }
  }
};
let camMix = 0;
const cA = new T.Vector3(),
  cB = new T.Vector3(),
  cl = new T.Vector3();
const camLegend = (dt) => {
  const B = boss;
  if (!B) return;
  const e = B.e,
    L = B.L;
  shakeT = max(0, shakeT - dt);
  const s = calm || shakeT <= 0 ? 0 : shakeT * 1.2,
    sx = (random() - 0.5) * s,
    sy = (random() - 0.5) * s;
  if (cine) {
    const t = cine.t,
      D = L.cd;
    if (cine.ty == 'intro') {
      const p = clamp(t / 5, 0, 1),
        a = lerp(-0.55, 0.12, p),
        d = D * lerp(0.72, 1, p);
      cA.set(e.x + sin(a) * d, 1.3 + p * 2, e.z + cos(a) * d);
      cB.set(e.x, lerp(1.2, L.ly + 1.5, min(1, t / 2.4)), e.z);
    } else if (cine.ty == 'ult') {
      const p = clamp(t / 3.3, 0, 1);
      cA.set(e.x + sin(0.3 - p * 0.3) * D * 1.05, 1.1, e.z + cos(0.3 - p * 0.3) * D * 1.05);
      cB.set(e.x, L.ly + 3.2 + p * 2.4, e.z);
    } else {
      const q = cine.p ? 1 : 0,
        p = clamp(t / 4, 0, 1);
      cine.m2 = lerp(cine.m2 || 0, q, 1 - Math.exp(-dt * 3));
      const a = 0.5 - p * 0.8,
        m = cine.m2;
      cA.set(
        lerp(e.x + sin(a) * D * 0.95, P.x + 3, m),
        lerp(5, 6, m),
        lerp(e.z + cos(a) * D * 0.95, P.z + 17, m),
      );
      cB.set(lerp(e.x, P.x, m), lerp(L.ly, 2.6, m), lerp(e.z, P.z, m));
    }
    cam.position.set(cA.x + sx, cA.y + sy, cA.z);
    cam.lookAt(cB.x + sx, cB.y + sy, cB.z);
    cl.copy(cB);
    cam.updateMatrixWorld();
    return;
  }
  const f = 0.3,
    tx = lerp(P.x, e.x, f),
    tz = lerp(P.z, e.z, f);
  look.x = lerp(look.x, tx, 1 - Math.exp(-dt * 6));
  look.z = lerp(look.z, tz, 1 - Math.exp(-dt * 6));
  const d = min(74, dist * 1.32) * zoom,
    el = 1.02;
  cB.set(look.x, 0, look.z);
  v3b.set(look.x, sin(el) * d, look.z + cos(el) * d);
  camMix = max(0, camMix - dt * 1.1);
  const m = camMix * camMix * (3 - 2 * camMix);
  if (m > 0) {
    v3b.lerp(cA, m);
    cB.lerp(cl, m);
  }
  cam.position.set(v3b.x + sx, v3b.y + sy, v3b.z);
  cam.lookAt(cB.x + sx, cB.y + sy, cB.z);
  cam.updateMatrixWorld();
};
const v3b = new T.Vector3();

/* ---- まとめ ---- */
const legendStep = (dt) => {
  if (fade) {
    fade.t += dt / slow;
    const f = fade;
    if (f.t >= 0.55 && !f.d) {
      f.d = 1;
      f.fn();
    }
    $('fade').style.opacity = f.t < 0.55 ? f.t / 0.55 : max(0, 1 - (f.t - 0.65) / 0.6);
    if (f.t > 1.3) {
      fade = null;
      $('fade').hidden = true;
    }
  }
  if (talk) talk.t += dt;
  cineStep(dt);
  bossStep(dt);
  {
    const h = !!cine;
    $('snd').hidden = !playing || h;
    orc.visible = !(cine && (cine.ty != 'win' || !cine.p)) && !roll.on;
  }
  powStep(dt);
  actStep();
  powHud();
  storyStep(dt);
  for (let i = hz.length; i--;) {
    const h = hz[i];
    if (cine) break;
    h.t += dt * ((boss && boss.sp) || 1);
    const p = min(1, h.t / h.dur);
    h.m.children[0].material.opacity = 0.26 + 0.14 * sin(h.t * 14) * p + 0.08;
    h.b.material.opacity = 0.25 + 0.35 * p;
    if (h.soon) {
      const on = h.dur - h.t < h.soon;
      h.m.children[0].material.opacity = on ? 0.5 : 0.1;
      h.b.material.opacity = on ? 0.4 : 0.03;
    }
    if (h.aim) {
      h.m.children[0].material.opacity = 0.72;
      h.b.material.opacity = 0.85;
    }
    if (h.ty == 'c') h.b.scale.set(p, 1, p);
    else if (h.ty == 'l') h.b.scale.set(p, 1, 1);
    if (p >= 1) {
      hz.splice(i, 1);
      hzDel(h);
      if (hzIn(h, P.x, P.z) && !P.dead && ifr <= 0) {
        hurt(bigDmg() * h.mu);
        if (inv <= 0) ifr = max(ifr, 0.9);
      }
      if (h.kind != 'none') pop(h, h.kind);
    }
  }
  for (let i = glows.length; i--;) {
    const o = glows[i];
    o.t += dt;
    if (o.to && o.t > 0.7) {
      const q = dt * 5;
      o.x = lerp(o.x, P.x, q);
      o.y = lerp(o.y, 2, q);
      o.z = lerp(o.z, P.z, q);
    } else {
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.z += o.vz * dt;
      o.vy -= o.g * dt;
    }
    if (o.t > o.T) glows.splice(i, 1);
  }
  for (let i = fxs.length; i--;) {
    const f = fxs[i];
    f.t += dt;
    const p = min(1, f.t / f.T);
    f.fn(f.m, p);
    if (p >= 1) {
      fxs.splice(i, 1);
      fxEnd(f);
    }
  }
  for (const c of curtains)
    ((c.material.uniforms.t.value = time),
      (c.material.uniforms.a.value =
        c.base * (boss && (boss.ph == 'ult' || (cine && cine.ty == 'ult')) ? 1.9 : 1)));
  hemi.intensity = hemi.i0 * (1 - dim * 0.7);
  sun.intensity = sun.i0 * (1 - dim * 0.75);
  if (era == 1) {
    beasts.forEach((b, i) => {
      const p = LAIR[i],
        d = hypot(p.x - P.x, p.z - P.z);
      b.g.visible = d < 60;
      if (d < 60) {
        b.g.rotation.y = turn(b.g.rotation.y, d < 22 ? atan2(P.x - p.x, P.z - p.z) : 0, dt * 2);
        b.q.pose({ ph: 0 }, time, {
          mv: 0,
          roar: 0,
          low: 0,
          dash: 0,
          rise: 0,
          swing: 0,
          open: 1,
          spin: 0,
          glow: 0.35,
        });
        if (d < 26 && random() < dt * 6)
          glow(p.x + (random() - 0.5) * 10, 0.2, p.z + (random() - 0.5) * 10, LEG[i].c, {
            vy: 1 + random() * 2,
            T: 2,
            s: 0.8,
          });
      }
    });
    for (const k of mounds) {
      k.o.visible = hypot(k.x - P.x, k.z - P.z) < 50;
      k.sh = max(0, k.sh - dt * 5);
      k.hull.position.x = sin(time * 50) * k.sh * 0.07;
      if (!k.dead && k.hp < k.H && hypot(k.x - P.x, k.z - P.z) > 26) {
        k.hp = k.H;
        k.wv = 0;
      }
    }
    for (const m of pool)
      for (const e of m)
        if (!e.dead && hypot(e.x - P.x, e.z - P.z) > 38) {
          e.dead = 1;
          e.fall = 9;
          e.resp = 1e9;
          e.o.visible = false;
        }
  }
  if (era == 0 && traces[1].userData.glow)
    traces[1].userData.glow.material.opacity = 0.55 + sin(time * 1.7) * 0.35;
};
/* 毎フレームの描き足し */
const legendDraw = () => {
  fireDraw();
  iGlow.count = 0;
  for (const o of glows) {
    const s = o.s * sin(min(1, o.t / o.T) * PI * 0.8 + 0.4);
    dm.position.set(o.x, o.y, o.z);
    dm.rotation.set(o.t * 3, o.t * 2, 0);
    dm.scale.setScalar(max(0.01, s));
    dm.updateMatrix();
    iGlow.setMatrixAt(iGlow.count, dm.matrix);
    iGlow.setColorAt(iGlow.count++, o.c);
  }
  iGlow.instanceMatrix.needsUpdate = true;
  if (iGlow.instanceColor) iGlow.instanceColor.needsUpdate = true;
  iFlo.count = 0;
  if (iFlo.fl)
    for (const f of iFlo.fl) {
      f.g = min(1, f.g + 0.05);
      if (f.g > 0) put(iFlo, f.x, 0, f.z, f.a, f.s * f.g * 1.3);
    }
  flush(iFlo);
};
const legendTags = () => {
  if (era == 1 && gn < 0.5)
    for (const k of mounds)
      if (!k.dead && k.o.visible && hypot(k.x - P.x, k.z - P.z) < 14) {
        const [x, y] = scr(k.x, k.h + 0.3, k.z);
        bar(x, y - 13, 74, 11, k.hp / k.H, '#a8a08c', fmt(k.hp), 12);
        text('なにかが埋まっている', x, y - 20, 14, '#ffe27a');
      }
  if (boss && !cine) {
    for (const f of boss.fl)
      if (!f.dead) {
        const [x, y] = scr(f.x, f.h + 0.3, f.z);
        bar(x, y - 10, 50, 9, f.hp / f.H, '#5fd0ff', '', 11);
      }
    const e = boss.e,
      y = inset + 20,
      w = min(VW - 28, 430);
    if (boss.ph != 'dead') {
      g.textAlign = 'left';
      text(boss.L.t, VW / 2 - w / 2 + 2, y, 17, boss.L.c);
      g.textAlign = 'right';
      text(fmt(e.hp), VW / 2 + w / 2 - 2, y, 15, '#fff');
      g.textAlign = 'center';
      bar(VW / 2, y + 8, w, 14, e.hp / e.H, boss.ph == 'ult' ? '#8a6a9a' : '#e8452c', '', 11);
      if (!boss.ultDone) {
        g.fillStyle = '#fff3d9';
        g.fillRect(VW / 2 - 1.5, y + 6, 3, 18);
      }
      if (boss.uc < 2) {
        g.fillStyle = '#fff3d9';
        g.fillRect(VW / 2 - w * 0.3 - 1.5, y + 6, 3, 18);
      }
      if (boss.i == 2 && boss.weak > 0) {
        const [x, yy] = scr(e.x, boss.L.h + 0.5, e.z);
        text('弱点!', x, yy, 24, '#ffd24a', 6);
      }
    }
  }
  if (mark) {
    const [x, y] = scr(mark.x, mark.y, mark.z),
      b = $('b-mark');
    b.style.left = clamp(x, 30, VW - 30) + 'px';
    b.style.top = clamp(y, 205, VH - 120) + 'px';
  }
};
